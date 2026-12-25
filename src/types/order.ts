export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface OrderProduct {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  status: string;
}

export interface OrderUser {
  _id: string;
  name: string;
  image?: string;
  email?: string;
}

export interface OrderItem {
  listing: OrderProduct | string;
  title: string;
  image: string;
  quantity: number;
  price: number;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  address: string;
}

export interface MarketplaceOrder {
  _id: string;
  orderNumber: string;
  buyer: OrderUser | string;
  seller: OrderUser | string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
}