import { products, CURRENCY } from "./data.js";

const normalize = (text) => String(text).trim().toLowerCase().replace(/\s+/g, " ");

// "16GB" -> 16. Products without a RAM value (accessories) return null.
export function ramInGB(ram) {
  if (typeof ram !== "string") return null;
  const match = ram.match(/(\d+(?:\.\d+)?)\s*gb/i);
  return match ? Number(match[1]) : null;
}

// Public shape of a product, with availability spelled out.
function describe(product) {
  return {
    name: product.name,
    category: product.category,
    priceINR: product.price,
    ram: product.ram ?? "not applicable",
    stock: product.stock,
    inStock: product.stock > 0,
  };
}

// Exact name first, then a partial match. Returns one product, several candidates, or nothing.
function matchProducts(productName) {
  const query = normalize(productName);
  const exact = products.find((p) => normalize(p.name) === query);
  if (exact) return [exact];

  const words = query.split(" ").filter(Boolean);
  return products.filter((p) => {
    const name = normalize(p.name);
    return name.includes(query) || query.includes(name) || words.every((w) => name.includes(w));
  });
}

export function searchProduct(productName) {
  const matches = matchProducts(productName);

  if (matches.length === 1) {
    return { found: true, currency: CURRENCY, product: describe(matches[0]) };
  }
  if (matches.length > 1) {
    return {
      found: false,
      ambiguous: true,
      message: "More than one product matches. Ask the user which one they mean.",
      candidates: matches.map((p) => p.name),
    };
  }
  return {
    found: false,
    message: `"${productName}" is not in the store catalogue.`,
    catalogue: products.map((p) => p.name),
  };
}

function normalizeCategory(category) {
  const value = normalize(category);
  const categories = [...new Set(products.map((p) => p.category))];
  // Accept "laptops" for "laptop" and "accessory" for "accessories".
  return categories.find((c) => c === value || `${c}s` === value || c === `${value}s` || c.replace(/ies$/, "y") === value) ?? value;
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const key = normalizeCategory(category);
  const inCategory = products.filter((p) => p.category === key);

  if (!inCategory.length) {
    return {
      found: false,
      message: `No products in category "${category}".`,
      categories: [...new Set(products.map((p) => p.category))],
    };
  }

  const matches = inCategory
    .filter((p) => maxPrice === undefined || p.price <= maxPrice) // inclusive budget
    .filter((p) => {
      if (minRamGB === undefined) return true;
      const ram = ramInGB(p.ram);
      return ram !== null && ram >= minRamGB; // products without RAM cannot satisfy a RAM requirement
    })
    .sort((a, b) => a.price - b.price)
    .map(describe);

  return {
    found: matches.length > 0,
    currency: CURRENCY,
    criteria: { category: key, maxPriceINR: maxPrice ?? null, minRamGB: minRamGB ?? null },
    count: matches.length,
    products: matches,
    note: "Products with inStock=false cannot be bought right now.",
  };
}

export function checkStock(productName) {
  const lookup = searchProduct(productName);
  if (!lookup.found) return lookup;

  const { name, stock, inStock } = lookup.product;
  return {
    found: true,
    name,
    unitsInStock: stock,
    available: inStock,
    status: inStock ? "In stock" : "Out of stock",
  };
}

// Bonus: total price for a set of products, checked against an optional budget.
export function calculateBundle(items, budget) {
  const lines = [];
  const problems = [];

  for (const { productName, quantity } of items) {
    const lookup = searchProduct(productName);
    if (!lookup.found) {
      problems.push(`"${productName}" could not be matched to a single catalogue product.`);
      continue;
    }
    const { name, priceINR, stock } = lookup.product;
    if (quantity > stock) {
      problems.push(`${name}: requested ${quantity}, only ${stock} in stock.`);
    }
    lines.push({ name, quantity, unitPriceINR: priceINR, subtotalINR: priceINR * quantity });
  }

  const totalINR = lines.reduce((sum, line) => sum + line.subtotalINR, 0);
  const result = { currency: CURRENCY, items: lines, totalINR, problems };

  if (budget !== undefined) {
    result.budgetINR = budget;
    result.withinBudget = totalINR <= budget;
    result.differenceINR = budget - totalINR; // negative means over budget
  }
  return result;
}
