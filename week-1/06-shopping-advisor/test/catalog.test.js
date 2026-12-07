import { test } from "node:test";
import assert from "node:assert/strict";
import { ramInGB, searchProduct, filterProducts, checkStock, calculateBundle } from "../src/catalog.js";
import { filterProductsTool, searchProductTool, bundlePriceTool } from "../src/tools.js";

test("parses RAM strings", () => {
  assert.equal(ramInGB("16GB"), 16);
  assert.equal(ramInGB("8 gb"), 8);
  assert.equal(ramInGB(undefined), null);
});

test("search_product finds exact, partial and unknown names", () => {
  assert.equal(searchProduct("macbook air").product.priceINR, 90000);
  assert.equal(searchProduct("asus").product.name, "ASUS Vivobook");
  assert.equal(searchProduct("Samsung Galaxy").found, false);
});

test("filter applies an inclusive budget and includes stock", () => {
  const result = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(result.products.map((p) => p.name), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(result.products.find((p) => p.name === "Dell Inspiron").inStock, false);
});

test("filter by budget and RAM; only ASUS is purchasable", () => {
  const result = filterProducts({ category: "laptops", maxPrice: 60000, minRamGB: 16 });
  assert.deepEqual(result.products.map((p) => p.name), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(result.products.filter((p) => p.inStock).map((p) => p.name), ["ASUS Vivobook"]);
});

test("RAM filter excludes accessories and impossible requirements", () => {
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).count, 0);
  assert.equal(filterProducts({ category: "laptop", minRamGB: 32 }).count, 0);
  assert.equal(filterProducts({ category: "phones" }).found, false);
});

test("stock checks", () => {
  assert.equal(checkStock("Dell Inspiron").available, false);
  assert.equal(checkStock("Logitech Mouse").unitsInStock, 20);
});

test("bundle totals and budget check (bonus)", () => {
  const bundle = calculateBundle(
    [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }, { productName: "Mechanical Keyboard", quantity: 1 }],
    60000
  );
  assert.equal(bundle.totalINR, 60000);
  assert.equal(bundle.withinBudget, true);
  assert.ok(calculateBundle([{ productName: "Dell Inspiron", quantity: 1 }]).problems.length);
});

test("tool schemas reject invalid input", async () => {
  await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(() => filterProductsTool.invoke({ category: "laptop", minRamGB: "16GB" }));
  await assert.rejects(() => searchProductTool.invoke({ productName: "" }));
  await assert.rejects(() => bundlePriceTool.invoke({ items: [] }));
});
