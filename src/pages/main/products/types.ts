export type ProductStatus = "active" | "inactive";
export type FulfillmentType = "physical" | "on-demand";
export type InventoryMovementType = "entry" | "exit";

export interface Product {
  id: string;
  reference: string;
  name: string;
  category: string;
  cost: number;
  salePrice: number;
  stock: number;
  stockMin: number;
  status: ProductStatus;
  fulfillmentType: FulfillmentType;
  imageId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProductFormValues = Omit<Product, "id" | "createdAt" | "updatedAt"> & { imageId: string | null };

export interface InventoryMovement {
  id: string;
  productId: string;
  referenceAtMovement: string;
  productNameAtMovement: string;
  type: InventoryMovementType;
  quantity: number;
  reason: string;
  occurredAt: string;
}

export interface ProductCatalog {
  products: Product[];
  categories: string[];
  movements: InventoryMovement[];
}
