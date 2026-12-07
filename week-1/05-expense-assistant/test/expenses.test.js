import { test } from "node:test";
import assert from "node:assert/strict";
import { totalExpenses, categoryExpenses, expenseBreakdown, budgetStatus } from "../src/expenses.js";
import { starterExpenses } from "../src/data.js";
import { budgetStatusTool, addExpenseTool, categoryExpensesTool } from "../src/tools.js";

test("total matches the reference value", () => {
  assert.equal(totalExpenses(), 13500);
});

test("category totals match the reference table", () => {
  const expected = { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 };
  for (const [category, amount] of Object.entries(expected)) {
    assert.equal(categoryExpenses(category).total, amount);
  }
  assert.equal(categoryExpenses("  FOOD ").total, 2200);
});

test("unknown category returns not found", () => {
  const result = categoryExpenses("rent");
  assert.equal(result.found, false);
  assert.ok(result.recordedCategories.includes("food"));
});

test("breakdown is grouped by amount and shopping is highest", () => {
  const breakdown = expenseBreakdown();
  assert.equal(breakdown[0].category, "shopping");
  assert.equal(breakdown[0].amount, 5500);
  assert.equal(breakdown.length, 5);
  assert.equal(breakdown.reduce((s, c) => s + c.amount, 0), 13500);
});

test("budget status and proposed purchase", () => {
  const status = budgetStatus();
  assert.equal(status.remaining, 6500);
  const withPurchase = budgetStatus(8000);
  assert.equal(withPurchase.proposedPurchase.withinBudget, false);
  assert.equal(withPurchase.proposedPurchase.exceedsBudgetBy, 1500);
  assert.equal(budgetStatus(6500).proposedPurchase.withinBudget, true);
});

test("edge cases: empty data and exceeded budget", () => {
  assert.equal(totalExpenses([]), 0);
  assert.deepEqual(expenseBreakdown([]), []);
  const over = budgetStatus(undefined, [{ id: 1, category: "x", amount: 25000 }]);
  assert.equal(over.overBudget, true);
  assert.equal(over.remaining, -5000);
});

test("tools validate their input", async () => {
  await assert.rejects(() => budgetStatusTool.invoke({ proposedAmount: -5 }));
  await assert.rejects(() => categoryExpensesTool.invoke({ category: 7 }));
  await assert.rejects(() => addExpenseTool.invoke({ category: "food", amount: 0 }));
});

test("add_expense refuses without authorisation and never touches the starter data", async () => {
  const refused = JSON.parse(await addExpenseTool.invoke({ category: "food", amount: 100 }));
  assert.equal(refused.added, false);
  assert.equal(totalExpenses(), 13500);

  const added = JSON.parse(
    await addExpenseTool.invoke({ category: "food", amount: 100 }, { configurable: { allowExpenseChanges: true } })
  );
  assert.equal(added.added, true);
  assert.equal(totalExpenses(), 13600);
  assert.equal(starterExpenses.length, 10);
});
