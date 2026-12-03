import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { items, count, total, changeQuantity, remove, clear } = useCart();

  if (items.length === 0) {
    return (
      <main className="container status">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/">← Tiếp tục mua sắm</Link>
      </main>
    );
  }

  const handleClearAll = () => {
    if (window.confirm("Bạn có chắc muốn xóa toàn bộ sản phẩm trong giỏ hàng?")) {
      clear();
    }
  };

  return (
    <main className="container">
      <div className="cart-page-header">
        <div className="cart-title-group">
          <h2 className="section-title">Giỏ hàng của bạn</h2>
          <span className="cart-count-badge">{count} sản phẩm</span>
        </div>

        <button
          type="button"
          className="btn-clear-all"
          onClick={handleClearAll}
        >
          <span className="btn-clear-icon">🗑</span>
          <span>Xóa hết</span>
        </button>
      </div>

      <table className="cart-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ product, quantity }) => (
            <tr key={product.id}>
              <td>
                <Link to={`/products/${product.id}`}>{product.name}</Link>
              </td>
              <td>{formatPrice(product.price)}</td>
              <td>
                <div className="qty">
                  <button
                    onClick={() => changeQuantity(product.id, quantity - 1)}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    onClick={() => changeQuantity(product.id, quantity + 1)}
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>{formatPrice(product.price * quantity)}</td>
              <td>
                <button
                  className="link-btn"
                  onClick={() => remove(product.id)}
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <span>
          Tổng cộng: <strong>{formatPrice(total)}</strong>
        </span>
        <button className="btn" disabled>
          Đặt hàng (buổi 7)
        </button>
      </div>
    </main>
  );
}