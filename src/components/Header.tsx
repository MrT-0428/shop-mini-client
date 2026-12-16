import { Link, NavLink } from "react-router";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          LKT<span>Shop</span>
        </Link>

        <nav className="nav">
          <NavLink to="/" end>
            Trang chủ
          </NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          {user && (
          <>
          <NavLink to="/my-orders">Đơn của tôi</NavLink>
          <NavLink to="/profile">Tài khoản</NavLink>
          </>
          )}
          {user?.role === "admin" && (
            <>
              <NavLink to="/admin/products">Quản trị SP</NavLink>
              <NavLink to="/admin/orders">Quản trị đơn</NavLink>
            </>
          )}
        </nav>

        <div className="header-actions">
          <Link to="/cart" className="cart-link">
            🛒 Giỏ hàng ({count})
          </Link>
          {user ? (
            <>
              <span className="hello">Chào, {user.fullName}</span>
              <button type="button" className="logout-btn" onClick={logout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/login" className="login-btn">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}