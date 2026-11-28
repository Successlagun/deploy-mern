import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatNPR } from "../utils/currency.js";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  return (
    <div className="product-card">
      <Link className="product-image-link" to={`/product/${product._id}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <Link to={`/product/${product._id}`}>
        <h3>{product.name}</h3>
      </Link>
      <p className="product-category">{product.category}</p>
      <div className="product-card-bottom">
        <div>
          <p className="price">{formatNPR(product.price)}</p>
          <p className="rating product-rating">★ {product.rating}</p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product)}
          className="btn primary add-to-cart"
          disabled={product.stock <= 0}
          aria-label={`Add ${product.name} to cart`}
        >
          {product.stock > 0 ? "Add to bag" : "Out of stock"}
        </button>
      </div>
    </div>
  );
}
