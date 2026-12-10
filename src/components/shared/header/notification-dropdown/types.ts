export type NotificationCategory = "inventory" | "orders" | "purchases" | "finance";
export type NotificationType =
  | "low_stock" | "out_of_stock" | "restock_needed"
  | "new_order" | "deposit_received" | "payment_pending" | "ready_for_delivery" | "order_delivered"
  | "purchase_awaiting_receipt" | "supplier_product_received"
  | "income_recorded" | "expense_recorded" | "balance_due";

export interface NotificationItem {
  id: string;
  dedupeKey: string;
  category: NotificationCategory;
  type: NotificationType;
  title: string;
  description: string;
  href: string;
  createdAt: string;
  readAt: string | null;
}

export type NewNotification = Omit<NotificationItem, "id" | "createdAt" | "readAt">;
