import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get("/products", { params: category ? { category } : {} })
      .then((res) => setProducts(res.data))
      .catch((err) => setError(err.response?.data?.error || err.message))
      .finally(() => setLoading(false));
  }, [category]);

  const categories = [
    "",
    ...new Set([
      "electronics",
      "clothing",
      "home",
      "accessories",
      "footwear",
      "fitness",
      ...products.map((product) => product.category).filter(Boolean),
    ]),
  ];
  const visibleProducts = products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const featuredProduct =
    products.find((product) => product.name === "Lounge Chair") || products[0];

  return (
    <main className="container home-container">
      <section className="hero" aria-label="Welcome to SuccessMart">
        <div className="hero-copy">
          <p className="eyebrow">The SuccessMart edit</p>
          <h1>Good things for the everyday.</h1>
          <p>A considered mix of useful, well-made things for home, work and everything in between.</p>
          <a className="btn primary" href="#collection">Explore the collection</a>
        </div>
        {featuredProduct && (
          <Link className="hero-image-link" to={`/product/${featuredProduct._id}`}>
            <img src={featuredProduct.image} alt={featuredProduct.name} />
            <span className="hero-caption">
              <span>In focus&nbsp; / &nbsp;{featuredProduct.name}</span>
              <span>Discover&nbsp; ↗</span>
            </span>
          </Link>
        )}
      </section>

      <section id="collection" className="collection">
        <div className="collection-heading">
          <div>
            <p className="eyebrow">Find your next favourite</p>
            <h2>Shop the collection</h2>
          </div>
          <p className="collection-count">
            {loading ? "Finding the good stuff…" : `${visibleProducts.length} items`}
          </p>
        </div>

        <div className="collection-tools">
          <div className="filters" aria-label="Filter products by category">
            {categories.map((c) => (
              <button
                key={c || "all"}
                type="button"
                onClick={() => setCategory(c)}
                className={`chip ${category === c ? "active" : ""}`}
                aria-pressed={category === c}
              >
                {c || "All"}
              </button>
            ))}
          </div>
          <input
            className="catalog-search"
            type="search"
            aria-label="Search products"
            placeholder="Search the collection"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {loading && <p>Loading products...</p>}
        {error && <p className="error">Error: {error}</p>}

        {!loading && !error && visibleProducts.length === 0 && (
          <p className="empty-results">No products found. Try another search or category.</p>
        )}

        <div className="grid">
          {visibleProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
