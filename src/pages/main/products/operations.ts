import type { InventoryMovement, InventoryMovementType, Product, ProductCatalog, ProductFormValues, ProductStatus } from "./types";
import { normalizeCategories } from "./category-utils.ts";

export interface ProductFilters {
  query: string;
  category: string;
  status: "all" | ProductStatus;
}

export function validateProduct(
  values: ProductFormValues,
  products: Product[],
  editingId?: string,
): string | null {
  if (!values.reference.trim() || !values.name.trim() || !values.category.trim()) {
    return "Completa la referencia, el nombre y la categoría.";
  }
  if (
    !Number.isFinite(values.cost) ||
    values.cost < 0 ||
    !Number.isFinite(values.salePrice) ||
    values.salePrice < 0
  ) {
    return "El costo y el precio deben ser números iguales o mayores que cero.";
  }
  if (!Number.isInteger(values.stock) || values.stock < 0) {
    return "Las existencias deben ser un número entero igual o mayor que cero.";
  }
  if (!Number.isInteger(values.stockMin) || values.stockMin < 0) {
    return "El stock mínimo debe ser un número entero igual o mayor que cero.";
  }
  if (values.fulfillmentType === "on-demand" && (values.stock > 0 || values.stockMin > 0)) {
    return "Los productos bajo pedido no pueden tener existencias físicas ni stock mínimo.";
  }
  const duplicateReference = products.some(
    (product) =>
      product.id !== editingId &&
      product.reference.trim().toLocaleLowerCase("es") ===
        values.reference.trim().toLocaleLowerCase("es"),
  );
  if (duplicateReference) {
    return "Ya existe un producto con esa referencia. Usa una referencia diferente.";
  }
  return null;
}

export function filterProducts(products: Product[], filters: ProductFilters) {
  const query = filters.query.trim().toLocaleLowerCase("es");
  return products
    .filter((product) => {
      const matchesQuery =
        !query ||
        product.name.toLocaleLowerCase("es").includes(query) ||
        product.reference.toLocaleLowerCase("es").includes(query);
      return (
        matchesQuery &&
        (filters.category === "all" || product.category === filters.category) &&
        (filters.status === "all" || product.status === filters.status)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function upsertProduct(
  products: Product[],
  values: ProductFormValues,
  existingProduct: Product | null,
  now = new Date().toISOString(),
): Product[] {
  const nextProduct: Product = existingProduct
    ? { ...existingProduct, ...values, updatedAt: now }
    : {
        ...values,
        id: createProductId(),
        createdAt: now,
        updatedAt: now,
      };
  return existingProduct
    ? products.map((product) =>
        product.id === existingProduct.id ? nextProduct : product,
      )
    : [nextProduct, ...products];
}

export function removeProduct(products: Product[], productId: string) {
  return products.filter((product) => product.id !== productId);
}

export function saveProductToCatalog(
  catalog: ProductCatalog,
  values: ProductFormValues,
  existingProduct: Product | null,
  stockChangeReason: string,
  now = new Date().toISOString(),
): { catalog?: ProductCatalog; error?: string } {
  const validationError = validateProduct(values, catalog.products, existingProduct?.id);
  if (validationError) return { error: validationError };

  const stockDifference = values.stock - (existingProduct?.stock ?? 0);
  if (stockDifference !== 0 && !stockChangeReason.trim()) {
    return { error: "Indica el motivo del cambio de existencias para registrarlo en el historial." };
  }

  const products = upsertProduct(catalog.products, values, existingProduct, now);
  const savedProduct = products.find((product) => product.id === (existingProduct?.id ?? products[0]?.id));
  if (!savedProduct) return { error: "No fue posible preparar el producto para guardarlo." };

  const movements = stockDifference === 0
    ? catalog.movements
    : [createMovement(savedProduct, stockDifference > 0 ? "entry" : "exit", Math.abs(stockDifference), stockChangeReason.trim(), now), ...catalog.movements];

  return {
    catalog: {
      ...catalog,
      products,
      categories: normalizeCategories([...catalog.categories, values.category]),
      movements,
    },
  };
}

export function recordInventoryMovement(
  catalog: ProductCatalog,
  productId: string,
  type: InventoryMovementType,
  quantity: number,
  reason: string,
  now = new Date().toISOString(),
): { catalog?: ProductCatalog; error?: string } {
  const product = catalog.products.find((item) => item.id === productId);
  if (!product) return { error: "No encontramos el producto seleccionado." };
  if (product.fulfillmentType === "on-demand") return { error: "Los productos bajo pedido no manejan existencias físicas." };
  if (!Number.isInteger(quantity) || quantity <= 0) return { error: "La cantidad debe ser un número entero mayor que cero." };
  if (!reason.trim()) return { error: "Escribe el motivo del movimiento." };
  if (type === "exit" && quantity > product.stock) return { error: "La salida supera las existencias disponibles; no se permiten cantidades negativas." };

  const stock = type === "entry" ? product.stock + quantity : product.stock - quantity;
  const updatedProduct = { ...product, stock, updatedAt: now };
  const movement = createMovement(updatedProduct, type, quantity, reason.trim(), now);

  return {
    catalog: {
      ...catalog,
      products: catalog.products.map((item) => item.id === productId ? updatedProduct : item),
      movements: [movement, ...catalog.movements],
    },
  };
}

export function deleteProductFromCatalog(catalog: ProductCatalog, productId: string): ProductCatalog {
  return { ...catalog, products: removeProduct(catalog.products, productId) };
}

export type InventoryState = "available" | "low" | "out" | "on-demand" | "inactive";

export function getInventoryState(product: Product): InventoryState {
  if (product.status === "inactive") return "inactive";
  if (product.fulfillmentType === "on-demand") return "on-demand";
  if (product.stock === 0) return "out";
  if (product.stock <= product.stockMin) return "low";
  return "available";
}

export function getLastMovement(movements: InventoryMovement[], productId: string) {
  return movements
    .filter((movement) => movement.productId === productId)
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))[0] ?? null;
}

function createMovement(
  product: Product,
  type: InventoryMovementType,
  quantity: number,
  reason: string,
  occurredAt: string,
): InventoryMovement {
  return {
    id: createProductId(),
    productId: product.id,
    referenceAtMovement: product.reference,
    productNameAtMovement: product.name,
    type,
    quantity,
    reason,
    occurredAt,
  };
}

function createProductId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `product-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
