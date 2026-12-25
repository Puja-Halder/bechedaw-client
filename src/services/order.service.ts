import api from "@/lib/api";
import type {
  MarketplaceOrder,
  OrderStatus,
} from "@/types/order";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getSellerOrders = async (): Promise<MarketplaceOrder[]> => {
  const response = await api.get<ApiResponse<MarketplaceOrder[]>>(
    "/api/orders/seller-orders"
  );

  return response.data.data;
};

export const updateSellerOrderStatus = async (
  orderId: string,
  status: Extract<OrderStatus, "processing" | "shipped">
): Promise<MarketplaceOrder> => {
  const response = await api.patch<ApiResponse<MarketplaceOrder>>(
    `/api/orders/seller-orders/${orderId}/status`,
    { status }
  );

  return response.data.data;
};

export const getBuyerOrders = async (): Promise<MarketplaceOrder[]> => {
  const response = await api.get<ApiResponse<MarketplaceOrder[]>>(
    "/api/orders/my-orders"
  );

  return response.data.data;
};

export const confirmOrderDelivery = async (
  orderId: string
): Promise<MarketplaceOrder> => {
  const response = await api.patch<ApiResponse<MarketplaceOrder>>(
    `/api/orders/my-orders/${orderId}/delivery`
  );

  return response.data.data;
};

export const getBuyerOrderById = async (
  orderId: string
): Promise<MarketplaceOrder> => {
  const response = await api.get<ApiResponse<MarketplaceOrder>>(
    `/api/orders/my-orders/${orderId}`
  );

  return response.data.data;
};