import assert from "node:assert/strict";

const operations = await import("../src/pages/main/products/operations.ts");
const storage = await import("../src/pages/main/products/storage.ts");
const categoryUtils = await import("../src/pages/main/products/category-utils.ts");
const values = {
  reference: "REF-01",
  name: "Producto de verificación",
  category: "Cosmética íntima",
  cost: 12000,
  salePrice: 26000,
  stock: 6,
  stockMin: 2,
  status: "active",
  fulfillmentType: "physical",
};

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, String(value)),
  removeItem: (key) => memory.delete(key),
};
globalThis.window = { dispatchEvent: () => true };

let catalog = storage.loadCatalog();
assert.equal(catalog.products.length, 0);
assert.equal(storage.PRODUCT_CATEGORIES.length, 8);
assert.deepEqual(categoryUtils.normalizeCategories(["Nueva categoría", " nueva categoría "]), ["Nueva categoría"]);
assert.deepEqual(categoryUtils.normalizeCategories(["Cosmética íntima", "Cosmetica intima"]), ["Cosmética íntima"]);
assert.equal(operations.saveProductToCatalog(catalog, values, null, "").error, "Indica el motivo del cambio de existencias para registrarlo en el historial.");

let result = operations.saveProductToCatalog(catalog, values, null, "Conteo inicial", "2026-11-17T10:00:00.000Z");
assert.ok(result.catalog);
catalog = result.catalog;
const product = catalog.products[0];
assert.equal(product.stock, 6);
assert.equal(catalog.movements.length, 1);

result = operations.saveProductToCatalog(catalog, {
  ...values,
  reference: "REF-02",
  name: "Producto actualizado",
  category: "Cuidado personal",
}, product, "", "2026-11-17T11:00:00.000Z");
assert.ok(result.catalog);
catalog = result.catalog;
assert.equal(catalog.products[0].reference, "REF-02");
assert.equal(catalog.products[0].name, "Producto actualizado");
assert.equal(catalog.products[0].category, "Cuidado personal");
assert.equal(operations.getInventoryState(catalog.products[0]), "available");

result = operations.recordInventoryMovement(catalog, product.id, "entry", 4, "Reposición", "2026-11-17T12:00:00.000Z");
assert.ok(result.catalog);
catalog = result.catalog;
assert.equal(catalog.products[0].stock, 10);
result = operations.recordInventoryMovement(catalog, product.id, "exit", 3, "Venta", "2026-11-17T13:00:00.000Z");
assert.ok(result.catalog);
catalog = result.catalog;
assert.equal(catalog.products[0].stock, 7);
assert.match(operations.recordInventoryMovement(catalog, product.id, "exit", 8, "Salida excedida").error, /no se permiten cantidades negativas/);
assert.match(operations.recordInventoryMovement(catalog, product.id, "entry", -1, "Cantidad inválida").error, /entero mayor que cero/);

storage.saveCatalog(catalog);
const reloadedCatalog = storage.loadCatalog();
assert.equal(reloadedCatalog.products[0].name, "Producto actualizado");
assert.equal(reloadedCatalog.products[0].stock, 7);
assert.equal(reloadedCatalog.movements.length, 3);

const deletedCatalog = operations.deleteProductFromCatalog(reloadedCatalog, product.id);
assert.equal(deletedCatalog.products.length, 0);
assert.equal(deletedCatalog.movements.length, 3);

memory.clear();
memory.set("pikagestion-products-v1", JSON.stringify([{
  id: "legacy-1",
  reference: "OLD-1",
  name: "Producto anterior",
  category: "Otros",
  cost: 10,
  salePrice: 20,
  stock: 4,
  status: "active",
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
}]));
const migratedCatalog = storage.loadCatalog();
assert.equal(migratedCatalog.products[0].name, "Producto anterior");
assert.equal(migratedCatalog.products[0].stock, 4);
assert.equal(migratedCatalog.products[0].stockMin, 0);
assert.equal(memory.has("pikagestion-products-v1"), false);

console.log("OK: alta, edición, entradas/salidas, bloqueo de negativos, persistencia, migración e historial.");
