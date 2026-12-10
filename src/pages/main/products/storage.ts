import { useEffect, useState } from "react";
import { normalizeCategories } from "./category-utils.ts";
import type { InventoryMovement, Product, ProductCatalog } from "./types";

export const PRODUCT_CATEGORIES = [
  "Cosmética íntima",
  "Bienestar sexual",
  "Lubricantes",
  "Suplementos y colágeno",
  "Cuidado personal",
  "Productos para cambios hormonales",
  "Juguetes para adultos",
  "Otros",
];

const CATALOG_KEY = "pikagestion-catalog-v2";
const LEGACY_PRODUCTS_KEY = "pikagestion-products-v1";
const CATALOG_EVENT = "pikagestion:catalog-updated";

const emptyCatalog = (): ProductCatalog => ({ products: [], categories: [...PRODUCT_CATEGORIES], movements: [] });

export function loadCatalog(): ProductCatalog {
  try {
    const savedCatalog = localStorage.getItem(CATALOG_KEY);
    if (savedCatalog) {
      const parsed: unknown = JSON.parse(savedCatalog);
      if (isRecord(parsed)) {
        const products = Array.isArray(parsed.products) ? parsed.products.map(adaptProduct).filter(isProduct) : [];
        const movements = Array.isArray(parsed.movements) ? parsed.movements.filter(isMovement) : [];
        const categories = normalizeCategories([
          ...PRODUCT_CATEGORIES,
          ...(Array.isArray(parsed.categories) ? parsed.categories.filter((item): item is string => typeof item === "string") : []),
          ...products.map((product) => product.category),
        ]);
        return { products, categories, movements };
      }
    }

    return migrateLegacyProducts();
  } catch {
    return emptyCatalog();
  }
}

export function saveCatalog(catalog: ProductCatalog) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
  localStorage.removeItem(LEGACY_PRODUCTS_KEY);
  window.dispatchEvent(new Event(CATALOG_EVENT));
}

export function useProductCatalog() {
  const [catalog, setCatalog] = useState<ProductCatalog>(loadCatalog);

  useEffect(() => {
    const reload = () => setCatalog(loadCatalog());
    window.addEventListener(CATALOG_EVENT, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener(CATALOG_EVENT, reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  return catalog;
}

function migrateLegacyProducts(): ProductCatalog {
  const catalog = emptyCatalog();
  const legacyValue = localStorage.getItem(LEGACY_PRODUCTS_KEY);
  if (!legacyValue) return catalog;

  try {
    const parsed: unknown = JSON.parse(legacyValue);
    if (Array.isArray(parsed)) {
      catalog.products = parsed.map(adaptProduct).filter(isProduct);
      catalog.categories = normalizeCategories([
        ...catalog.categories,
        ...catalog.products.map((product) => product.category),
      ]);
      localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
      localStorage.removeItem(LEGACY_PRODUCTS_KEY);
    }
  } catch {
    // Conserva intacto el valor anterior si no se puede analizar o migrar.
  }

  return catalog;
}

function adaptProduct(value: unknown): unknown {
  if (!isRecord(value)) return value;
  return {
    ...value,
    stockMin: typeof value.stockMin === "number" && value.stockMin >= 0 ? value.stockMin : 0,
    fulfillmentType: value.fulfillmentType === "on-demand" ? "on-demand" : "physical",
    imageId: typeof value.imageId === "string" ? value.imageId : null,
    status: value.status === "inactive" ? "inactive" : "active",
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date().toISOString(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
  };
}

function isProduct(value: unknown): value is Product {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.reference === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    typeof value.cost === "number" &&
    typeof value.salePrice === "number" &&
    typeof value.stock === "number" &&
    typeof value.stockMin === "number" &&
    (value.status === "active" || value.status === "inactive") &&
    (value.fulfillmentType === "physical" || value.fulfillmentType === "on-demand") &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string";
}

function isMovement(value: unknown): value is InventoryMovement {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.productId === "string" &&
    typeof value.referenceAtMovement === "string" &&
    typeof value.productNameAtMovement === "string" &&
    (value.type === "entry" || value.type === "exit") &&
    typeof value.quantity === "number" &&
    typeof value.reason === "string" &&
    typeof value.occurredAt === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
