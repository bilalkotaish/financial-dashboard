import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings2,
  Smartphone,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { apiRequest } from "./api.js";

const today = new Date();
const ago = (days, hour = 12, minute = 0) => {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

const demoEntries = [
  {
    id: "d1",
    kind: "transfer",
    direction: "in",
    account: "whish",
    amount: 250,
    commission: 7.5,
    person: "Maya Haddad",
    description: "Transfer received",
    debtStatus: "paid",
    createdAt: ago(0, 11),
  },
  {
    id: "d16",
    kind: "transfer",
    direction: "in",
    account: "whish_drawer",
    amount: 100,
    commission: 3,
    person: "Whish drawer",
    description: "Transfer received",
    debtStatus: "paid",
    createdAt: ago(0, 10, 30),
  },
  {
    id: "d17",
    kind: "transfer",
    direction: "in",
    account: "whish_system",
    amount: 70,
    commission: 2.1,
    person: "Whish system",
    description: "Transfer received",
    debtStatus: "paid",
    createdAt: ago(0, 10, 15),
  },
  {
    id: "d2",
    kind: "recharge",
    direction: "out",
    account: "alfa",
    amount: 35,
    commission: 1.75,
    person: "Alfa recharge",
    description: "Prepaid top-up",
    debtStatus: "paid",
    createdAt: ago(0, 9, 45),
  },
  {
    id: "d3",
    kind: "phone",
    direction: "out",
    account: "cash",
    amount: 420,
    commission: 0,
    person: "Rami K.",
    description: "iPhone 13 · supplier balance",
    debtStatus: "owed",
    debtCategory: "phone",
    createdAt: ago(0, 9),
  },
  {
    id: "d13",
    kind: "bill",
    direction: "in",
    account: "katsh",
    amount: 42,
    commission: 2.1,
    person: "Katsh account",
    description: "Customer bill payment",
    debtStatus: "paid",
    createdAt: ago(0, 8),
  },
  {
    id: "d4",
    kind: "expense",
    direction: "out",
    account: "cash",
    amount: 85,
    commission: 0,
    person: "Electricity",
    expenseCategory: "electricity",
    description: "Monthly bill",
    debtStatus: "paid",
    createdAt: ago(1, 15),
  },
  {
    id: "d5",
    kind: "transfer",
    direction: "out",
    account: "whish",
    amount: 180,
    commission: 0,
    person: "Omar N.",
    description: "Cash pickup",
    debtStatus: "paid",
    createdAt: ago(1, 13),
  },
  {
    id: "d14",
    kind: "recharge",
    direction: "in",
    account: "katsh_reseller",
    amount: 30,
    commission: 1.5,
    person: "Katsh reseller",
    description: "Reseller recharge",
    debtStatus: "paid",
    createdAt: ago(1, 12),
  },
  {
    id: "d6",
    kind: "accessory",
    direction: "in",
    account: "cash",
    amount: 28,
    commission: 0,
    person: "Walk-in",
    description: "Case + screen protector",
    debtStatus: "paid",
    createdAt: ago(2, 14),
  },
  {
    id: "d7",
    kind: "bill",
    direction: "in",
    account: "touch",
    amount: 52,
    commission: 2.6,
    person: "Touch bill",
    description: "Postpaid bill payment",
    debtStatus: "paid",
    createdAt: ago(2, 12),
  },
  {
    id: "d15",
    kind: "bill",
    direction: "in",
    account: "katsh_drawer",
    amount: 18,
    commission: 0.9,
    person: "Katsh drawer cash",
    description: "Cash bill payment",
    debtStatus: "paid",
    createdAt: ago(2, 11),
  },
  {
    id: "d8",
    kind: "accessory",
    direction: "out",
    account: "cash",
    amount: 64,
    commission: 0,
    person: "Mobile Hub",
    description: "Accessory stock",
    debtStatus: "owed",
    debtCategory: "accessory",
    createdAt: ago(3, 10),
  },
  {
    id: "d9",
    kind: "recharge",
    direction: "in",
    account: "touch",
    amount: 20,
    commission: 1,
    person: "Touch recharge",
    description: "Prepaid top-up",
    debtStatus: "paid",
    createdAt: ago(3, 13),
  },
  {
    id: "d10",
    kind: "expense",
    direction: "out",
    account: "cash",
    amount: 38,
    commission: 0,
    person: "Daily supplies",
    expenseCategory: "daily",
    description: "Shop supplies",
    debtStatus: "paid",
    createdAt: ago(4, 16),
  },
  {
    id: "d11",
    kind: "transfer",
    direction: "in",
    account: "whish",
    amount: 320,
    commission: 9.6,
    person: "Nour S.",
    description: "Transfer received",
    debtStatus: "paid",
    createdAt: ago(5, 11),
  },
  {
    id: "d12",
    kind: "phone",
    direction: "in",
    account: "cash",
    amount: 590,
    commission: 0,
    person: "Walk-in",
    description: "Samsung A55 · sale",
    debtStatus: "paid",
    createdAt: ago(6, 12),
  },
];

const emptyAccounts = {
  cash: 0,
  whish: 0,
  whish_drawer: 0,
  whish_system: 0,
  alfa: 0,
  touch: 0,
  katsh: 0,
  katsh_reseller: 0,
  katsh_drawer: 0,
};
const initialAccounts = {
  ...emptyAccounts,
  cash: 2480,
  whish: 1840,
  whish_drawer: 320,
  whish_system: 760,
  alfa: 320,
  touch: 460,
  katsh: 275,
  katsh_reseller: 190,
  katsh_drawer: 115,
};
const accountLabels = {
  cash: "Cash",
  whish: "Whish account",
  whish_drawer: "Whish drawer",
  whish_system: "Whish system",
  alfa: "Alfa",
  touch: "MTC / touch",
  katsh: "Katsh account",
  katsh_reseller: "Katsh reseller",
  katsh_drawer: "Katsh drawer cash",
};

const navigation = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    id: "overview",
    group: "workspace",
  },
  {
    label: "Whish Money",
    icon: ArrowLeftRight,
    id: "whish",
    group: "workspace",
    color: "violet",
  },
  {
    label: "Phone services",
    icon: Smartphone,
    id: "services",
    group: "workspace",
    color: "blue",
  },
  {
    label: "Shop debts",
    icon: CreditCard,
    id: "debts",
    group: "workspace",
    color: "orange",
  },
  { label: "All activity", icon: Activity, id: "activity", group: "manage" },
  { label: "Daily records", icon: CalendarDays, id: "daily", group: "manage" },
  { label: "Expenses", icon: FileText, id: "expenses", group: "manage" },
  { label: "Reports", icon: BarChart3, id: "reports", group: "manage" },
];

const pageDetails = {
  overview: {
    title: "Overview",
    subtitle: "Here’s what’s happening with your business today.",
  },
  whish: {
    title: "Whish Money",
    subtitle:
      "Track your Whish account, system, drawer, transfers, and commissions.",
  },
  services: {
    title: "Phone services",
    subtitle: "Track Alfa, MTC / touch, and your Katsh balances and bills.",
  },
  debts: {
    title: "Shop debts",
    subtitle: "A clear picture of money owed for phones and accessories.",
  },
  activity: {
    title: "All activity",
    subtitle: "Search and review every recorded business transaction.",
  },
  daily: {
    title: "Daily records",
    subtitle:
      "Reconcile opening and closing balances. Daily records stay saved in the monthly archive.",
  },
  expenses: {
    title: "Expenses",
    subtitle: "Stay on top of recurring costs and day-to-day spending.",
  },
  reports: {
    title: "Reports",
    subtitle: "Understand your cash flow and profitability over time.",
  },
};

const titleCase = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);
const businessDateOf = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const shiftBusinessDate = (date, days) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
};
const money = (value, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "LBP" ? 0 : 2,
  }).format(value || 0);
const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
const KATSH_AIRTIME_CREDIT_RATE = 1.1;
  const LBP_PER_USD_RATE = 89500;
const calculateKatshDrawerCredit = (entry) => {
  const isAirtimeSale =
    entry.kind === "recharge" &&
    ["alfa", "touch"].includes(entry.account) &&
    entry.direction === "out" &&
    entry.currency === "USD" &&
    entry.debtStatus === "paid";

  return isAirtimeSale
    ? Math.round(entry.amount * KATSH_AIRTIME_CREDIT_RATE * 100) / 100
    : 0;
};
const calculateLbpFundingUsd = (entry) => {
  const isLbpFunding =
    entry.direction === "in" &&
    entry.account !== "katsh_reseller" &&
    entry.currency === "LBP" &&
    entry.debtStatus === "paid";

  return isLbpFunding
    ? Math.round((entry.amount / LBP_PER_USD_RATE) * 100) / 100
    : 0;
};
const calculateWhishDrawerDebitUsd = (entry) => {
  const isWhishFunding =
    entry.direction === "in" &&
    ["whish", "whish_system"].includes(entry.account) &&
    entry.debtStatus === "paid";

  if (!isWhishFunding) return 0;
  return entry.currency === "LBP"
    ? calculateLbpFundingUsd(entry)
    : entry.currency === "USD"
      ? entry.amount
      : 0;
};
const addAccountMovements = (base, entries) => {
  const balances = { ...emptyAccounts, ...base };
  for (const entry of entries) {
    if (
      entry.debtStatus === "owed" ||
      !(entry.account in balances)
    )
      continue;
    if (entry.currency === "LBP") {
      const fundingUsd = Number(entry.lbpFundingUsd) || 0;
      if (fundingUsd > 0) {
        balances[entry.account] += fundingUsd;
        const whishDrawerDebitUsd = Number(entry.whishDrawerDebitUsd) || 0;
        if (whishDrawerDebitUsd > 0) {
          balances.whish_drawer -= whishDrawerDebitUsd;
        } else {
          balances.katsh_reseller -= fundingUsd;
        }
      }
      continue;
    }
    const direction = entry.direction === "in" ? 1 : -1;
    balances[entry.account] +=
      direction * entry.amount +
      (entry.direction === "in" ? entry.commission || 0 : 0);
    balances.katsh_drawer += Number(entry.katshDrawerCredit) || 0;
    balances.whish_drawer -= Number(entry.whishDrawerDebitUsd) || 0;
  }
  return balances;
};
const accountVariance = (actual, expected) =>
  Object.fromEntries(
    Object.keys(emptyAccounts).map((key) => [
      key,
      (actual?.[key] || 0) - (expected?.[key] || 0),
    ]),
  );
const hasVariance = (variance) =>
  Object.values(variance || {}).some((amount) => Math.abs(amount) >= 0.01);
const totalVariance = (variance) =>
  Object.values(variance || {}).reduce(
    (total, amount) => total + Math.abs(amount),
    0,
  );

function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("storeflow-session") || "null");
    } catch {
      return null;
    }
  });
  const [todayDate, setTodayDate] = useState(businessDateOf());
  const [entries, setEntries] = useState(demoEntries);
  const [accounts, setAccounts] = useState(initialAccounts);
  const [openingBalances, setOpeningBalances] = useState(initialAccounts);
  const [dailyRecord, setDailyRecord] = useState(null);
  const [previousRecord, setPreviousRecord] = useState(null);
  const [expectedOpening, setExpectedOpening] = useState(initialAccounts);
  const [dailyRecords, setDailyRecords] = useState([]);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [activePage, setActivePage] = useState("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [accountsModalOpen, setAccountsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [toastError, setToastError] = useState(false);
  const greeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  const notify = (message, isError = false) => {
    setToast(message);
    setToastError(isError);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentDate = businessDateOf();
      setTodayDate((previousDate) =>
        previousDate === currentDate ? previousDate : currentDate,
      );
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!session?.token) return;
    setDailyLoading(true);
    Promise.all([
      apiRequest("/entries", { token: session.token }),
      apiRequest("/auth/me", { token: session.token }),
      apiRequest("/summary", { token: session.token }),
      apiRequest(
        `/daily-records?date=${todayDate}&timezoneOffsetMinutes=${new Date().getTimezoneOffset()}`,
        { token: session.token },
      ),
    ])
      .then(([entryData, profile, summaryData, dailyData]) => {
        setEntries(
          entryData.entries.map((entry) => ({ ...entry, id: entry._id })),
        );
        const balances = summaryData.accounts || profile.openingBalances || {};
        setAccounts({ ...emptyAccounts, ...balances });
        setOpeningBalances({
          ...emptyAccounts,
          ...(profile.openingBalances || {}),
        });
        setDailyRecord(dailyData.record);
        setPreviousRecord(dailyData.previousRecord);
        setExpectedOpening({ ...emptyAccounts, ...dailyData.expectedOpening });
        setDailyRecords(dailyData.records || []);
      })
      .catch((error) => {
        notify(error.message, true);
        if (/session|account/i.test(error.message)) signOut();
      })
      .finally(() => setDailyLoading(false));
  }, [session?.token, todayDate]);

  useEffect(() => {
    if (!session?.demo) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const demoPrevious = {
      businessDate: businessDateOf(yesterday),
      status: "closed",
      openingExpected: initialAccounts,
      openingActual: initialAccounts,
      openingVariance: emptyAccounts,
      closingExpected: initialAccounts,
      closingActual: initialAccounts,
      closingVariance: emptyAccounts,
    };
    setDailyRecord(null);
    setPreviousRecord(demoPrevious);
    setExpectedOpening(initialAccounts);
    setDailyRecords([demoPrevious]);
    setDailyLoading(false);
  }, [session?.demo]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleEntries = useMemo(
    () =>
      entries.filter((entry) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
          !query ||
          [
            entry.person,
            entry.description,
            entry.kind,
            entry.account,
            accountLabels[entry.account],
          ]
            .join(" ")
            .toLowerCase()
            .includes(query);
        if (!matchesSearch) return false;
        if (activePage === "whish")
          return (
            entry.kind === "transfer" &&
            ["whish", "whish_drawer", "whish_system"].includes(entry.account)
          );
        if (activePage === "services")
          return ["recharge", "bill"].includes(entry.kind);
        if (activePage === "expenses") return entry.kind === "expense";
        if (activePage === "debts")
          return (
            entry.debtStatus === "owed" &&
            ["phone", "accessory"].includes(entry.kind)
          );
        return true;
      }),
    [activePage, entries, search],
  );

  const summary = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const totalsForPeriod = (start, end) => {
      const periodEntries = entries.filter((entry) => {
        const date = new Date(entry.createdAt);
        return date >= start && date < end && entry.currency !== "LBP";
      });
      const paid = periodEntries.filter((entry) => entry.debtStatus !== "owed");
      const retailSales = paid
        .filter(
          (entry) =>
            ["phone", "accessory"].includes(entry.kind) &&
            entry.direction === "in",
        )
        .reduce((sum, entry) => sum + entry.amount, 0);
      const inventoryCosts = periodEntries
        .filter(
          (entry) =>
            ["phone", "accessory"].includes(entry.kind) &&
            entry.direction === "out",
        )
        .reduce((sum, entry) => sum + entry.amount, 0);
      const expenses =
        periodEntries
          .filter((entry) => entry.kind === "expense")
          .reduce((sum, entry) => sum + entry.amount, 0) + inventoryCosts;
      const commissions = paid.reduce(
        (sum, entry) => sum + (entry.commission || 0),
        0,
      );
      const whishCommissions = paid
        .filter(
          (entry) =>
            entry.kind === "transfer" &&
            ["whish", "whish_drawer", "whish_system"].includes(entry.account),
        )
        .reduce((sum, entry) => sum + (entry.commission || 0), 0);
      const income = retailSales + commissions;
      return {
        income,
        expenses,
        commissions,
        whishCommissions,
        profit: income - expenses,
      };
    };
    const current = totalsForPeriod(
      monthStart,
      new Date(now.getFullYear(), now.getMonth() + 1, 1),
    );
    const previous = totalsForPeriod(previousStart, monthStart);
    const outstanding = entries
      .filter(
        (entry) => entry.debtStatus === "owed" && entry.currency !== "LBP",
      )
      .reduce((sum, entry) => sum + entry.amount, 0);
    const growth = (value, prior) =>
      prior
        ? `${value >= prior ? "+" : ""}${(((value - prior) / prior) * 100).toFixed(1)}%`
        : "";
    return {
      ...current,
      outstanding,
      incomeTrend: growth(current.income, previous.income),
      expenseTrend: growth(current.expenses, previous.expenses),
      profitTrend: growth(current.profit, previous.profit),
    };
  }, [entries]);

  const signOut = () => {
    localStorage.removeItem("storeflow-session");
    setSession(null);
    setEntries(demoEntries);
    setAccounts(initialAccounts);
    setOpeningBalances(initialAccounts);
    setDailyRecord(null);
    setDailyRecords([]);
    setPreviousRecord(null);
  };

  const handleCreateEntry = async (payload) => {
    if (
      dailyRecord?.status === "closed" &&
      dailyRecord.businessDate === businessDateOf()
    ) {
      throw new Error(
        "Today's register is closed. Open a new business date before adding transactions.",
      );
    }
    let katshDrawerCredit = 0;
    let lbpFundingUsd = 0;
    let whishDrawerDebitUsd = 0;
    if (session?.token) {
      const result = await apiRequest("/entries", {
        token: session.token,
        method: "POST",
        body: JSON.stringify(payload),
      });
      katshDrawerCredit = Number(result.entry.katshDrawerCredit) || 0;
      lbpFundingUsd = Number(result.entry.lbpFundingUsd) || 0;
      whishDrawerDebitUsd = Number(result.entry.whishDrawerDebitUsd) || 0;
      setEntries((current) => [
        { ...result.entry, id: result.entry._id },
        ...current,
      ]);
    } else {
      const entry = {
        ...payload,
        katshDrawerCredit: calculateKatshDrawerCredit(payload),
        lbpFundingUsd: calculateLbpFundingUsd(payload),
        whishDrawerDebitUsd: calculateWhishDrawerDebitUsd(payload),
        id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      katshDrawerCredit = entry.katshDrawerCredit;
      lbpFundingUsd = entry.lbpFundingUsd;
      whishDrawerDebitUsd = entry.whishDrawerDebitUsd;
      setEntries((current) => [entry, ...current]);
    }
    if (payload.debtStatus === "paid" && payload.currency === "USD") {
      const commission = payload.direction === "in" ? payload.commission : 0;
      setAccounts((current) => {
        const balances = {
          ...current,
          [payload.account]:
            current[payload.account] +
            (payload.direction === "in"
              ? payload.amount + commission
              : -payload.amount),
        };
        balances.katsh_drawer += katshDrawerCredit;
        balances.whish_drawer -= whishDrawerDebitUsd;
        return balances;
      });
    } else if (
      payload.debtStatus === "paid" &&
      payload.currency === "LBP" &&
      lbpFundingUsd > 0
    ) {
      setAccounts((current) => {
        const balances = {
          ...current,
          [payload.account]: current[payload.account] + lbpFundingUsd,
        };
        if (whishDrawerDebitUsd > 0) {
          balances.whish_drawer -= whishDrawerDebitUsd;
        } else {
          balances.katsh_reseller -= lbpFundingUsd;
        }
        return balances;
      });
    }
    setModalOpen(false);
    notify("Transaction added successfully");
  };

  const handleSaveOpeningBalances = async (balances) => {
    if (session?.token) {
      const result = await apiRequest("/accounts/opening-balances", {
        token: session.token,
        method: "PATCH",
        body: JSON.stringify({ openingBalances: balances }),
      });
      setOpeningBalances(result.openingBalances);
      const summaryData = await apiRequest("/summary", {
        token: session.token,
      });
      setAccounts(summaryData.accounts);
    } else {
      setOpeningBalances(balances);
      setAccounts(balances);
    }
    setAccountsModalOpen(false);
    notify("Starting balances updated");
  };

  const handleSettleDebt = async (entryId) => {
    try {
      const existing = entries.find((entry) => entry.id === entryId);
      if (!existing || existing.debtStatus !== "owed")
        throw new Error("This balance is no longer outstanding.");
      let updated;
      if (session?.token) {
        const result = await apiRequest(`/entries/${entryId}/settle`, {
          token: session.token,
          method: "PATCH",
        });
        updated = { ...result.entry, id: result.entry._id };
      } else {
        updated = { ...existing, debtStatus: "paid" };
        if (Object.prototype.hasOwnProperty.call(existing, "katshDrawerCredit")) {
          updated.katshDrawerCredit = calculateKatshDrawerCredit(updated);
        }
        if (Object.prototype.hasOwnProperty.call(existing, "lbpFundingUsd")) {
          updated.lbpFundingUsd = calculateLbpFundingUsd(updated);
        }
        if (Object.prototype.hasOwnProperty.call(existing, "whishDrawerDebitUsd")) {
          updated.whishDrawerDebitUsd = calculateWhishDrawerDebitUsd(updated);
        }
        if (updated.currency === "LBP") {
          const fundingUsd = Number(updated.lbpFundingUsd) || 0;
          if (fundingUsd > 0) {
            setAccounts((current) => {
              const balances = {
                ...current,
                [updated.account]: current[updated.account] + fundingUsd,
              };
              const whishDrawerDebitUsd =
                Number(updated.whishDrawerDebitUsd) || 0;
              if (whishDrawerDebitUsd > 0) {
                balances.whish_drawer -= whishDrawerDebitUsd;
              } else {
                balances.katsh_reseller -= fundingUsd;
              }
              return balances;
            });
          }
        } else {
          const commission =
            updated.direction === "in" ? updated.commission || 0 : 0;
          const change =
            updated.direction === "in"
              ? updated.amount + commission
              : -updated.amount;
          setAccounts((current) => {
            const balances = {
              ...current,
                [updated.account]: current[updated.account] + change,
            };
            balances.katsh_drawer += updated.katshDrawerCredit;
            balances.whish_drawer -=
              Number(updated.whishDrawerDebitUsd) || 0;
            return balances;
          });
        }
      }
      setEntries((current) =>
        current.map((entry) => (entry.id === entryId ? updated : entry)),
      );
      if (session?.token) {
        const summaryData = await apiRequest("/summary", {
          token: session.token,
        });
        setAccounts(summaryData.accounts);
      }
      notify("Debt marked as paid");
    } catch (error) {
      notify(error.message, true);
    }
  };

  const handleOpenDailyRecord = async ({ countedBalances, note }) => {
    const businessDate = businessDateOf();
    const payload = {
      businessDate,
      countedBalances,
      note,
      timezoneOffsetMinutes: new Date().getTimezoneOffset(),
    };
    let record;
    let previous = previousRecord;
    if (session?.token) {
      const result = await apiRequest("/daily-records/open", {
        token: session.token,
        method: "POST",
        body: JSON.stringify(payload),
      });
      record = result.record;
      previous = result.previousRecord;
    } else {
      record = {
        ...payload,
        status: "open",
        openingExpected: expectedOpening,
        openingActual: countedBalances,
        openingVariance: accountVariance(countedBalances, expectedOpening),
      };
    }
    setDailyRecord(record);
    setPreviousRecord(previous);
    setDailyRecords((current) => [
      record,
      ...current.filter((item) => item.businessDate !== businessDate),
    ]);
    const variance =
      record.openingVariance ||
      accountVariance(countedBalances, expectedOpening);
    notify(
      hasVariance(variance)
        ? "Opening check saved — review the highlighted balance differences."
        : "Opening check saved — balances match the previous close.",
    );
  };

  const handleCloseDailyRecord = async ({ countedBalances, note }) => {
    if (!dailyRecord) return;
    let record;
    if (session?.token) {
      const result = await apiRequest("/daily-records/close", {
        token: session.token,
        method: "POST",
        body: JSON.stringify({
          businessDate: dailyRecord.businessDate,
          countedBalances,
          note,
        }),
      });
      record = result.record;
    } else {
      const dayEntries = entries.filter(
        (entry) =>
          businessDateOf(new Date(entry.createdAt)) ===
          dailyRecord.businessDate,
      );
      const closingExpected = addAccountMovements(
        dailyRecord.openingActual,
        dayEntries,
      );
      record = {
        ...dailyRecord,
        status: "closed",
        closingExpected,
        closingActual: countedBalances,
        closingVariance: accountVariance(countedBalances, closingExpected),
        note: note || dailyRecord.note,
      };
    }
    setDailyRecord(record);
    setDailyRecords((current) => [
      record,
      ...current.filter((item) => item.businessDate !== record.businessDate),
    ]);
    notify(
      hasVariance(record.closingVariance)
        ? "Closing saved — review the highlighted balance differences."
        : "Day saved and closed — all balances match.",
    );
  };

  if (!session) {
    return (
      <LoginScreen
        onLogin={(next) => {
          localStorage.setItem("storeflow-session", JSON.stringify(next));
          setSession(next);
          notify(
            next.demo ? "You’re exploring with sample data" : "Welcome back",
          );
        }}
      />
    );
  }

  const page = pageDetails[activePage];
  const filteredTransactions = visibleEntries.slice(0, 8);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={19} strokeWidth={2.6} />
          </div>
          <span>
            AG Cell Finance<span className="brand-period"></span>
          </span>
          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switcher">
          <div className="store-avatar">
            {(session.user?.businessName || "Maple Mobile")
              .slice(0, 1)
              .toUpperCase()}
          </div>
          <div className="workspace-copy">
            <strong>{session.user?.businessName || "Maple Mobile"}</strong>
            <span>Business workspace</span>
          </div>
          <ChevronDown size={15} className="muted-icon" />
        </div>
        <nav className="side-nav">
          <span className="nav-caption">WORKSPACE</span>
          {navigation
            .filter((item) => item.group === "workspace")
            .map((item) => (
              <NavItem
                key={item.id}
                item={item}
                active={activePage === item.id}
                count={
                  item.id === "debts"
                    ? entries.filter(
                        (entry) =>
                          entry.debtStatus === "owed" &&
                          ["phone", "accessory"].includes(entry.kind),
                      ).length
                    : 0
                }
                onClick={() => {
                  setActivePage(item.id);
                  setSidebarOpen(false);
                }}
              />
            ))}
          <span className="nav-caption nav-caption-spaced">MANAGE</span>
          {navigation
            .filter((item) => item.group === "manage")
            .map((item) => (
              <NavItem
                key={item.id}
                item={item}
                active={activePage === item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setSidebarOpen(false);
                }}
              />
            ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <div>
              <strong>Need a hand?</strong>
              <span>Visit our help center</span>
            </div>
            <ArrowRight size={14} />
          </div>
          <div className="profile-row">
            <div className="profile-avatar">
              {(session.user?.name || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="profile-copy">
              <strong>{session.user?.name || "Alex Morgan"}</strong>
              <span>{session.demo ? "Demo workspace" : "Owner"}</span>
            </div>
            <button
              className="icon-button profile-menu"
              onClick={signOut}
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-panel">
        <header className="topbar">
          <button
            className="icon-button menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>
              {page.title.replace("Good morning, Alex", "Overview")}
            </strong>
          </div>
          <div className="topbar-actions">
            <div className="date-pill">
              <CalendarDays size={15} />
              <span>
                {new Date().toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>
            <button className="top-avatar" title={session.user?.name}>
              {(session.user?.name || "A").slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>

        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-dot" /> BUSINESS OVERVIEW
              </div>
              <h1>
                {activePage === "overview"
                  ? `${greeting}, ${(session.user?.name || "there").split(" ")[0]}`
                  : page.title}
              </h1>
              <p>{page.subtitle}</p>
            </div>
            <button
              className="primary-button"
              disabled={
                dailyRecord?.status === "closed" &&
                dailyRecord.businessDate === businessDateOf()
              }
              onClick={() => setModalOpen(true)}
            >
              <Plus size={17} /> New transaction
            </button>
          </div>

          {activePage === "overview" && (
            <DailyReminder
              record={dailyRecord}
              onOpen={() => setActivePage("daily")}
            />
          )}
          {activePage === "overview" ? (
            <Overview
              accounts={accounts}
              summary={summary}
              entries={filteredTransactions}
              allEntries={entries}
              onSeeAll={() => setActivePage("activity")}
              onEditBalances={() => setAccountsModalOpen(true)}
            />
          ) : activePage === "reports" ? (
            <Reports summary={summary} entries={entries} />
          ) : activePage === "daily" ? (
            <DailyRecordsView
              businessDate={businessDateOf()}
              dailyLoading={dailyLoading}
              record={dailyRecord}
              previousRecord={previousRecord}
              expectedOpening={expectedOpening}
              records={dailyRecords}
              entries={entries}
              session={session}
              onOpen={handleOpenDailyRecord}
              onCloseDay={handleCloseDailyRecord}
            />
          ) : (
            <ModuleView
              page={activePage}
              entries={visibleEntries}
              accounts={accounts}
              search={search}
              setSearch={setSearch}
              onAdd={() => setModalOpen(true)}
              onSettle={handleSettleDebt}
            />
          )}
          <footer className="footer-note">
            <span>AGCell Finance</span>
            <span>
              All figures in USD unless noted · {new Date().getFullYear()}
            </span>
          </footer>
        </div>
      </main>
      {modalOpen && (
        <EntryModal
          page={activePage}
          onClose={() => setModalOpen(false)}
          onSave={handleCreateEntry}
        />
      )}
      {accountsModalOpen && (
        <OpeningBalancesModal
          balances={openingBalances}
          onClose={() => setAccountsModalOpen(false)}
          onSave={handleSaveOpeningBalances}
        />
      )}
      {toast && (
        <div className={`toast ${toastError ? "toast-error" : ""}`}>
          <span className="toast-check">
            {toastError ? <X size={14} /> : <Check size={14} />}
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

function NavItem({ item, active, count, onClick }) {
  const Icon = item.icon;
  return (
    <button
      className={`nav-item ${active ? "nav-active" : ""} ${item.color ? `nav-${item.color}` : ""}`}
      onClick={onClick}
    >
      <Icon size={18} strokeWidth={active ? 2.2 : 1.9} />
      <span>{item.label}</span>
      {count > 0 && <span className="nav-count">{count}</span>}
    </button>
  );
}

function Overview({
  accounts,
  summary,
  entries,
  allEntries,
  onSeeAll,
  onEditBalances,
}) {
  const totalBalance = Object.values(accounts).reduce((total, balance) => total + balance, 0);
  const whishTotal =
    accounts.whish + accounts.whish_system + accounts.whish_drawer;
  const phoneServicesTotal =
    accounts.katsh +
    accounts.katsh_drawer +
    accounts.katsh_reseller +
    accounts.alfa +
    accounts.touch;
  const metrics = [
    {
      title: "Total balance",
      value: money(totalBalance),
      note: "Across all accounts",
      icon: Wallet,
      tone: "lavender",
    },
    {
      title: "Whish total",
      value: money(whishTotal),
      note: "Wallet + system + drawer",
      icon: ArrowLeftRight,
      tone: "blue",
    },
    {
      title: "Phone services total",
      value: money(phoneServicesTotal),
      note: "Katsh wallet, reseller, drawer + Alfa / MTC",
      icon: Smartphone,
      tone: "mint",
    },
    {
      title: "Monthly income",
      value: money(summary.income),
      note: "Retail sales + commissions",
      icon: ArrowDownLeft,
      tone: "mint",
      trend: summary.incomeTrend,
      up: !summary.incomeTrend.startsWith("-"),
    },
    {
      title: "Monthly expenses",
      value: money(summary.expenses),
      note: "Operating + stock costs",
      icon: ArrowUpRight,
      tone: "peach",
      trend: summary.expenseTrend,
      up: summary.expenseTrend.startsWith("-"),
    },
    {
      title: "Monthly profit",
      value: money(summary.profit),
      note: "Sales + commission − costs",
      icon: TrendingUp,
      tone: "blue",
      trend: summary.profitTrend,
      up: !summary.profitTrend.startsWith("-"),
    },
  ];
  return (
    <>
      <section className="metric-grid">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </section>
      <section className="overview-grid">
        <div className="panel flow-panel">
          <div className="panel-heading">
            <div>
              <h2>Cash flow</h2>
              <p>Income and expenses over the last 7 days</p>
            </div>
            <span className="period-chip">Last 7 days</span>
          </div>
          <FlowChart entries={allEntries} />
        </div>
        <div className="panel accounts-panel">
          <div className="panel-heading">
            <div>
              <h2>Account balances</h2>
              <p>Your money, at a glance</p>
            </div>
            <button
              className="more-button"
              onClick={onEditBalances}
              aria-label="Edit starting balances"
            >
              <Settings2 size={17} />
            </button>
          </div>
          <div className="account-list">
            <AccountRow
              account="cash"
              name="Cash on hand"
              sub="Store register"
              amount={accounts.cash}
              icon={Banknote}
              color="green"
            />
            <AccountRow
              account="whish"
              name="Whish account"
              sub="Transfer balance"
              amount={accounts.whish}
              icon={ArrowLeftRight}
              color="violet"
            />
            <AccountRow
              account="whish_system"
              name="Whish system"
              sub="System balance"
              amount={accounts.whish_system}
              icon={Activity}
              color="blue"
            />
            <AccountRow
              account="whish_drawer"
              name="Whish drawer"
              sub="Cash balance"
              amount={accounts.whish_drawer}
              icon={Banknote}
              color="green"
            />
            <AccountRow
              account="alfa"
              name="Alfa airtime"
              sub="Mobile balance"
              amount={accounts.alfa}
              icon={Zap}
              color="red"
            />
            <AccountRow
              account="touch"
              name="MTC / touch airtime"
              sub="Mobile balance"
              amount={accounts.touch}
              icon={Smartphone}
              color="blue"
            />
            <AccountRow
              account="katsh"
              name="Katsh account"
              sub="Phone services"
              amount={accounts.katsh}
              icon={Wallet}
              color="violet"
            />
            <AccountRow
              account="katsh_reseller"
              name="Katsh reseller"
              sub="Phone services"
              amount={accounts.katsh_reseller}
              icon={ArrowLeftRight}
              color="blue"
            />
            <AccountRow
              account="katsh_drawer"
              name="Katsh drawer cash"
              sub="Cash balance"
              amount={accounts.katsh_drawer}
              icon={Banknote}
              color="green"
            />
          </div>
          <div className="account-total">
            <span>Total liquid assets</span>
            <strong>
              {money(totalBalance)}
            </strong>
          </div>
        </div>
      </section>
      <section className="lower-grid">
        <div className="panel transactions-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent transactions</h2>
              <p>Your latest business activity</p>
            </div>
            <button className="text-button" onClick={onSeeAll}>
              View all <ArrowRight size={14} />
            </button>
          </div>
          <TransactionTable entries={entries} compact />
        </div>
        <div className="panel insights-panel">
          <div className="panel-heading">
            <div>
              <h2>At a glance</h2>
              <p>Quick monthly summary</p>
            </div>
            <div className="insight-mark">
              <Sparkles size={16} />
            </div>
          </div>
          <div className="insight-row">
            <div className="insight-label">
              <span className="insight-icon commission">
                <BadgeDollarSign size={17} />
              </span>
              <span>Whish commissions</span>
            </div>
            <strong>{money(summary.whishCommissions)}</strong>
          </div>
          <div className="insight-row">
            <div className="insight-label">
              <span className="insight-icon debt">
                <CreditCard size={16} />
              </span>
              <span>Open business debts</span>
            </div>
            <strong>{money(summary.outstanding)}</strong>
          </div>
          <div className="insight-tip">
            <span className="tip-symbol">↗</span>
            <p>
              Your service commissions make up{" "}
              <strong>
                {summary.income
                  ? Math.round((summary.commissions / summary.income) * 100)
                  : 0}
                %
              </strong>{" "}
              of your monthly income.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function MetricCard({ title, value, note, icon: Icon, tone, trend, up }) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{title}</span>
        <span className={`metric-icon ${tone}`}>
          <Icon size={18} />
        </span>
      </div>
      <strong className="metric-value">{value}</strong>
      <div className="metric-bottom">
        <span>{note}</span>
        {trend && (
          <span className={`trend ${up ? "trend-up" : "trend-down"}`}>
            {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

function AccountRow({ account, name, sub, amount, icon: Icon, color }) {
  return (
    <div className="account-row">
      <div className={`account-logo ${color}`}>
        <Icon size={17} />
      </div>
      <div className="account-copy">
        <strong>{name}</strong>
        <span>{sub}</span>
      </div>
      <strong className="account-amount">{money(amount)}</strong>
    </div>
  );
}

function FlowChart({ entries = [] }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const dayEntries = entries.filter((entry) => {
      const time = new Date(entry.createdAt);
      return (
        time >= date &&
        time < next &&
        entry.currency !== "LBP" &&
        entry.debtStatus !== "owed"
      );
    });
    return {
      date,
      label: `${date.toLocaleDateString("en-US", { weekday: "short" })} ${date.getDate()}`,
      income: dayEntries
        .filter((entry) => entry.direction === "in")
        .reduce((sum, entry) => sum + entry.amount, 0),
      expense: dayEntries
        .filter((entry) => entry.direction === "out")
        .reduce((sum, entry) => sum + entry.amount, 0),
    };
  });
  const maxAmount = Math.max(
    ...days.flatMap((day) => [day.income, day.expense]),
    100,
  );
  const y = (amount) => 178 - (amount / maxAmount) * 130;
  const points = (key) =>
    days
      .map((day, index) => `${30 + index * (429 / 6)},${y(day[key])}`)
      .join(" ");
  const area = `${points("income")} 459,186 30,186`;
  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        <span>
          <i className="legend-income" />
          Income
        </span>
        <span>
          <i className="legend-expense" />
          Expenses
        </span>
        <span className="chart-period">
          {days[0].date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}{" "}
          —{" "}
          {days[6].date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
      <svg
        className="flow-chart"
        viewBox="0 0 490 210"
        role="img"
        aria-label="Weekly income and expense line chart"
      >
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7157e8" stopOpacity=".14" />
            <stop offset="100%" stopColor="#7157e8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[40, 80, 120, 160].map((lineY) => (
          <g key={lineY}>
            <line
              x1="30"
              x2="460"
              y1={lineY}
              y2={lineY}
              className="grid-line"
            />
            <text x="0" y={lineY + 4} className="axis-label">
              ${Math.round(((178 - lineY) / 130) * maxAmount)}
            </text>
          </g>
        ))}
        <polygon points={area} fill="url(#chartFill)" />
        <polyline
          points={points("expense")}
          className="chart-line expense-line"
        />
        <polyline
          points={points("income")}
          className="chart-line income-line"
        />
        {days.map((day, index) => (
          <text
            key={day.label}
            x={30 + index * (429 / 6)}
            y="205"
            textAnchor="middle"
            className="day-label"
          >
            {day.label}
          </text>
        ))}
        <circle cx="459" cy={y(days[6].income)} r="4" className="chart-dot" />
      </svg>
    </div>
  );
}

function TransactionTable({ entries, compact = false, onSettle }) {
  if (!entries.length)
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <FileText size={20} />
        </div>
        <strong>No transactions yet</strong>
        <span>New activity will appear here.</span>
      </div>
    );
  return (
    <div className="table-scroll">
      <table className={compact ? "compact-table" : ""}>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>ACCOUNT</th>
            <th>DATE</th>
            <th>STATUS</th>
            <th className="amount-cell">AMOUNT</th>
            {onSettle && <th className="action-cell">ACTION</th>}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const incoming = entry.direction === "in";
            const typeIcon =
              entry.kind === "transfer"
                ? ArrowLeftRight
                : entry.kind === "expense"
                  ? FileText
                  : entry.kind === "phone"
                    ? Smartphone
                    : entry.kind === "recharge"
                      ? Zap
                      : Package;
            const TypeIcon = typeIcon;
            return (
              <tr key={entry.id}>
                <td>
                  <div className="transaction-name">
                    <span
                      className={`transaction-type ${incoming ? "incoming" : "outgoing"}`}
                    >
                      <TypeIcon size={15} />
                    </span>
                    <span>
                      <strong>{entry.person || titleCase(entry.kind)}</strong>
                      <small>
                        {entry.description || titleCase(entry.kind)}
                      </small>
                    </span>
                  </div>
                </td>
                <td>
                  <span className={`account-tag tag-${entry.account}`}>
                    {accountLabels[entry.account] || titleCase(entry.account)}
                  </span>
                </td>
                <td className="date-cell">{formatDate(entry.createdAt)}</td>
                <td>
                  <span
                    className={`status-pill ${entry.debtStatus === "owed" ? "status-owed" : "status-paid"}`}
                  >
                    <i />
                    {entry.debtStatus === "owed" ? "Owed" : "Paid"}
                  </span>
                </td>
                <td
                  className={`amount-cell ${incoming ? "amount-in" : "amount-out"}`}
                >
                  {incoming ? "+" : "−"}
                  {money(entry.amount, entry.currency || "USD")}
                </td>
                {onSettle && (
                  <td className="action-cell">
                    {entry.debtStatus === "owed" && (
                      <button
                        className="settle-button"
                        onClick={() => onSettle(entry.id)}
                      >
                        <Check size={12} /> Mark paid
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ModuleView({
  page,
  entries,
  accounts,
  search,
  setSearch,
  onAdd,
  onSettle,
}) {
  const usdEntries = entries.filter((entry) => entry.currency !== "LBP");
  const isDebt = page === "debts";
  const isWhish = page === "whish";
  const isActivity = page === "activity";
  const title = isDebt
    ? "Outstanding balances"
    : isWhish
      ? "Transfer activity"
      : page === "expenses"
        ? "Expense history"
        : "Service activity";
  const subtitle = isDebt
    ? "Only phone and accessory debts are shown here."
    : isWhish
      ? "Transfers, cash flow, and earned commission."
      : page === "expenses"
        ? "Your recorded business spending."
        : isActivity
          ? "All recorded business activity."
          : "Bills, top-ups, and airtime account activity.";
  return (
    <div className="module-layout">
      <section className="module-stats">
        {isWhish ? (
          <>
            <ModuleStat
              title="Whish account"
              value={money(accounts.whish)}
              icon={Wallet}
              color="lavender"
            />
            <ModuleStat
              title="Whish system"
              value={money(accounts.whish_system)}
              icon={Activity}
              color="blue"
            />
            <ModuleStat
              title="Whish drawer"
              value={money(accounts.whish_drawer)}
              icon={Banknote}
              color="mint"
            />
            <ModuleStat
              title="Commission earned"
              value={money(
                usdEntries.reduce(
                  (sum, item) => sum + (item.commission || 0),
                  0,
                ),
              )}
              icon={BadgeDollarSign}
              color="peach"
            />
            <ModuleStat
              title="Transfers this period"
              value={entries.length.toString()}
              icon={ArrowLeftRight}
              color="blue"
            />
          </>
        ) : page === "services" ? (
          <>
            <ModuleStat
              title="Alfa airtime"
              value={money(accounts.alfa)}
              icon={Zap}
              color="peach"
            />
            <ModuleStat
              title="MTC / touch airtime"
              value={money(accounts.touch)}
              icon={Smartphone}
              color="blue"
            />
            <ModuleStat
              title="Katsh account"
              value={money(accounts.katsh)}
              icon={Wallet}
              color="lavender"
            />
            <ModuleStat
              title="Katsh reseller"
              value={money(accounts.katsh_reseller)}
              icon={ArrowLeftRight}
              color="mint"
            />
            <ModuleStat
              title="Katsh drawer cash"
              value={money(accounts.katsh_drawer)}
              icon={Banknote}
              color="peach"
            />
            <ModuleStat
              title="Transactions"
              value={entries.length.toString()}
              icon={Activity}
              color="blue"
            />
          </>
        ) : isDebt ? (
          <>
            <ModuleStat
              title="Total owed"
              value={money(
                usdEntries.reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={CreditCard}
              color="peach"
            />
            <ModuleStat
              title="Phone debts"
              value={money(
                usdEntries
                  .filter((item) => item.kind === "phone")
                  .reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={Smartphone}
              color="lavender"
            />
            <ModuleStat
              title="Accessory debts"
              value={money(
                usdEntries
                  .filter((item) => item.kind === "accessory")
                  .reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={Package}
              color="blue"
            />
          </>
        ) : isActivity ? (
          <>
            <ModuleStat
              title="Transactions"
              value={entries.length.toString()}
              icon={Activity}
              color="lavender"
            />
            <ModuleStat
              title="Money in"
              value={money(
                usdEntries
                  .filter((item) => item.direction === "in")
                  .reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={ArrowDownLeft}
              color="mint"
            />
            <ModuleStat
              title="Money out"
              value={money(
                usdEntries
                  .filter((item) => item.direction === "out")
                  .reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={ArrowUpRight}
              color="peach"
            />
          </>
        ) : (
          <>
            <ModuleStat
              title="Recorded expenses"
              value={money(
                usdEntries.reduce((sum, item) => sum + item.amount, 0),
              )}
              icon={TrendingDown}
              color="peach"
            />
            <ModuleStat
              title="This month"
              value={usdEntries
                .filter(
                  (item) =>
                    new Date(item.createdAt).getMonth() === today.getMonth(),
                )
                .length.toString()}
              icon={CalendarDays}
              color="blue"
            />
            <ModuleStat
              title="Entries"
              value={entries.length.toString()}
              icon={FileText}
              color="mint"
            />
          </>
        )}
      </section>
      <section className="panel module-table-panel">
        <div className="panel-heading module-table-heading">
          <div>
            <h2>{isActivity ? "Transaction history" : title}</h2>
            <p>{subtitle}</p>
          </div>
          <div className="table-actions">
            <label className="search-field">
              <Search size={15} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search..."
              />
            </label>
            <button className="outline-button" onClick={onAdd}>
              <Plus size={15} /> Add new
            </button>
          </div>
        </div>
        <TransactionTable
          entries={entries}
          onSettle={isDebt ? onSettle : undefined}
        />
      </section>
    </div>
  );
}

function ModuleStat({ title, value, icon: Icon, color }) {
  return (
    <div className="module-stat">
      <span className={`metric-icon ${color}`}>
        <Icon size={17} />
      </span>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Reports({ summary, entries }) {
  const now = new Date();
  const usdEntries = entries.filter((entry) => {
    const date = new Date(entry.createdAt);
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear() &&
      entry.currency !== "LBP"
    );
  });
  const categories = [
    [
      "Phone sales & accessories",
      usdEntries
        .filter(
          (e) =>
            ["phone", "accessory"].includes(e.kind) && e.direction === "in",
        )
        .reduce((a, e) => a + e.amount, 0),
      "purple",
    ],
    ["Whish & service commissions", summary.commissions, "blue"],
    [
      "Phone service volume",
      usdEntries
        .filter(
          (e) => ["bill", "recharge"].includes(e.kind) && e.direction === "in",
        )
        .reduce((a, e) => a + e.amount, 0),
      "green",
    ],
    [
      "Phone & accessory purchases",
      usdEntries
        .filter(
          (e) =>
            ["phone", "accessory"].includes(e.kind) && e.direction === "out",
        )
        .reduce((a, e) => a + e.amount, 0),
      "orange",
    ],
    [
      "Electricity",
      usdEntries
        .filter(
          (e) => e.kind === "expense" && e.expenseCategory === "electricity",
        )
        .reduce((a, e) => a + e.amount, 0),
      "orange",
    ],
    [
      "Salaries",
      usdEntries
        .filter((e) => e.kind === "expense" && e.expenseCategory === "salary")
        .reduce((a, e) => a + e.amount, 0),
      "orange",
    ],
    [
      "Rent",
      usdEntries
        .filter((e) => e.kind === "expense" && e.expenseCategory === "rent")
        .reduce((a, e) => a + e.amount, 0),
      "orange",
    ],
    [
      "Daily consumption & other",
      usdEntries
        .filter(
          (e) =>
            e.kind === "expense" &&
            ["daily", "other", ""].includes(e.expenseCategory || ""),
        )
        .reduce((a, e) => a + e.amount, 0),
      "orange",
    ],
  ];
  const max = Math.max(...categories.map((row) => row[1]), 1);
  return (
    <div className="reports-grid">
      <section className="panel report-panel">
        <div className="panel-heading">
          <div>
            <h2>Monthly performance</h2>
            <p>Current month · all recorded activity</p>
          </div>
          <span className="report-period">
            <CalendarDays size={14} /> This month
          </span>
        </div>
        <div className="report-hero">
          <span>Net profit</span>
          <strong>{money(summary.profit)}</strong>
          <span className="profit-chip">
            <TrendingUp size={13} /> Estimated from recorded activity
          </span>
        </div>
        <FlowChart entries={entries} />
      </section>
      <section className="panel breakdown-panel">
        <div className="panel-heading">
          <div>
            <h2>Activity breakdown</h2>
            <p>Current-month sales and cash flow</p>
          </div>
        </div>
        <div className="breakdown-list">
          {categories.map(([label, amount, color]) => (
            <div className="breakdown-item" key={label}>
              <div className="breakdown-copy">
                <span>{label}</span>
                <strong>{money(amount)}</strong>
              </div>
              <div className="bar-track">
                <i
                  className={`bar-${color}`}
                  style={{ width: `${Math.max(4, (amount / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel report-summary">
        <div className="panel-heading">
          <div>
            <h2>Monthly totals</h2>
            <p>Based on your recorded transactions</p>
          </div>
        </div>
        <div className="summary-row">
          <span>Total income incl. retail and commission</span>
          <strong>{money(summary.income)}</strong>
        </div>
        <div className="summary-row">
          <span>Total expenses incl. stock purchases</span>
          <strong className="negative">{money(summary.expenses)}</strong>
        </div>
        <div className="summary-row">
          <span>Commissions</span>
          <strong>{money(summary.commissions)}</strong>
        </div>
        <div className="summary-row summary-profit">
          <span>Estimated profit</span>
          <strong>{money(summary.profit)}</strong>
        </div>
      </section>
    </div>
  );
}

function DailyReminder({ record, onOpen }) {
  const isClosed = record?.status === "closed";
  const isOpen = record?.status === "open";
  const openingMismatch = isOpen && hasVariance(record.openingVariance);
  return (
    <section
      className={`daily-reminder ${openingMismatch ? "reminder-warning" : isClosed ? "reminder-closed" : ""}`}
    >
      <span className="daily-reminder-icon">
        <CalendarDays size={18} />
      </span>
      <div className="daily-reminder-copy">
        <strong>
          {isClosed
            ? "Today's register is closed"
            : isOpen
              ? openingMismatch
                ? "Opening balance mismatch recorded"
                : "Today's register is open"
              : "Start with an opening balance check"}
        </strong>
        <span>
          {isClosed
            ? "Today's close is saved in the monthly archive."
            : isOpen
              ? "Balances were compared with the last close; finish the day in Daily records."
              : "Compare the counted balances with yesterday's close before trading."}
        </span>
      </div>
      <button className="outline-button" onClick={onOpen}>
        Daily records <ArrowRight size={14} />
      </button>
    </section>
  );
}

function DailyRecordsView({
  businessDate,
  dailyLoading,
  record,
  previousRecord,
  expectedOpening,
  records,
  entries,
  session,
  onOpen,
  onCloseDay,
}) {
  const [selectedDate, setSelectedDate] = useState(businessDate);
  const [history, setHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [openingValues, setOpeningValues] = useState(expectedOpening);
  const [closingValues, setClosingValues] = useState(expectedOpening);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isCurrentDate = selectedDate === businessDate;
  const selectedRecord = isCurrentDate
    ? record
    : historyLoading
      ? null
      : history?.record;
  const selectedRecords = isCurrentDate
    ? records
    : historyLoading
      ? []
      : history?.records || [];
  const selectedEntries = isCurrentDate
    ? entries.filter(
        (entry) =>
          businessDateOf(new Date(entry.createdAt)) ===
          (record?.businessDate || businessDate),
      )
    : history?.entries || [];

  useEffect(() => {
    setSelectedDate(businessDate);
  }, [businessDate]);

  useEffect(() => {
    if (isCurrentDate) {
      setHistory(null);
      setHistoryError("");
      setHistoryLoading(false);
      return;
    }

    if (session?.demo) {
      const month = selectedDate.slice(0, 7);
      setHistory({
        record:
          records.find((item) => item.businessDate === selectedDate) || null,
        records: records.filter((item) => item.businessDate.startsWith(month)),
        entries: entries.filter(
          (entry) =>
            businessDateOf(new Date(entry.createdAt)) === selectedDate,
        ),
      });
      setHistoryError("");
      setHistoryLoading(false);
      return;
    }

    if (!session?.token) {
      setHistory(null);
      setHistoryError("Sign in to load this day's saved records.");
      setHistoryLoading(false);
      return;
    }

    let active = true;
    const timezoneOffsetMinutes = new Date(
      `${selectedDate}T00:00:00`,
    ).getTimezoneOffset();
    const query = `date=${selectedDate}&timezoneOffsetMinutes=${timezoneOffsetMinutes}`;
    setHistory(null);
    setHistoryLoading(true);
    setHistoryError("");
    Promise.all([
      apiRequest(`/daily-records?${query}`, { token: session.token }),
      apiRequest(`/entries?${query}`, { token: session.token }),
    ])
      .then(([dailyData, entryData]) => {
        if (!active) return;
        setHistory({
          record: dailyData.record,
          records: dailyData.records,
          entries: entryData.entries.map((entry) => ({
            ...entry,
            id: entry._id,
          })),
        });
      })
      .catch((loadError) => {
        if (active) setHistoryError(loadError.message);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [entries, isCurrentDate, records, selectedDate, session?.demo, session?.token]);

  const todayEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          businessDateOf(new Date(entry.createdAt)) ===
          (record?.businessDate || businessDate),
      ),
    [businessDate, entries, record?.businessDate],
  );
  const expectedClosing = useMemo(
    () =>
      record?.status === "open"
        ? addAccountMovements(record.openingActual, todayEntries)
        : emptyAccounts,
    [record, todayEntries],
  );

  useEffect(() => {
    if (!record) setOpeningValues(expectedOpening);
  }, [expectedOpening, record]);
  useEffect(() => {
    if (record?.status === "open") setClosingValues(expectedClosing);
  }, [record?.businessDate, record?.status]);

  const submitOpening = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onOpen({
        countedBalances: Object.fromEntries(
          Object.keys(emptyAccounts).map((key) => [
            key,
            Number(openingValues[key]),
          ]),
        ),
        note,
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };
  const submitClosing = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onCloseDay({
        countedBalances: Object.fromEntries(
          Object.keys(emptyAccounts).map((key) => [
            key,
            Number(closingValues[key]),
          ]),
        ),
        note,
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="daily-page">
      <section className="panel daily-intro">
        <div className="daily-intro-icon">
          <CalendarDays size={20} />
        </div>
        <div>
          <h2>Daily register · {formatBusinessDate(selectedDate)}</h2>
          <p>
            {isCurrentDate
              ? "Record the opening USD count, compare it with the last close, then close the day with a saved count. Past transactions and monthly records are kept; nothing is erased when a new day starts."
              : "Review the saved opening and closing checks and all transactions for this date. Historical records are read-only."}{" "}
            LBP activity is retained separately and is not converted.
          </p>
        </div>
        <span
          className={`daily-status ${selectedRecord?.status === "closed" ? "daily-status-closed" : selectedRecord?.status === "open" ? "daily-status-open" : ""}`}
        >
          <i />
          {isCurrentDate && dailyLoading
            ? "Loading"
            : !isCurrentDate && historyLoading
              ? "Loading"
              : selectedRecord?.status === "closed"
                ? "Closed"
                : selectedRecord?.status === "open"
                  ? "Open"
                  : isCurrentDate
                    ? "Not opened"
                    : "No register"}
        </span>
      </section>

      <section className="panel daily-date-nav">
        <button
          className="outline-button"
          aria-label="Previous day"
          onClick={() =>
            setSelectedDate((date) => shiftBusinessDate(date, -1))
          }
        >
          <ChevronLeft size={15} /> Previous day
        </button>
        <label>
          Review date
          <input
            type="date"
            value={selectedDate}
            max={businessDate}
            onChange={(event) => {
              if (event.target.value <= businessDate)
                setSelectedDate(event.target.value);
            }}
          />
        </label>
        <button
          className="outline-button"
          aria-label="Next day"
          disabled={shiftBusinessDate(selectedDate, 1) > businessDate}
          onClick={() =>
            setSelectedDate((date) => shiftBusinessDate(date, 1))
          }
        >
          Next day <ChevronRight size={15} />
        </button>
        {!isCurrentDate && (
          <button
            className="text-button"
            onClick={() => setSelectedDate(businessDate)}
          >
            Back to today
          </button>
        )}
      </section>

      {!isCurrentDate ? (
        <HistoricalDayReview
          date={selectedDate}
          loading={historyLoading}
          error={historyError}
          record={history?.record}
          entries={selectedEntries}
        />
      ) : dailyLoading ? (
        <section className="panel daily-loading">
          Loading your saved daily records...
        </section>
      ) : !record ? (
        <section className="daily-columns">
          <div className="panel daily-expectation">
            <div className="panel-heading">
              <div>
                <h2>Expected opening balances</h2>
                <p>
                  {previousRecord
                    ? `Carried forward from ${formatBusinessDate(previousRecord.businessDate)} close`
                    : "Based on your account starting balances and previous activity"}
                </p>
              </div>
              <span className="daily-small-icon">
                <Wallet size={16} />
              </span>
            </div>
            <BalanceComparison expected={expectedOpening} />
          </div>
          <form className="panel daily-count-form" onSubmit={submitOpening}>
            <div className="panel-heading">
              <div>
                <h2>Count at store opening</h2>
                <p>
                  Enter the real balance for each account to identify any
                  shortage or surplus.
                </p>
              </div>
            </div>
            <BalanceInputs values={openingValues} onChange={setOpeningValues} />
            <label className="daily-note-label">
              Opening note{" "}
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Optional shift or staff note"
              />
            </label>
            {error && <div className="form-error">{error}</div>}
            <div className="daily-form-footer">
              <span>Daily records are preserved in this month’s archive.</span>
              <button className="primary-button" disabled={submitting}>
                <Check size={15} />
                {submitting ? "Saving..." : "Save opening check"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <>
          <section className="panel daily-comparison-panel">
            <div className="panel-heading">
              <div>
                <h2>Opening balance check</h2>
                <p>
                  Counted at opening compared with the previous day's closing
                  balance.
                </p>
              </div>
              <span
                className={`variance-summary ${hasVariance(record.openingVariance) ? "variance-alert" : "variance-clear"}`}
              >
                {hasVariance(record.openingVariance)
                  ? `Difference ${money(totalVariance(record.openingVariance))}`
                  : "Balances match"}
              </span>
            </div>
            <BalanceComparison
              expected={record.openingExpected}
              actual={record.openingActual}
              variance={record.openingVariance}
            />
          </section>
          {record.status === "open" ? (
            <form className="panel daily-count-form" onSubmit={submitClosing}>
              <div className="panel-heading">
                <div>
                  <h2>Close today's register</h2>
                  <p>
                    Expected closing balances include this day's paid
                    transactions and commissions.
                  </p>
                </div>
                <span className="daily-small-icon">
                  <Banknote size={16} />
                </span>
              </div>
              <BalanceComparison expected={expectedClosing} />
              <BalanceInputs
                values={closingValues}
                onChange={setClosingValues}
              />
              <label className="daily-note-label">
                Closing note{" "}
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Optional shift or staff note"
                />
              </label>
              {error && <div className="form-error">{error}</div>}
              <div className="daily-form-footer">
                <span>
                  Closing saves this day; it does not delete transactions.
                </span>
                <button className="primary-button" disabled={submitting}>
                  <Check size={15} />
                  {submitting ? "Saving..." : "Save and close day"}
                </button>
              </div>
            </form>
          ) : (
            <section className="panel daily-comparison-panel">
              <div className="panel-heading">
                <div>
                  <h2>Closing balance check</h2>
                  <p>
                    Actual end-of-day count compared with the expected ledger
                    balance.
                  </p>
                </div>
                <span
                  className={`variance-summary ${hasVariance(record.closingVariance) ? "variance-alert" : "variance-clear"}`}
                >
                  {hasVariance(record.closingVariance)
                    ? `Difference ${money(totalVariance(record.closingVariance))}`
                    : "Balances match"}
                </span>
              </div>
              <BalanceComparison
                expected={record.closingExpected}
                actual={record.closingActual}
                variance={record.closingVariance}
              />
              {record.note && (
                <p className="saved-daily-note">Note: {record.note}</p>
              )}
            </section>
          )}
        </>
      )}

      <section className="panel daily-archive">
        <div className="panel-heading">
          <div>
            <h2>Monthly daily records</h2>
            <p>
              Saved daily opening and closing checks ·{" "}
              {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                "en-US",
                { month: "long", year: "numeric" },
              )}
            </p>
          </div>
          <span className="archive-count">{selectedRecords.length} saved</span>
        </div>
        {selectedRecords.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>BUSINESS DATE</th>
                  <th>STATUS</th>
                  <th>OPENING DIFFERENCE</th>
                  <th>CLOSING DIFFERENCE</th>
                </tr>
              </thead>
              <tbody>
                {selectedRecords.map((item) => (
                  <tr key={item.businessDate}>
                    <td>
                      <button
                        className="archive-date-button"
                        onClick={() => setSelectedDate(item.businessDate)}
                      >
                        {formatBusinessDate(item.businessDate)}
                      </button>
                    </td>
                    <td>
                      <span
                        className={`status-pill ${item.status === "closed" ? "status-paid" : "status-owed"}`}
                      >
                        <i />
                        {item.status === "closed" ? "Closed" : "Open"}
                      </span>
                    </td>
                    <td
                      className={
                        hasVariance(item.openingVariance)
                          ? "variance-short"
                          : "variance-cell"
                      }
                    >
                      {hasVariance(item.openingVariance)
                        ? money(totalVariance(item.openingVariance))
                        : "—"}
                    </td>
                    <td
                      className={
                        item.status === "closed" &&
                        hasVariance(item.closingVariance)
                          ? "variance-short"
                          : "variance-cell"
                      }
                    >
                      {item.status === "closed" &&
                      hasVariance(item.closingVariance)
                        ? money(totalVariance(item.closingVariance))
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="archive-empty">
            No daily records have been saved this month yet.
          </div>
        )}
      </section>
    </div>
  );
}

function HistoricalDayReview({ date, loading, error, record, entries }) {
  if (loading) {
    return (
      <section className="panel daily-loading">
        Loading saved records for {formatBusinessDate(date)}...
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel daily-history-error">
        <strong>Could not load this day's records</strong>
        <span>{error}</span>
      </section>
    );
  }

  return (
    <>
      {!record ? (
        <section className="panel daily-history-empty">
          <strong>No daily register was saved for {formatBusinessDate(date)}.</strong>
          <span>
            {entries.length
              ? "Transactions for this date are still available below."
              : "No transactions were recorded for this date."}
          </span>
        </section>
      ) : (
        <>
          <section className="panel daily-comparison-panel">
            <div className="panel-heading">
              <div>
                <h2>Opening balance check</h2>
                <p>
                  Counted at opening compared with the previous day's closing
                  balance.
                </p>
              </div>
              <span
                className={`variance-summary ${hasVariance(record.openingVariance) ? "variance-alert" : "variance-clear"}`}
              >
                {hasVariance(record.openingVariance)
                  ? `Difference ${money(totalVariance(record.openingVariance))}`
                  : "Balances match"}
              </span>
            </div>
            <BalanceComparison
              expected={record.openingExpected}
              actual={record.openingActual}
              variance={record.openingVariance}
            />
          </section>
          {record.status === "closed" ? (
            <section className="panel daily-comparison-panel">
              <div className="panel-heading">
                <div>
                  <h2>Closing balance check</h2>
                  <p>
                    Actual end-of-day count compared with the expected ledger
                    balance.
                  </p>
                </div>
                <span
                  className={`variance-summary ${hasVariance(record.closingVariance) ? "variance-alert" : "variance-clear"}`}
                >
                  {hasVariance(record.closingVariance)
                    ? `Difference ${money(totalVariance(record.closingVariance))}`
                    : "Balances match"}
                </span>
              </div>
              <BalanceComparison
                expected={record.closingExpected}
                actual={record.closingActual}
                variance={record.closingVariance}
              />
              {record.note && (
                <p className="saved-daily-note">Note: {record.note}</p>
              )}
            </section>
          ) : (
            <section className="panel daily-history-empty">
              <strong>This day's register was left open.</strong>
              <span>
                Historical records are read-only; the opening check and saved
                transactions are shown for review.
              </span>
            </section>
          )}
        </>
      )}
      <section className="panel daily-history-transactions">
        <div className="panel-heading">
          <div>
            <h2>Transactions · {formatBusinessDate(date)}</h2>
            <p>Saved activity for this business date · read-only</p>
          </div>
          <span className="archive-count">{entries.length} recorded</span>
        </div>
        <TransactionTable entries={entries} />
      </section>
    </>
  );
}

function BalanceInputs({ values, onChange }) {
  return (
    <div className="balance-input-grid">
      {Object.entries(accountLabels).map(([key, label]) => (
        <label key={key}>
          {label}
          <input
            type="number"
            min={key === "katsh_reseller" ? undefined : "0"}
            step="0.01"
            required
            value={values[key] ?? 0}
            onChange={(event) =>
              onChange((current) => ({ ...current, [key]: event.target.value }))
            }
          />
        </label>
      ))}
    </div>
  );
}

function BalanceComparison({ expected, actual, variance }) {
  return (
    <div className="balance-comparison">
      <div
        className={`balance-comparison-row balance-comparison-head ${actual ? "with-actual" : ""}`}
      >
        <span>Account</span>
        <span>Expected</span>
        {actual && <span>Counted</span>}
        {actual && <span>Difference</span>}
      </div>
      {Object.entries(accountLabels).map(([key, label]) => (
        <div
          className={`balance-comparison-row ${actual ? "with-actual" : ""}`}
          key={key}
        >
          <span>{label}</span>
          <span>{money(expected?.[key] || 0)}</span>
          {actual && (
            <>
              <span>{money(actual[key] || 0)}</span>
              <strong
                className={
                  (variance?.[key] || 0) < -0.009
                    ? "variance-short"
                    : (variance?.[key] || 0) > 0.009
                      ? "variance-surplus"
                      : "variance-cell"
                }
              >
                {money(variance?.[key] || 0)}
              </strong>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function formatBusinessDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function LoginScreen({ onLogin }) {
  const [registerMode, setRegisterMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    name: "",
    businessName: "",
    email: "",
    password: "",
  });

  const authenticate = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest(
        `/auth/${registerMode ? "register" : "login"}`,
        { method: "POST", body: JSON.stringify(values) },
      );
      onLogin({ token: result.token, user: result.user, demo: false });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one" />
      <div className="login-decoration decoration-two" />
      <div className="login-brand">
        <span className="brand-mark">
          <Activity size={19} strokeWidth={2.6} />
        </span>
        <strong>
          AG Cell Finance<span className="brand-period">.</span>
        </strong>
      </div>
      <div className="login-layout">
        <div className="login-story">
          <div className="story-kicker">
            <span /> YOUR BUSINESS, IN BALANCE
          </div>
          <h1>
            Clarity for every
            <br />
            <em>transaction.</em>
          </h1>
          <p>
            One calm place to manage your store, transfers, airtime, and the
            numbers behind it all.
          </p>
          <div className="story-visual">
            <div className="visual-top">
              <div>
                <span>Net profit</span>
                <strong>$2,840.50</strong>
              </div>
              <span className="visual-change">
                <TrendingUp size={13} /> 16.8%
              </span>
            </div>
            <div className="visual-chart">
              <svg
                viewBox="0 0 360 112"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="loginFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#9784ff" stopOpacity=".3" />
                    <stop offset="1" stopColor="#9784ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 94 C34 85 34 68 64 77 S98 61 125 71 S159 35 193 48 S228 63 254 38 S298 49 324 18 S347 23 360 8 V112 H0Z"
                  fill="url(#loginFill)"
                />
                <path
                  d="M0 94 C34 85 34 68 64 77 S98 61 125 71 S159 35 193 48 S228 63 254 38 S298 49 324 18 S347 23 360 8"
                  fill="none"
                  stroke="#a393ff"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
            <div className="visual-footer">
              <span>May 01</span>
              <span>May 08</span>
              <span>May 15</span>
              <span>May 22</span>
              <span>May 30</span>
            </div>
            <div className="visual-note">
              <span className="mini-avatar">M</span>
              <span>
                Your Whish commissions are up <strong>12.5%</strong> this month
              </span>
              <span className="note-arrow">↗</span>
            </div>
          </div>
        </div>
        <div className="login-card">
          <div className="login-card-head">
            <div className="login-icon">
              <Wallet size={19} />
            </div>
            <span className="secure-label">
              <span /> SECURE SIGN IN
            </span>
          </div>
          <h2>{registerMode ? "Create your account" : "Welcome back"}</h2>
          <p className="login-subtitle">
            {registerMode
              ? "Get your business finances in one place."
              : "Sign in to your business workspace."}
          </p>
          <form onSubmit={authenticate} className="login-form">
            {registerMode && (
              <>
                <label>
                  Your name
                  <input
                    autoComplete="name"
                    required
                    minLength={2}
                    placeholder="Alex Morgan"
                    value={values.name}
                    onChange={(e) =>
                      setValues({ ...values, name: e.target.value })
                    }
                  />
                </label>
                <label>
                  Business / store name
                  <input
                    autoComplete="organization"
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Maple Mobile"
                    value={values.businessName}
                    onChange={(e) =>
                      setValues({ ...values, businessName: e.target.value })
                    }
                  />
                </label>
              </>
            )}
            <label>
              Email address
              <div className="input-wrap">
                <span>@</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@yourstore.com"
                  value={values.email}
                  onChange={(e) =>
                    setValues({ ...values, email: e.target.value })
                  }
                />
              </div>
            </label>
            <label>
              Password
              <div className="input-wrap">
                <span className="lock-symbol">●</span>
                <input
                  type="password"
                  autoComplete={
                    registerMode ? "new-password" : "current-password"
                  }
                  minLength={registerMode ? 8 : undefined}
                  required
                  placeholder={
                    registerMode
                      ? "At least 8 characters"
                      : "Enter your password"
                  }
                  value={values.password}
                  onChange={(e) =>
                    setValues({ ...values, password: e.target.value })
                  }
                />
              </div>
            </label>
            {error && <div className="login-error">{error}</div>}
            <button className="login-submit" disabled={busy}>
              {busy
                ? "Please wait..."
                : registerMode
                  ? "Create account"
                  : "Sign in"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="login-divider">
            <span /> <small>OR TAKE A LOOK AROUND</small> <span />
          </div>
          <button
            className="demo-button"
            onClick={() =>
              onLogin({ demo: true, user: { name: "Alex Morgan" } })
            }
          >
            <Sparkles size={16} /> Explore with sample data{" "}
            <ArrowRight size={14} />
          </button>
          <div className="signup-prompt">
            {registerMode ? "Already have an account?" : "New to Storeflow?"}{" "}
            <button
              onClick={() => {
                setRegisterMode(!registerMode);
                setError("");
              }}
            >
              {" "}
              {registerMode ? "Sign in" : "Create an account"}
            </button>
          </div>
          <div className="login-privacy">
            <span>
              <Check size={12} /> Your data stays yours
            </span>
            <span>Privacy-first by design</span>
          </div>
        </div>
      </div>
      <div className="login-copyright">
        <span>© {new Date().getFullYear()} AGCell Finance</span>
        <span>
          Built for the way your business works{" "}
          <span className="tiny-heart">♥</span>
        </span>
      </div>
    </div>
  );
}

function EntryModal({ page, onClose, onSave }) {
  const initialKind =
    page === "whish"
      ? "transfer"
      : page === "services"
        ? "recharge"
        : page === "expenses"
          ? "expense"
          : page === "debts"
            ? "phone"
            : "transfer";
  const [form, setForm] = useState({
    kind: initialKind,
    direction:
      initialKind === "expense" || initialKind === "phone" ? "out" : "in",
    account:
      initialKind === "transfer"
        ? "whish"
        : page === "services"
          ? "alfa"
          : "cash",
    amount: "",
    commission: "",
    currency: "USD",
    person: "",
    description: "",
    expenseCategory: "daily",
    debtStatus: "paid",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const update = (key, value) =>
    setForm((current) => ({
      ...current,
      [key]: value,
      ...(key === "kind" && !["transfer", "recharge", "bill"].includes(value)
        ? { commission: "" }
        : {}),
      ...(key === "direction" && value === "out" ? { commission: "" } : {}),
    }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        amount: Number(form.amount),
        commission: Number(form.commission || 0),
        debtCategory: form.debtStatus === "owed" ? form.kind : "",
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="entry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-heading">
          <div>
            <div className="modal-kicker">BUSINESS ACTIVITY</div>
            <h2 id="modal-title">Add a transaction</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>
              Type
              <select
                value={form.kind}
                onChange={(e) => {
                  const kind = e.target.value;
                  update("kind", kind);
                  if (kind === "expense" || kind === "phone")
                    update("direction", "out");
                }}
              >
                <option value="transfer">Whish transfer</option>
                <option value="recharge">Phone recharge</option>
                <option value="bill">Phone bill</option>
                <option value="accessory">Accessory sale / purchase</option>
                <option value="phone">Phone sale / purchase</option>
                <option value="expense">Business expense</option>
              </select>
            </label>
            <label>
              Direction
              <select
                value={form.direction}
                disabled={form.kind === "expense"}
                onChange={(e) => update("direction", e.target.value)}
              >
                <option value="in">Money in</option>
                <option value="out">Money out</option>
              </select>
            </label>
            <label>
              Account
              <select
                value={form.account}
                onChange={(e) => update("account", e.target.value)}
              >
                {Object.entries(accountLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Amount
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
              />
            </label>
            {["transfer", "recharge", "bill"].includes(form.kind) && (
              <label>
                Commission <span className="optional">(optional)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.commission}
                  onChange={(e) => update("commission", e.target.value)}
                />
              </label>
            )}
            <label>
              Currency
              <select
                value={form.currency}
                onChange={(e) => update("currency", e.target.value)}
              >
                <option value="USD">USD</option>
                <option value="LBP">LBP</option>
              </select>
            </label>
            {form.kind === "expense" && (
              <label>
                Expense category
                <select
                  value={form.expenseCategory}
                  onChange={(e) => update("expenseCategory", e.target.value)}
                >
                  <option value="electricity">Electricity</option>
                  <option value="salary">Salaries</option>
                  <option value="rent">Rent</option>
                  <option value="daily">Daily consumption</option>
                  <option value="other">Other</option>
                </select>
              </label>
            )}
            <label className="form-wide">
              Customer / supplier
              <input
                placeholder="Name (optional)"
                value={form.person}
                onChange={(e) => update("person", e.target.value)}
              />
            </label>
            <label className="form-wide">
              Description
              <input
                placeholder="Add a note about this transaction"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </label>
            <label className="form-wide">
              Payment status
              <select
                value={form.debtStatus}
                onChange={(e) => update("debtStatus", e.target.value)}
              >
                <option value="paid">Paid / settled</option>
                <option value="owed">Unpaid — add to debts</option>
              </select>
            </label>
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              <Plus size={16} />
              {saving ? "Saving..." : "Save transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function OpeningBalancesModal({ balances, onClose, onSave }) {
  const [values, setValues] = useState(balances);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fields = [
    ["cash", "Cash on hand"],
    ["whish", "Whish account"],
    ["whish_system", "Whish system"],
    ["whish_drawer", "Whish drawer"],
    ["alfa", "Alfa airtime"],
    ["touch", "MTC / touch airtime"],
    ["katsh", "Katsh account"],
    ["katsh_reseller", "Katsh reseller"],
    ["katsh_drawer", "Katsh drawer cash"],
  ];
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(
        Object.fromEntries(
          Object.entries(values).map(([key, value]) => [key, Number(value)]),
        ),
      );
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="entry-modal balances-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="balances-title"
      >
        <div className="modal-heading">
          <div>
            <div className="modal-kicker">ACCOUNT SETUP</div>
            <h2 id="balances-title">Starting balances</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <p className="balances-description">
          Enter each account’s balance before your recorded transactions. These
          amounts are used to calculate current available funds.
        </p>
        <form onSubmit={submit}>
          <div className="form-grid">
            {fields.map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={values[key] ?? 0}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                  }
                />
              </label>
            ))}
          </div>
          {error && <div className="form-error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              <Check size={15} />
              {saving ? "Saving..." : "Save balances"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default App;
