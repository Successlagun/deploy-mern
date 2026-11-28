import express from "express";
import { authRequired, adminRequired } from "../middleware/auth.js";
import { Product } from "../models/Product.js";
import { validateProductInput } from "../utils/productValidation.js";

const router = express.Router();

router.use(authRequired, adminRequired);

// GET /api/admin/products
router.get("/products", async (_req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/products
router.post("/products", async (req, res) => {
  const { product, errors } = validateProductInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(". ") });
  }

  try {
    const created = await Product.create(product);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/products/:id
router.put("/products/:id", async (req, res) => {
  const { product, errors } = validateProductInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(". ") });
  }

  try {
    const updated = await Product.updateById(req.params.id, product);
    if (!updated) return res.status(404).json({ error: "Product not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/products/:id
router.delete("/products/:id", async (req, res) => {
  try {
    const deleted = await Product.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Product not found" });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
