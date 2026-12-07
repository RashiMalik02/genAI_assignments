import { starterExpenses, monthlyBudget, CURRENCY } from "./data.js";

// Working copy for this process. The starter array itself is never modified.
// Anything added through add_expense is lost when the server restarts.
const store = starterExpenses.map((e) => ({ ...e }));

export function getExpenses() {
  return store;
}

export function normalizeCategory(category) {
  return String(category).trim().toLowerCase();
}

export function totalExpenses(expenses = store) {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function expenseBreakdown(expenses = store) {
  const totals = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  const total = totalExpenses(expenses);
  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      sharePercent: total ? Math.round((amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function categoryExpenses(category, expenses = store) {
  const key = normalizeCategory(category);
  const matches = expenses.filter((e) => e.category === key);

  if (!matches.length) {
    return {
      found: false,
      category: key,
      message: `No expenses are recorded under "${key}".`,
      recordedCategories: [...new Set(expenses.map((e) => e.category))],
    };
  }

  return {
    found: true,
    category: key,
    currency: CURRENCY,
    total: totalExpenses(matches),
    transactions: matches.length,
  };
}

export function budgetStatus(proposedAmount, expenses = store, budget = monthlyBudget) {
  const totalSpent = totalExpenses(expenses);
  const remaining = budget - totalSpent;

  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalSpent,
    remaining,
    percentUsed: Math.round((totalSpent / budget) * 1000) / 10,
    overBudget: remaining < 0,
  };

  if (proposedAmount !== undefined) {
    const remainingAfter = remaining - proposedAmount;
    status.proposedPurchase = {
      amount: proposedAmount,
      remainingAfterPurchase: remainingAfter,
      withinBudget: remainingAfter >= 0,
      exceedsBudgetBy: remainingAfter < 0 ? -remainingAfter : 0,
    };
  }

  return status;
}

// Bonus: only called after the server has confirmed the user authorised changes.
export function addExpense(category, amount) {
  const nextId = store.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  const expense = { id: nextId, category: normalizeCategory(category), amount };
  store.push(expense);
  return expense;
}
