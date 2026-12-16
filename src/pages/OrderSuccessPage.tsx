import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Order } from "../types/api";
import { getOrderById } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Tải thông tin đơn hàng theo id trên URL
  useEffect(() => {
    setLoading(true);
    getOrderById(Number(id))
      .then((res) => {
        setOrder(res);
        setError("");
      })
      .catch((err) => {
        setOrder(null);
        setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="container status">Đang tải thông tin đơn hàng...</p>;
  }

  if (error || !order) {
    return (
      <div className="container status">
        <p className="error">{error || "Không tìm thấy đơn hàng"}</p>
        <Link to="/">← Về trang chủ</Link>
      </div>
    );
  }

  return (
    <div className="container order-success">
      <h2>Đặt hàng thành công!</h2>
      <p>
        Mã đơn hàng: <strong>#{order.id}</strong> · Trạng thái: <strong>{order.status}</strong>
      </p>
      <p>
        Người nhận: <strong>{order.customerName}</strong> · SĐT: <strong>{order.phone}</strong>
      </p>
      <p>
        Địa chỉ giao hàng: <strong>{order.address}</strong>
      </p>

      <table className="order-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.name}</td>
              <td>{formatPrice(item.unitPrice)}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.unitPrice * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="order-total">
        Tổng thanh toán: <strong>{formatPrice(order.total)}</strong>
      </p>

      <Link className="btn" to="/">
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}