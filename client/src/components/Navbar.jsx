import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <>
      <div className="announcement-bar">Thoughtful picks for everyday living</div>
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SuccessMart</span>
        </Link>
        <div className="nav-links">
          <Link to="/">Shop</Link>
          <Link to="/cart">
            Bag {count > 0 && <span className="badge">{count}</span>}
          </Link>
          {user ? (
            <>
              <Link to="/orders">Orders</Link>
              {user.isAdmin && <Link to="/admin">Admin</Link>}
              {!user.isAdmin && (
                <Link to="/admin/login" className="admin-login-link">Admin login</Link>
              )}
              <span className="greeting">
                Hi, {typeof user.name === "string" ? user.name.trim().split(/\s+/)[0] : "there"}
              </span>
              <button
                className="link-btn"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/signup" className="signup-link">Create account</Link>
              <Link to="/admin/login" className="admin-login-link">Admin login</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
