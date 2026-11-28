import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatNPR } from "../utils/currency.js";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container">
        <h1>Your cart is empty</h1>
        <Link to="/" className="btn primary">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Your cart</h1>
      <div className="cart">
        {items.map((item) => (
          <div key={item.productId} className="cart-row">
            <img src={item.image} alt={item.name} />
            <div className="cart-info">
              <h3>{item.name}</h3>
              <p>{formatNPR(item.price)}</p>
            </div>
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) =>
                updateQuantity(item.productId, parseInt(e.target.value) || 1)
              }
            />
            <p className="line-total">{formatNPR(item.price * item.quantity)}</p>
            <button className="link-btn" onClick={() => removeFromCart(item.productId)}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h2>Total: {formatNPR(total)}</h2>
        <button
          className="btn primary big"
          onClick={() => {
            if (!user) navigate("/login?redirect=/checkout");
            else navigate("/checkout");
          }}
        >
          Checkout
        </button>
      </div>
    </div>
  );
}
