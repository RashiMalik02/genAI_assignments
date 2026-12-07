import { tool } from "langchain";
import * as z from "zod";
import {
  totalExpenses,
  categoryExpenses,
  expenseBreakdown,
  budgetStatus,
  addExpense,
  getExpenses,
} from "./expenses.js";
import { CURRENCY } from "./data.js";

function logCall(name, args, result) {
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result)}`);
}

export const totalExpensesTool = tool(
  async () => {
    const result = { currency: CURRENCY, totalSpent: totalExpenses(), transactions: getExpenses().length };
    logCall("get_total_expenses", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_total_expenses",
    description: "Returns the total amount spent this month across all categories, in INR.",
    schema: z.object({}),
  }
);

export const categoryExpensesTool = tool(
  async ({ category }) => {
    const result = categoryExpenses(category);
    logCall("get_category_expenses", { category }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_category_expenses",
    description:
      "Returns how much was spent in ONE category this month (for example food, travel, shopping). " +
      "Returns found=false with the list of recorded categories if nothing is recorded under that name.",
    schema: z.object({
      category: z.string().trim().min(1).max(40).describe("Category name, e.g. 'food' or 'travel'"),
    }),
  }
);

export const breakdownTool = tool(
  async () => {
    const result = { currency: CURRENCY, categories: expenseBreakdown() };
    logCall("get_expense_breakdown", {}, result);
    return JSON.stringify(result);
  },
  {
    name: "get_expense_breakdown",
    description:
      "Returns spending grouped by category, sorted from highest to lowest, with each category's share of the total. " +
      "Use it to find the highest or lowest category or to base saving suggestions on real data.",
    schema: z.object({}),
  }
);

export const budgetStatusTool = tool(
  async ({ proposedAmount }) => {
    const result = budgetStatus(proposedAmount);
    logCall("get_budget_status", { proposedAmount }, result);
    return JSON.stringify(result);
  },
  {
    name: "get_budget_status",
    description:
      "Returns the monthly budget, total spent and remaining balance. " +
      "Pass proposedAmount when the user asks whether they can afford a new purchase; the result then states whether it fits and by how much it would exceed the budget.",
    schema: z.object({
      proposedAmount: z
        .number()
        .positive()
        .max(10_000_000)
        .optional()
        .describe("Optional amount in INR the user is thinking of spending"),
    }),
  }
);

// Bonus tool. The permission check lives here in code, not in the prompt:
// the server passes allowExpenseChanges=true only when the request explicitly authorises it.
export const addExpenseTool = tool(
  async ({ category, amount }, config) => {
    const allowed = config?.configurable?.allowExpenseChanges === true;
    if (!allowed) {
      const result = {
        added: false,
        reason:
          "The user has not authorised changes. Ask them to resend the request with authorizeChanges set to true.",
      };
      logCall("add_expense", { category, amount }, result);
      return JSON.stringify(result);
    }

    const expense = addExpense(category, amount);
    const result = {
      added: true,
      expense,
      note: "Stored in memory only; it will be lost when the server restarts.",
    };
    logCall("add_expense", { category, amount }, result);
    return JSON.stringify(result);
  },
  {
    name: "add_expense",
    description:
      "Records a new expense. Only use it when the user clearly asks to add or record an expense. " +
      "It will refuse unless the user has authorised changes for this request.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .max(40)
        .regex(/^[a-zA-Z ]+$/, "category may contain letters and spaces only")
        .describe("Category of the expense, e.g. 'food'"),
      amount: z.number().positive().finite().max(10_000_000).describe("Amount in INR, greater than zero"),
    }),
  }
);

export const expenseTools = [totalExpensesTool, categoryExpensesTool, breakdownTool, budgetStatusTool, addExpenseTool];
