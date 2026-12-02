import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import {
  applyEntryMovement,
  calculateKatshDrawerCredit,
  calculateKatshDrawerCreditOnSettlement,
  calculateLbpFundingUsd,
  calculateLbpFundingUsdOnSettlement,
  calculateWhishDrawerDebitUsd,
  calculateWhishDrawerDebitUsdOnSettlement,
  completeBalances,
  validBalances,
} from "./balances.js";
import { ACCOUNT_KEYS, DailyRecord, Entry, User } from "./models.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const app = express();
const port = Number(process.env.PORT) || 4000;
const jwtSecret = process.env.JWT_SECRET;
const clientOrigins = (
  process.env.CLIENT_ORIGIN ||
  "https://financial-dashboard-omega-blush.vercel.app/"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

app.use(cors({ origin: clientOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

function requireAuth(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token || !jwtSecret)
    return res.status(401).json({ message: "Sign in to continue." });
  try {
    req.userId = jwt.verify(token, jwtSecret).sub;
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has expired. Please sign in again." });
  }
}

function validDate(value) {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function getTimezoneOffset(value) {
  const offset = value === undefined ? 0 : Number(value);
  return Number.isInteger(offset) && Math.abs(offset) <= 840 ? offset : null;
}

function dateStart(date, timezoneOffsetMinutes = 0) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(
    Date.UTC(year, month - 1, day) + timezoneOffsetMinutes * 60_000,
  );
}

function emptyBalances(source = {}) {
  return Object.fromEntries(
    ACCOUNT_KEYS.map((key) => [key, Number(source[key]) || 0]),
  );
}

function calculateLedger(openingBalances, entries) {
  const balances = emptyBalances(openingBalances);
  for (const entry of entries) applyEntryMovement(balances, entry);
  return balances;
}

function findBalanceEntries(userId, createdAt) {
  return Entry.find({
    userId,
    debtStatus: "paid",
    createdAt,
    $or: [{ currency: "USD" }, { currency: "LBP", lbpFundingUsd: { $gt: 0 } }],
  }).lean();
}

function calculateVariance(actual, expected) {
  return Object.fromEntries(
    ACCOUNT_KEYS.map((key) => [key, (actual[key] || 0) - (expected[key] || 0)]),
  );
}

async function getExpectedOpening(userId, businessDate, timezoneOffsetMinutes) {
  const previousRecord = await DailyRecord.findOne({
    userId,
    status: "closed",
    businessDate: { $lt: businessDate },
  })
    .sort({ businessDate: -1 })
    .lean();
  if (previousRecord)
    return {
      balances: emptyBalances(previousRecord.closingActual),
      previousRecord,
    };

  const [user, entries] = await Promise.all([
    User.findById(userId).select("openingBalances").lean(),
    findBalanceEntries(userId, {
      $lt: dateStart(businessDate, timezoneOffsetMinutes),
    }),
  ]);
  return {
    balances: calculateLedger(user?.openingBalances, entries),
    previousRecord: null,
  };
}

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { name, businessName = "My store", email, password } = req.body;
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof businessName !== "string" ||
      businessName.trim().length < 2 ||
      businessName.trim().length > 100 ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res
        .status(400)
        .json({
          message:
            "Enter a name, valid email, and password with at least 8 characters.",
        });
    }
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res
        .status(409)
        .json({ message: "An account with that email already exists." });
    }
    const user = await User.create({
      name: name.trim(),
      businessName: businessName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 12),
    });
    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "12h" });
    res
      .status(201)
      .json({
        token,
        user: {
          id: user.id,
          name: user.name,
          businessName: user.businessName,
          email: user.email,
        },
      });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res
        .status(400)
        .json({ message: "Enter your email and password." });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res
        .status(401)
        .json({ message: "Email or password is incorrect." });
    }
    const token = jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: "12h" });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        businessName: user.businessName,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select(
      "name businessName email openingBalances",
    );
    if (!user) return res.status(401).json({ message: "Account not found." });
    res.json({
      user: {
        id: user.id,
        name: user.name,
        businessName: user.businessName,
        email: user.email,
      },
      openingBalances: user.openingBalances,
    });
  } catch (error) {
    next(error);
  }
});

app.patch(
  "/api/accounts/opening-balances",
  requireAuth,
  async (req, res, next) => {
    try {
      const balances = req.body?.openingBalances;
      if (!validBalances(balances)) {
        return res
          .status(400)
          .json({
            message:
              "Enter a valid non-negative starting balance for each account.",
          });
      }
      const updates = Object.fromEntries(
        Object.entries(balances).map(([account, amount]) => [
          `openingBalances.${account}`,
          amount,
        ]),
      );
      const user = await User.findByIdAndUpdate(
        req.userId,
        { $set: updates },
        { new: true, runValidators: true },
      ).select("openingBalances");
      if (!user) return res.status(404).json({ message: "Account not found." });
      res.json({ openingBalances: user.openingBalances });
    } catch (error) {
      next(error);
    }
  },
);

app.get("/api/entries", requireAuth, async (req, res, next) => {
  try {
    const filter = { userId: req.userId };
    if (req.query.kind) filter.kind = req.query.kind;
    if (req.query.debtStatus) filter.debtStatus = req.query.debtStatus;
    if (req.query.date !== undefined) {
      const timezoneOffsetMinutes = getTimezoneOffset(
        req.query.timezoneOffsetMinutes,
      );
      if (!validDate(req.query.date) || timezoneOffsetMinutes === null) {
        return res
          .status(400)
          .json({
            message: "Provide a valid business date and timezone offset.",
          });
      }
      const start = dateStart(req.query.date, timezoneOffsetMinutes);
      filter.createdAt = {
        $gte: start,
        $lt: dateStart(req.query.date, timezoneOffsetMinutes + 1440),
      };
    }
    const query = Entry.find(filter).sort({ createdAt: -1 });
    if (req.query.date === undefined) query.limit(500);
    const entries = await query.lean();
    res.json({ entries });
  } catch (error) {
    next(error);
  }
});

app.post("/api/entries", requireAuth, async (req, res, next) => {
  try {
    const {
      kind,
      direction,
      account,
      amount,
      commission = 0,
      currency = "USD",
      person = "",
      description = "",
      expenseCategory = "",
      debtStatus = "paid",
      debtCategory = "",
    } = req.body;
    const validKinds = [
      "transfer",
      "recharge",
      "bill",
      "accessory",
      "phone",
      "expense",
    ];
    if (
      !validKinds.includes(kind) ||
      !["in", "out"].includes(direction) ||
      !ACCOUNT_KEYS.includes(account) ||
      !["USD", "LBP"].includes(currency) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isFinite(commission) ||
      commission < 0 ||
      !["paid", "owed"].includes(debtStatus) ||
      (kind === "expense" && direction !== "out") ||
      (expenseCategory &&
        !["electricity", "salary", "rent", "daily", "other"].includes(
          expenseCategory,
        )) ||
      (commission > 0 &&
        (direction !== "in" ||
          !["transfer", "recharge", "bill"].includes(kind)))
    ) {
      return res
        .status(400)
        .json({
          message:
            "Check the transaction type, account, amount, and commission.",
        });
    }
    const entry = await Entry.create({
      userId: req.userId,
      kind,
      direction,
      account,
      amount,
      commission,
      currency,
      katshDrawerCredit: calculateKatshDrawerCredit({
        kind,
        direction,
        account,
        amount,
        currency,
        debtStatus,
      }),
      lbpFundingUsd: calculateLbpFundingUsd({
        kind,
        direction,
        account,
        amount,
        currency,
        debtStatus,
      }),
      whishDrawerDebitUsd: calculateWhishDrawerDebitUsd({
        direction,
        account,
        amount,
        currency,
        debtStatus,
      }),
      person: String(person).trim().slice(0, 100),
      description: String(description).trim().slice(0, 300),
      expenseCategory: kind === "expense" ? expenseCategory || "other" : "",
      debtStatus,
      debtCategory: debtCategory || (debtStatus === "owed" ? kind : ""),
    });
    res.status(201).json({ entry });
  } catch (error) {
    next(error);
  }
});

app.patch("/api/entries/:id/settle", requireAuth, async (req, res, next) => {
  try {
    const entry = await Entry.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!entry)
      return res.status(404).json({ message: "Transaction not found." });
    if (entry.debtStatus !== "owed")
      return res
        .status(409)
        .json({ message: "This balance has already been settled." });
    const katshDrawerCredit = calculateKatshDrawerCreditOnSettlement(entry);
    const lbpFundingUsd = calculateLbpFundingUsdOnSettlement(entry);
    const whishDrawerDebitUsd = calculateWhishDrawerDebitUsdOnSettlement(entry);
    entry.debtStatus = "paid";
    if (katshDrawerCredit !== undefined)
      entry.katshDrawerCredit = katshDrawerCredit;
    if (lbpFundingUsd !== undefined) entry.lbpFundingUsd = lbpFundingUsd;
    if (whishDrawerDebitUsd !== undefined)
      entry.whishDrawerDebitUsd = whishDrawerDebitUsd;
    await entry.save();
    res.json({ entry });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/entries/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await Entry.deleteOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!result.deletedCount)
      return res.status(404).json({ message: "Transaction not found." });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get("/api/summary", requireAuth, async (req, res, next) => {
  try {
    const [user, entries] = await Promise.all([
      User.findById(req.userId).select("openingBalances").lean(),
      Entry.find({ userId: req.userId }).lean(),
    ]);
    if (!user) return res.status(401).json({ message: "Account not found." });
    const byAccount = emptyBalances(user.openingBalances);
    const totals = { income: 0, expenses: 0, commissions: 0, debt: 0 };
    for (const entry of entries) {
      if (entry.debtStatus === "paid") {
        applyEntryMovement(byAccount, entry);
      }
      if (entry.currency === "LBP") continue;
      if (entry.debtStatus === "owed") totals.debt += entry.amount;
      if (
        entry.direction === "in" &&
        entry.debtStatus === "paid" &&
        ["phone", "accessory"].includes(entry.kind)
      )
        totals.income += entry.amount;
      if (entry.debtStatus === "paid")
        totals.commissions += entry.commission || 0;
      if (entry.kind === "expense") totals.expenses += entry.amount;
      if (
        ["phone", "accessory"].includes(entry.kind) &&
        entry.direction === "out"
      )
        totals.expenses += entry.amount;
    }
    totals.income += totals.commissions;
    totals.profit = totals.income - totals.expenses;
    res.json({ accounts: byAccount, totals, entries });
  } catch (error) {
    next(error);
  }
});

app.get("/api/daily-records", requireAuth, async (req, res, next) => {
  try {
    const businessDate = req.query.date;
    const timezoneOffsetMinutes = getTimezoneOffset(
      req.query.timezoneOffsetMinutes,
    );
    if (!validDate(businessDate) || timezoneOffsetMinutes === null) {
      return res
        .status(400)
        .json({
          message: "Provide a valid business date and timezone offset.",
        });
    }

    const monthStart = `${businessDate.slice(0, 7)}-01`;
    const [record, records, expected] = await Promise.all([
      DailyRecord.findOne({ userId: req.userId, businessDate }).lean(),
      DailyRecord.find({
        userId: req.userId,
        businessDate: {
          $gte: monthStart,
          $lte: `${businessDate.slice(0, 7)}-31`,
        },
      })
        .sort({ businessDate: -1 })
        .limit(31)
        .lean(),
      getExpectedOpening(req.userId, businessDate, timezoneOffsetMinutes),
    ]);

    let recordView = record;
    if (record?.status === "open") {
      const start = dateStart(
        record.businessDate,
        record.timezoneOffsetMinutes,
      );
      const end = dateStart(
        record.businessDate,
        record.timezoneOffsetMinutes + 1440,
      );
      const entries = await findBalanceEntries(req.userId, {
        $gte: start,
        $lt: end,
      });
      recordView = {
        ...record,
        closingExpected: calculateLedger(record.openingActual, entries),
      };
    }

    res.json({
      record: recordView,
      records,
      previousRecord: expected.previousRecord,
      expectedOpening: record
        ? emptyBalances(record.openingExpected)
        : expected.balances,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/daily-records/open", requireAuth, async (req, res, next) => {
  try {
    const { businessDate, countedBalances, note = "" } = req.body;
    const timezoneOffsetMinutes = getTimezoneOffset(
      req.body.timezoneOffsetMinutes,
    );
    if (
      !validDate(businessDate) ||
      timezoneOffsetMinutes === null ||
      !completeBalances(countedBalances, { allowNegativeKatshReseller: true })
    ) {
      return res
        .status(400)
        .json({
          message: "Enter a valid date and counted balance for every account.",
        });
    }
    const existing = await DailyRecord.findOne({
      userId: req.userId,
      businessDate,
    }).lean();
    if (existing)
      return res
        .status(409)
        .json({ message: "A daily record already exists for this date." });

    const previousAny = await DailyRecord.findOne({
      userId: req.userId,
      businessDate: { $lt: businessDate },
    })
      .sort({ businessDate: -1 })
      .lean();
    if (previousAny?.status === "open") {
      return res
        .status(409)
        .json({
          message:
            "Close the previous day’s register before opening a new one.",
        });
    }

    const { balances: openingExpected, previousRecord } =
      await getExpectedOpening(req.userId, businessDate, timezoneOffsetMinutes);
    const record = await DailyRecord.create({
      userId: req.userId,
      businessDate,
      timezoneOffsetMinutes,
      status: "open",
      openingExpected,
      openingActual: countedBalances,
      openingVariance: calculateVariance(countedBalances, openingExpected),
      note: String(note).trim().slice(0, 500),
    });
    res.status(201).json({ record, previousRecord });
  } catch (error) {
    next(error);
  }
});

app.post("/api/daily-records/close", requireAuth, async (req, res, next) => {
  try {
    const { businessDate, countedBalances, note = "" } = req.body;
    if (
      !validDate(businessDate) ||
      !completeBalances(countedBalances, { allowNegativeKatshReseller: true })
    ) {
      return res
        .status(400)
        .json({
          message: "Enter a valid date and counted balance for every account.",
        });
    }
    const record = await DailyRecord.findOne({
      userId: req.userId,
      businessDate,
    });
    if (!record)
      return res
        .status(404)
        .json({ message: "Open the daily register before closing it." });
    if (record.status === "closed")
      return res
        .status(409)
        .json({ message: "This daily record is already closed." });

    const start = dateStart(record.businessDate, record.timezoneOffsetMinutes);
    const end = dateStart(
      record.businessDate,
      record.timezoneOffsetMinutes + 1440,
    );
    const entries = await findBalanceEntries(req.userId, {
      $gte: start,
      $lt: end,
    });
    const closingExpected = calculateLedger(record.openingActual, entries);
    record.status = "closed";
    record.closingExpected = closingExpected;
    record.closingActual = countedBalances;
    record.closingVariance = calculateVariance(
      countedBalances,
      closingExpected,
    );
    record.note = String(note).trim().slice(0, 500) || record.note;
    await record.save();
    res.json({ record });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error?.code === 11000) {
    const message = error.keyPattern?.businessDate
      ? "A daily record already exists for this date."
      : "An account with that email already exists.";
    return res.status(409).json({ message });
  }
  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return res.status(400).json({ message: "The submitted data is invalid." });
  }
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

if (!jwtSecret) {
  console.error(
    "JWT_SECRET is required. Copy backend/.env.example to backend/.env and set a secret.",
  );
  process.exit(1);
}

const mongoUri =
  process.env.MONGODB_URI ||
  (process.env.NODE_ENV === "production"
    ? ""
    : "mongodb://127.0.0.1:27017/storeflow");

if (!mongoUri) {
  console.error("MONGODB_URI is required in production.");
  process.exit(1);
}

mongoose
  .connect(mongoUri)
  .then(() =>
    app.listen(port, () =>
      console.log(`Storeflow API listening on http://localhost:${port}`),
    ),
  )
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  });
