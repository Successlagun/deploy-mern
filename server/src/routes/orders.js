import express from "express";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { authRequired } from "../middleware/auth.js";
import { randomUUID } from "crypto";

const router = express.Router();

async function restoreReservations(reservations) {
  const failures = [];
  for (const reservation of [...reservations].reverse()) {
    try {
      await Product.releaseStock(reservation.productId, reservation.quantity);
    } catch (error) {
      console.error(`Failed to restore stock for ${reservation.productId}:`, error);
      failures.push(reservation.productId);
    }
  }
  reservations.length = 0;
  return failures;
}

// GET /api/orders (current user's orders)
router.get("/", authRequired, async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders/checkout (mock payment)
// Body: { items: [{productId, quantity}], shippingAddress, card: { number, expiry, cvc } }
router.post("/checkout", authRequired, async (req, res) => {
  try {
    const { items, shippingAddress, card } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }
    if (items.length > 100) {
      return res.status(400).json({ error: "Cart contains too many items" });
    }
    if (!card || typeof card.number !== "string" || !card.number) {
      return res.status(400).json({ error: "Card details required" });
    }

    // Mock payment simulation: cards ending in "0000" fail, anything else succeeds.
    // This mimics a real Stripe test-mode flow without needing actual Stripe.
    const cardClean = card.number.replace(/\s/g, "");
    if (cardClean.endsWith("0000")) {
      return res.status(402).json({ error: "Payment declined. Use a different card." });
    }
    if (cardClean.length < 12) {
      return res.status(400).json({ error: "Invalid card number" });
    }

    const quantities = new Map();
    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({ error: "Cart contains an invalid product or quantity" });
      }
      const quantity = (quantities.get(item.productId) || 0) + item.quantity;
      if (!Number.isSafeInteger(quantity)) {
        return res.status(400).json({ error: "Cart quantity is too large" });
      }
      quantities.set(item.productId, quantity);
    }

    const orderItems = [];
    let total = 0;
    const reservations = [];
    try {
      for (const [productId, quantity] of quantities) {
        const reserved = await Product.reserveStock(productId, quantity);
        if (!reserved) {
          const product = await Product.findById(productId);
          const rollbackFailures = await restoreReservations(reservations);
          if (rollbackFailures.length > 0) {
            return res.status(500).json({
              error: "Inventory could not be fully restored. Please contact the store administrator.",
            });
          }
          return res.status(409).json({
            error: product
              ? `Not enough stock for ${product.name}.`
              : "A product in your cart is no longer available.",
          });
        }
        reservations.push({ productId, quantity });

        const product = await Product.findById(productId);
        if (!product) {
          throw new Error(`Product ${productId} disappeared after stock was reserved`);
        }
        const lineTotal = product.price * quantity;
        total += lineTotal;
        orderItems.push({
          productId: product._id.toString(),
          name: product.name,
          price: product.price,
          quantity,
        });
      }

      const order = await Order.create({
        userId: req.user.id,
        items: orderItems,
        total: Math.round(total * 100) / 100,
        currency: "NPR",
        status: "paid",
        shippingAddress,
        paymentRef: `mock_${randomUUID()}`,
      });

      reservations.length = 0;
      return res.status(201).json(order);
    } catch (err) {
      const rollbackFailures = await restoreReservations(reservations);
      if (rollbackFailures.length > 0) {
        return res.status(500).json({
          error: "Order failed and inventory could not be fully restored. Please contact the store administrator.",
        });
      }
      throw err;
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id
router.get("/:id", authRequired, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.userId.toString() !== req.user.id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ error: "Forbidden" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
