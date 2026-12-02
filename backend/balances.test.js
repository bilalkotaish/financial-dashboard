import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { ACCOUNT_KEYS, DailyRecord } from "./models.js";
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

const allBalances = (amount = 0) =>
  Object.fromEntries(ACCOUNT_KEYS.map((key) => [key, amount]));

test("regular opening balances still reject negative values", () => {
  const balances = allBalances();
  balances.katsh_reseller = -25;

  assert.equal(validBalances(balances), false);
});

test("daily counts accept negative Katsh reseller balances only", () => {
  const balances = allBalances();
  balances.katsh_reseller = -25;

  assert.equal(completeBalances(balances, { allowNegativeKatshReseller: true }), true);

  balances.cash = -1;
  assert.equal(completeBalances(balances, { allowNegativeKatshReseller: true }), false);
});

test("daily counts still require every account", () => {
  const balances = allBalances();
  delete balances.katsh_reseller;

  assert.equal(completeBalances(balances, { allowNegativeKatshReseller: true }), false);
});

test("daily records can store negative Katsh reseller counts", () => {
  const record = new DailyRecord({
    userId: new mongoose.Types.ObjectId(),
    businessDate: "2026-11-30",
    openingActual: { katsh_reseller: -25 },
  });

  assert.equal(record.validateSync(), undefined);
});

test("paid Alfa and MTC airtime sales credit Katsh drawer at 1.10", () => {
  const alfaSale = {
    kind: "recharge",
    direction: "out",
    account: "alfa",
    amount: 10,
    currency: "USD",
    debtStatus: "paid",
  };
  const mtcSale = { ...alfaSale, account: "touch", amount: 0.1 };

  assert.equal(calculateKatshDrawerCredit(alfaSale), 11);
  assert.equal(calculateKatshDrawerCredit(mtcSale), 0.11);
});

test("Katsh drawer credit is limited to paid USD airtime sales", () => {
  const sale = {
    kind: "recharge",
    direction: "out",
    account: "alfa",
    amount: 10,
    currency: "USD",
    debtStatus: "paid",
  };

  assert.equal(calculateKatshDrawerCredit({ ...sale, debtStatus: "owed" }), 0);
  assert.equal(calculateKatshDrawerCredit({ ...sale, currency: "LBP" }), 0);
  assert.equal(calculateKatshDrawerCredit({ ...sale, kind: "bill" }), 0);
  assert.equal(calculateKatshDrawerCredit({ ...sale, direction: "in" }), 0);
});

test("only transactions carrying a stored credit affect Katsh drawer", () => {
  const balances = allBalances();
  const oldSale = {
    kind: "recharge",
    direction: "out",
    account: "alfa",
    amount: 10,
  };

  applyEntryMovement(balances, oldSale);
  assert.equal(balances.katsh_drawer, 0);

  const credit = calculateKatshDrawerCredit({
    ...oldSale,
    currency: "USD",
    debtStatus: "paid",
  });
  applyEntryMovement(balances, { ...oldSale, katshDrawerCredit: credit });
  assert.equal(balances.katsh_drawer, 11);
});

test("settling a legacy debt does not backdate the drawer credit", () => {
  const legacyDebt = {
    kind: "recharge",
    direction: "out",
    account: "alfa",
    amount: 10,
    currency: "USD",
    debtStatus: "owed",
  };
  const trackedDebt = { ...legacyDebt, katshDrawerCredit: 0 };

  assert.equal(calculateKatshDrawerCreditOnSettlement(legacyDebt), undefined);
  assert.equal(calculateKatshDrawerCreditOnSettlement(trackedDebt), 11);
});

test("new Money in LBP entries convert at 89,500 LBP per USD", () => {
  const funding = {
    kind: "transfer",
    direction: "in",
    account: "alfa",
    amount: 9000000,
    currency: "LBP",
    debtStatus: "paid",
  };
  const balances = allBalances();

  assert.equal(calculateLbpFundingUsd(funding), 100.56);
  applyEntryMovement(balances, {
    ...funding,
    lbpFundingUsd: calculateLbpFundingUsd(funding),
  });
  assert.equal(balances.alfa, 100.56);
  assert.equal(balances.katsh_reseller, -100.56);
});

test("LBP conversion ignores outgoing, owed, USD, and reseller deposits", () => {
  const funding = {
    direction: "in",
    account: "alfa",
    amount: 9000000,
    currency: "LBP",
    debtStatus: "paid",
  };

  assert.equal(calculateLbpFundingUsd({ ...funding, direction: "out" }), 0);
  assert.equal(calculateLbpFundingUsd({ ...funding, debtStatus: "owed" }), 0);
  assert.equal(calculateLbpFundingUsd({ ...funding, currency: "USD" }), 0);
  assert.equal(
    calculateLbpFundingUsd({ ...funding, account: "katsh_reseller" }),
    0,
  );
});

test("settlement converts only newly tracked LBP funding entries", () => {
  const legacyDebt = {
    direction: "in",
    account: "alfa",
    amount: 9000000,
    currency: "LBP",
    debtStatus: "owed",
  };
  const trackedDebt = { ...legacyDebt, lbpFundingUsd: 0 };

  assert.equal(calculateLbpFundingUsdOnSettlement(legacyDebt), undefined);
  assert.equal(calculateLbpFundingUsdOnSettlement(trackedDebt), 100.56);
});

test("existing LBP entries without a stored conversion do not affect USD balances", () => {
  const balances = allBalances();
  applyEntryMovement(balances, {
    direction: "in",
    account: "alfa",
    amount: 9000000,
    currency: "LBP",
  });

  assert.equal(balances.alfa, 0);
  assert.equal(balances.katsh_reseller, 0);
});

test("Whish USD deposits debit the drawer by the deposited amount", () => {
  const deposit = {
    direction: "in",
    account: "whish",
    amount: 10,
    currency: "USD",
    debtStatus: "paid",
  };
  const balances = allBalances();
  const whishDrawerDebitUsd = calculateWhishDrawerDebitUsd(deposit);

  applyEntryMovement(balances, { ...deposit, whishDrawerDebitUsd });
  assert.equal(whishDrawerDebitUsd, 10);
  assert.equal(balances.whish, 10);
  assert.equal(balances.whish_drawer, -10);
});

test("Whish LBP deposits debit drawer, not Katsh reseller, at the exchange rate", () => {
  const deposit = {
    direction: "in",
    account: "whish_system",
    amount: 9000000,
    currency: "LBP",
    debtStatus: "paid",
  };
  const balances = allBalances();
  const lbpFundingUsd = calculateLbpFundingUsd(deposit);
  const whishDrawerDebitUsd = calculateWhishDrawerDebitUsd(deposit);

  applyEntryMovement(balances, {
    ...deposit,
    lbpFundingUsd,
    whishDrawerDebitUsd,
  });
  assert.equal(lbpFundingUsd, 100.56);
  assert.equal(whishDrawerDebitUsd, 100.56);
  assert.equal(balances.whish_system, 100.56);
  assert.equal(balances.whish_drawer, -100.56);
  assert.equal(balances.katsh_reseller, 0);
});

test("Whish drawer debit applies only to paid incoming Whish account/system deposits", () => {
  const deposit = {
    direction: "in",
    account: "whish",
    amount: 10,
    currency: "USD",
    debtStatus: "paid",
  };

  assert.equal(calculateWhishDrawerDebitUsd({ ...deposit, direction: "out" }), 0);
  assert.equal(calculateWhishDrawerDebitUsd({ ...deposit, account: "whish_drawer" }), 0);
  assert.equal(calculateWhishDrawerDebitUsd({ ...deposit, debtStatus: "owed" }), 0);
});

test("settlement preserves new-only Whish drawer debits", () => {
  const legacyDebt = {
    direction: "in",
    account: "whish",
    amount: 10,
    currency: "USD",
    debtStatus: "owed",
  };
  const trackedDebt = { ...legacyDebt, whishDrawerDebitUsd: 0 };

  assert.equal(calculateWhishDrawerDebitUsdOnSettlement(legacyDebt), undefined);
  assert.equal(calculateWhishDrawerDebitUsdOnSettlement(trackedDebt), 10);
});
