import mongoose from "mongoose";

export const ACCOUNT_KEYS = [
  "cash",
  "whish",
  "whish_drawer",
  "whish_system",
  "alfa",
  "touch",
  "katsh",
  "katsh_reseller",
  "katsh_drawer",
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    businessName: { type: String, trim: true, default: "My store" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    openingBalances: {
      cash: { type: Number, default: 0 },
      whish: { type: Number, default: 0 },
      whish_drawer: { type: Number, default: 0 },
      whish_system: { type: Number, default: 0 },
      alfa: { type: Number, default: 0 },
      touch: { type: Number, default: 0 },
      katsh: { type: Number, default: 0 },
      katsh_reseller: { type: Number, default: 0 },
      katsh_drawer: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

const entrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: {
      type: String,
      enum: ["transfer", "recharge", "bill", "accessory", "phone", "expense"],
      required: true,
    },
    direction: { type: String, enum: ["in", "out"], required: true },
    account: { type: String, enum: ACCOUNT_KEYS, required: true },
    amount: { type: Number, required: true, min: 0.01 },
    commission: { type: Number, default: 0, min: 0 },
    katshDrawerCredit: { type: Number, min: 0 },
    lbpFundingUsd: { type: Number, min: 0 },
    whishDrawerDebitUsd: { type: Number, min: 0 },
    currency: { type: String, enum: ["USD", "LBP"], default: "USD" },
    person: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    expenseCategory: { type: String, enum: ["electricity", "salary", "rent", "daily", "other", ""], default: "" },
    debtStatus: { type: String, enum: ["paid", "owed"], default: "paid" },
    debtCategory: { type: String, enum: ["customer", "supplier", "accessory", "phone", "recharge", "transfer", "bill", "expense", ""], default: "" },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

const dailyBalances = Object.fromEntries(ACCOUNT_KEYS.map((account) => [account, { type: Number, default: 0 }]));
const dailyRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    businessDate: { type: String, required: true },
    timezoneOffsetMinutes: { type: Number, default: 0 },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    openingExpected: dailyBalances,
    openingActual: dailyBalances,
    openingVariance: dailyBalances,
    closingExpected: dailyBalances,
    closingActual: dailyBalances,
    closingVariance: dailyBalances,
    note: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);
dailyRecordSchema.index({ userId: 1, businessDate: 1 }, { unique: true });

export const User = mongoose.model("User", userSchema);
export const Entry = mongoose.model("Entry", entrySchema);
export const DailyRecord = mongoose.model("DailyRecord", dailyRecordSchema);
