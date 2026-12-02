
import type { CartItem } from "../utils/cart";
import { formatPrice } from "../utils/format";

type Props = {
  items: CartItem[];
  onUpdate: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onClose: () => void;
   onClear: () => void;
};

export default function Cart({
  items,
  onUpdate,
  onRemove,
  onClose,
  onClear,
}: Props) {
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="cart-overlay">
      <div className="cart-panel">
        <div className="cart-header">
            <h2>Giỏ hàng của bạn</h2>

        <div className="cart-header-actions">
            {items.length > 0 && (
                <button className="cart-clear" onClick={onClear}>
                <span>🗑</span>
                Xóa hết
                </button>
            )
        }
    <button onClick={onClose}>✕</button>
  </div>
</div>

        {items.length === 0 ? (
          <p className="empty">Giỏ hàng đang trống.</p>
        ) : (
          <div className="cart-items">
            {items.map((item) => (
              <div className="cart-item" key={item.product.id}>
                <img
                  src={item.product.image}
                  alt={item.product.name}
                />

                <div className="cart-item-info">
                  <h3>{item.product.name}</h3>
                  <p>{formatPrice(item.product.price)}</p>

                  <div className="cart-quantity">
                    <button
                      onClick={() =>
                        onUpdate(
                          item.product.id,
                          item.quantity - 1
                        )
                      }
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        onUpdate(
                          item.product.id,
                          item.quantity + 1
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="cart-remove"
                    onClick={() => onRemove(item.product.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="cart-footer">
          <h3>Tổng tiền: {formatPrice(total)}</h3>
          <button className="btn" onClick={onClose}>
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    </div>
  );
}
