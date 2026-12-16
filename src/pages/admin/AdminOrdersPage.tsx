import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  getAllOrders,
  updateOrderStatus,
  type OrderDetail,
  type OrderStatus,
} from "../../services/orderService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "pending (Chờ xác nhận)" },
  { value: "confirmed", label: "confirmed (Đã xác nhận)" },
  { value: "shipping", label: "shipping (Đang giao)" },
  { value: "done", label: "done (Hoàn tất)" },
  { value: "cancelled", label: "cancelled (Đã hủy)" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllOrders(statusFilter || undefined);
      setOrders(list);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: number, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setMessage("");
    setError("");
    try {
      await updateOrderStatus(orderId, nextStatus);
      setMessage(`Đã cập nhật trạng thái đơn #${orderId} thành "${nextStatus}"`);
      await loadOrders();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container">
      <h2 className="section-title">Quản trị đơn hàng</h2>

      <div className="detail-actions">
        <label>
          Lọc trạng thái:{" "}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tất cả</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="status">Đang tải danh sách đơn hàng...</p>
      ) : orders.length === 0 ? (
        <p className="empty">Không có đơn hàng nào.</p>
      ) : (
        <table className="cart-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Ngày đặt</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link to={`/orders/${o.id}`}>#{o.id}</Link>
                </td>
                <td>
                  <div>{o.customerName}</div>
                  <small>{o.phone}</small>
                </td>
                <td>{new Date(o.createdAt).toLocaleString("vi-VN")}</td>
                <td>{formatPrice(o.total)}</td>
                <td>
                  <select
                    value={o.status}
                    disabled={updatingId === o.id}
                    onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}