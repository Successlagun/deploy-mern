import { useEffect, useState } from "react";
import api from "../api/client.js";
import { formatNPR } from "../utils/currency.js";

const emptyProduct = {
  name: "",
  description: "",
  category: "",
  image: "",
  price: "",
  stock: "",
  rating: "5",
};

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || "Something went wrong";
}

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadProducts() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/products");
      setProducts(data);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const totalUnits = products.reduce((sum, product) => sum + (Number(product.stock) || 0), 0);
  const lowStockCount = products.filter((product) => {
    const stock = Number(product.stock) || 0;
    return stock > 0 && stock <= 5;
  }).length;
  const outOfStockCount = products.filter((product) => (Number(product.stock) || 0) <= 0).length;

  function startCreate() {
    setForm(emptyProduct);
    setEditingId(null);
    setError("");
    setNotice("");
  }

  function startEdit(product) {
    setForm({
      name: product.name,
      description: product.description || "",
      category: product.category,
      image: product.image,
      price: String(product.price),
      stock: String(product.stock),
      rating: String(product.rating),
    });
    setEditingId(product._id);
    setError("");
    setNotice("");
    document.getElementById("product-form-heading")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating),
    };

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
        setNotice("Product updated.");
      } else {
        await api.post("/admin/products", payload);
        setNotice("Product added.");
      }
      setForm(emptyProduct);
      setEditingId(null);
      await loadProducts();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Remove "${product.name}" from the catalog? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await api.delete(`/admin/products/${product._id}`);
      if (editingId === product._id) startCreate();
      setNotice(`${product.name} removed.`);
      await loadProducts();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <main className="container admin-page">
      <header className="admin-heading">
        <div>
          <p className="eyebrow">Store operations</p>
          <h1>Inventory</h1>
          <p>Manage your catalog and keep an eye on available stock.</p>
        </div>
        <button type="button" className="btn primary" onClick={startCreate}>
          Add product
        </button>
      </header>

      <section className="inventory-stats" aria-label="Inventory summary">
        <article className="inventory-stat">
          <span>Products</span>
          <strong>{products.length}</strong>
          <small>Active catalog items</small>
        </article>
        <article className="inventory-stat">
          <span>Units in stock</span>
          <strong>{totalUnits.toLocaleString("en-NP")}</strong>
          <small>Across all products</small>
        </article>
        <article className="inventory-stat">
          <span>Low stock</span>
          <strong>{lowStockCount}</strong>
          <small>5 or fewer units</small>
        </article>
        <article className="inventory-stat">
          <span>Out of stock</span>
          <strong>{outOfStockCount}</strong>
          <small>Unavailable to order</small>
        </article>
      </section>

      {error && <p className="error admin-message" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-workspace">
        <div className="admin-products">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">Your catalog</p>
              <h2>Products</h2>
            </div>
            <span>{products.length} total</span>
          </div>
          {loading ? (
            <p>Loading inventory…</p>
          ) : products.length === 0 ? (
            <p className="empty-results">No products yet. Add one to start your catalog.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                    <th scope="col">In stock</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="admin-product-cell">
                          <img src={product.image} alt="" loading="lazy" />
                          <span>{product.name}</span>
                        </div>
                      </td>
                      <td className="admin-category">{product.category}</td>
                      <td>{formatNPR(product.price)}</td>
                      <td>
                        <span className={`stock-count ${(Number(product.stock) || 0) <= 5 ? "stock-low" : ""}`}>
                          {Number(product.stock) || 0}
                        </span>
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="link-btn" onClick={() => startEdit(product)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="link-btn delete-link"
                            onClick={() => handleDelete(product)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="admin-form-panel">
          <p className="eyebrow">Catalog details</p>
          <h2 id="product-form-heading">{editingId ? "Edit product" : "Add a product"}</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            <label>
              Product name
              <input name="name" value={form.name} onChange={updateField} maxLength="120" required />
            </label>
            <label>
              Category
              <input
                name="category"
                value={form.category}
                onChange={updateField}
                list="product-categories"
                maxLength="40"
                required
              />
              <datalist id="product-categories">
                {["electronics", "clothing", "home", "accessories", "footwear", "fitness"].map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </label>
            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                maxLength="2000"
                rows="3"
              />
            </label>
            <label>
              Product image URL
              <input
                name="image"
                type="url"
                value={form.image}
                onChange={updateField}
                placeholder="https://example.com/product.jpg"
                required
              />
            </label>
            <div className="admin-form-row">
              <label>
                Price (NPR)
                <input
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={updateField}
                  required
                />
              </label>
              <label>
                Stock
                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={updateField}
                  required
                />
              </label>
            </div>
            <label>
              Rating (0–5)
              <input
                name="rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={updateField}
                required
              />
            </label>
            <div className="admin-form-actions">
              <button type="submit" className="btn primary" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
              </button>
              {editingId && (
                <button type="button" className="btn secondary" onClick={startCreate}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </aside>
      </section>
    </main>
  );
}
