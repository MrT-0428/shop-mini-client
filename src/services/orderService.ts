import { api } from "./api";
import type { Order, OrderInput } from "../types/api";

// Gửi đơn hàng mới lên server (server tính tổng tiền và trừ tồn kho bằng transaction)
export async function createOrder(input: OrderInput): Promise<Order> {
  const res = await api.post<Order>("/orders", input);
  return res.data;
}

// Lấy thông tin đơn hàng theo id cho trang xác nhận
export async function getOrderById(id: number): Promise<Order> {
  const res = await api.get<Order>(`/orders/${id}`);
  return res.data;
}
export type OrderSummary = {
  id: number;
  total: number;
  status: string;
  createdAt: string;
};

export async function getMyOrders(): Promise<OrderSummary[]> {
  const res = await api.get<OrderSummary[]>("/orders/my");
  return res.data;
}

export type OrderStatus = "pending" | "confirmed" | "shipping" | "done" | "cancelled";

export type OrderItemDetail = {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type OrderDetail = OrderSummary & {
  userId: number | null;
  customerName: string;
  phone: string;
  address: string;
  items?: OrderItemDetail[];
};

export async function getAllOrders(status?: string): Promise<OrderDetail[]> {
  const res = await api.get<OrderDetail[]>("/orders", {
    params: status ? { status } : undefined,
  });
  return res.data;
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<OrderDetail> {
  const res = await api.patch<OrderDetail>(`/orders/${id}/status`, { status });
  return res.data;
}