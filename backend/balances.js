import { ACCOUNT_KEYS } from "./models.js";

const KATSH_AIRTIME_CREDIT_RATE = 1.1;
const LBP_PER_USD_RATE = 89500;

export function validBalances(value, { allowNegativeKatshReseller = false } = {}) {
  return value && typeof value === "object" && !Array.isArray(value) &&
    Object.entries(value).every(([key, amount]) =>
      ACCOUNT_KEYS.includes(key) &&
      Number.isFinite(amount) &&
      (amount >= 0 || (allowNegativeKatshReseller && key === "katsh_reseller")),
    );
}

export function completeBalances(value, options) {
  return validBalances(value, options) &&
    ACCOUNT_KEYS.every((key) => Object.prototype.hasOwnProperty.call(value, key));
}

export function calculateKatshDrawerCredit(entry) {
  const isAirtimeSale =
    entry.kind === "recharge" &&
    ["alfa", "touch"].includes(entry.account) &&
    entry.direction === "out" &&
    entry.currency === "USD" &&
    entry.debtStatus === "paid";

  return isAirtimeSale
    ? Math.round(entry.amount * KATSH_AIRTIME_CREDIT_RATE * 100) / 100
    : 0;
}

export function calculateKatshDrawerCreditOnSettlement(entry) {
  if (entry.katshDrawerCredit === undefined) return undefined;
  return calculateKatshDrawerCredit({
    kind: entry.kind,
    direction: entry.direction,
    account: entry.account,
    amount: entry.amount,
    currency: entry.currency,
    debtStatus: "paid",
  });
}

export function calculateLbpFundingUsd(entry) {
  const isLbpFunding =
    entry.direction === "in" &&
    entry.account !== "katsh_reseller" &&
    entry.currency === "LBP" &&
    entry.debtStatus === "paid";

  return isLbpFunding
    ? Math.round((entry.amount / LBP_PER_USD_RATE) * 100) / 100
    : 0;
}

export function calculateLbpFundingUsdOnSettlement(entry) {
  if (entry.lbpFundingUsd === undefined) return undefined;
  return calculateLbpFundingUsd({
    direction: entry.direction,
    account: entry.account,
    amount: entry.amount,
    currency: entry.currency,
    debtStatus: "paid",
  });
}

export function calculateWhishDrawerDebitUsd(entry) {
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
}

export function calculateWhishDrawerDebitUsdOnSettlement(entry) {
  if (entry.whishDrawerDebitUsd === undefined) return undefined;
  return calculateWhishDrawerDebitUsd({
    direction: entry.direction,
    account: entry.account,
    amount: entry.amount,
    currency: entry.currency,
    debtStatus: "paid",
  });
}

export function applyEntryMovement(balances, entry) {
  if (entry.currency === "LBP") {
    const fundingUsd = Number(entry.lbpFundingUsd) || 0;
    if (fundingUsd > 0) {
      balances[entry.account] = (balances[entry.account] || 0) + fundingUsd;
      const whishDrawerDebitUsd = Number(entry.whishDrawerDebitUsd) || 0;
      if (whishDrawerDebitUsd > 0) {
        balances.whish_drawer = (balances.whish_drawer || 0) - whishDrawerDebitUsd;
      } else {
        balances.katsh_reseller = (balances.katsh_reseller || 0) - fundingUsd;
      }
    }
    return;
  }

  const movement = entry.direction === "in" ? entry.amount : -entry.amount;
  balances[entry.account] = (balances[entry.account] || 0) + movement +
    (entry.direction === "in" ? entry.commission || 0 : 0);
  balances.katsh_drawer = (balances.katsh_drawer || 0) +
    (Number(entry.katshDrawerCredit) || 0);
  balances.whish_drawer = (balances.whish_drawer || 0) -
    (Number(entry.whishDrawerDebitUsd) || 0);
}
