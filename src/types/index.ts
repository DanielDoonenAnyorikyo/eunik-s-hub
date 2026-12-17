export type ProductColor = { name: string; hex: string; images: string[] };

export type OrderItem = {
  productId: string;
  productCode: string;
  name: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unitPrice: number;
  imageUrl: string | null;
};

export const ORDER_STATUSES = ["pending", "confirmed", "paid", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type DeliveryMethod = "delivery" | "pickup";

export type CategoryNode = {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  sortOrder: number;
  children: CategoryNode[];
};
