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