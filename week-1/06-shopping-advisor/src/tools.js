import { tool } from "langchain";
import * as z from "zod";
import { searchProduct, filterProducts, checkStock, calculateBundle } from "./catalog.js";

function logCall(name, args, result) {
  console.log(`[tool] ${name}(${JSON.stringify(args)}) -> ${JSON.stringify(result).slice(0, 200)}`);
}

const productName = z.string().trim().min(1).max(80).describe("Product name, e.g. 'ASUS Vivobook'");

export const searchProductTool = tool(
  async ({ productName }) => {
    const result = searchProduct(productName);
    logCall("search_product", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "search_product",
    description:
      "Looks up ONE named product in our store catalogue and returns its store price (INR), category, RAM and stock. " +
      "Use it when the user names a specific product.",
    schema: z.object({ productName }),
  }
);

export const filterProductsTool = tool(
  async (args) => {
    const result = filterProducts(args);
    logCall("filter_products", args, result);
    return JSON.stringify(result);
  },
  {
    name: "filter_products",
    description:
      "Lists store products in a category, optionally filtered by maximum price (inclusive, INR) and minimum RAM in GB. " +
      "Results include stock so you can tell what is available. Use it for budget or specification based recommendations.",
    schema: z.object({
      category: z.string().trim().min(1).max(40).describe("Category: 'laptop' or 'accessories'"),
      maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().int().positive().max(256).optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  }
);

export const checkStockTool = tool(
  async ({ productName }) => {
    const result = checkStock(productName);
    logCall("check_stock", { productName }, result);
    return JSON.stringify(result);
  },
  {
    name: "check_stock",
    description: "Checks whether ONE named store product is currently available and how many units are in stock.",
    schema: z.object({ productName }),
  }
);

// Bonus tool.
export const bundlePriceTool = tool(
  async ({ items, budget }) => {
    const result = calculateBundle(items, budget);
    logCall("calculate_bundle_price", { items, budget }, result);
    return JSON.stringify(result);
  },
  {
    name: "calculate_bundle_price",
    description:
      "Calculates the combined store price of several products (with quantities) and, if a budget is given, whether the total fits. " +
      "Use it whenever you suggest more than one product together.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName,
            quantity: z.number().int().positive().max(50).default(1).describe("How many units"),
          })
        )
        .min(1)
        .max(10),
      budget: z.number().nonnegative().finite().optional().describe("Total budget in INR"),
    }),
  }
);

export const catalogueTools = [searchProductTool, filterProductsTool, checkStockTool, bundlePriceTool];
