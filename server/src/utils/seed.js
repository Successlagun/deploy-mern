// Seed script. Adds or updates the sample products in the database.
// Usage: node src/utils/seed.js

import dotenv from "dotenv";
dotenv.config();

import { closeDB, connectDB, getCollection, toObjectId } from "../config/db.js";
import { Product } from "../models/Product.js";

const sampleProducts = [
  {
    name: "Wireless Headphones",
    description: "Over-ear noise-cancelling headphones with 30-hour battery life.",
    price: 19999,
    image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&w=600&q=80",
    category: "electronics",
    stock: 50,
    rating: 4.5,
  },
  {
    name: "Cotton T-Shirt",
    description: "Soft 100% cotton crew-neck tee. Available in classic black.",
    price: 1599,
    image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&w=600&q=80",
    category: "clothing",
    stock: 200,
    rating: 4.2,
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Insulated 750ml bottle. Keeps drinks cold for 24 hours.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500",
    category: "home",
    stock: 150,
    rating: 4.7,
  },
  {
    name: "Mechanical Keyboard",
    description: "75% layout with hot-swappable switches and RGB backlight.",
    price: 12999,
    image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&w=600&q=80",
    category: "electronics",
    stock: 30,
    rating: 4.8,
  },
  {
    name: "Leather Wallet",
    description: "Bifold wallet in full-grain leather with RFID protection.",
    price: 3999,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500",
    category: "accessories",
    stock: 80,
    rating: 4.3,
  },
  {
    name: "Running Shoes",
    description: "Lightweight breathable runners with responsive foam midsole.",
    price: 8999,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    category: "footwear",
    stock: 60,
    rating: 4.4,
  },
  {
    name: "Ceramic Coffee Mug",
    description: "Hand-thrown ceramic mug, 350ml, microwave and dishwasher safe.",
    price: 799,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&w=600&q=80",
    category: "home",
    stock: 120,
    rating: 4.6,
  },
  {
    name: "Smart Fitness Watch",
    description: "Heart rate, GPS, sleep tracking, 7-day battery life.",
    price: 24999,
    image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&w=600&q=80",
    category: "electronics",
    stock: 40,
    rating: 4.5,
  },
  {
    name: "Backpack",
    description: "Water-resistant 25L backpack with padded laptop compartment.",
    price: 4999,
    image: "https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&w=600&q=80",
    category: "accessories",
    stock: 90,
    rating: 4.4,
  },
  {
    name: "Yoga Mat",
    description: "Eco-friendly 6mm thick non-slip yoga mat with carry strap.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&w=600&q=80",
    category: "fitness",
    stock: 100,
    rating: 4.6,
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "Compact wireless speaker with clear sound and all-day battery life.",
    price: 6999,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&w=600&q=80",
    category: "electronics",
    stock: 45,
    rating: 4.6,
  },
  {
    name: "Mirrorless Camera",
    description: "Lightweight digital camera for sharp everyday photos and video.",
    price: 89999,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&w=600&q=80",
    category: "electronics",
    stock: 18,
    rating: 4.7,
  },
  {
    name: "Adjustable Desk Lamp",
    description: "Metal task lamp with an adjustable arm for a focused workspace.",
    price: 2499,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&w=600&q=80",
    category: "home",
    stock: 35,
    rating: 4.5,
  },
  {
    name: "Leather Tote Bag",
    description: "Everyday tote with a roomy interior and durable leather finish.",
    price: 5999,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&w=600&q=80",
    category: "accessories",
    stock: 24,
    rating: 4.6,
  },
  {
    name: "Classic Sunglasses",
    description: "Lightweight everyday sunglasses with UV-protective lenses.",
    price: 2999,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&w=600&q=80",
    category: "accessories",
    stock: 60,
    rating: 4.4,
  },
  {
    name: "Lounge Chair",
    description: "Modern accent chair with a supportive seat for living spaces.",
    price: 22999,
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&w=600&q=80",
    category: "home",
    stock: 12,
    rating: 4.7,
  },
  {
    name: "Dumbbell Pair",
    description: "Durable coated dumbbells for strength training at home.",
    price: 3499,
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&w=600&q=80",
    category: "fitness",
    stock: 32,
    rating: 4.5,
  },
  {
    name: "Everyday Hoodie",
    description: "Soft cotton-blend pullover hoodie with a relaxed fit.",
    price: 3999,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&w=600&q=80",
    category: "clothing",
    stock: 50,
    rating: 4.4,
  },
];

async function seed() {
  await connectDB();
  try {
    let added = 0;
    for (const product of sampleProducts) {
      const result = await Product.upsertByName(product);
      added += result.upsertedCount;
    }
    console.log(`✅ Synced ${sampleProducts.length} sample products (${added} added).`);

    const orders = getCollection("orders");
    const legacyOrders = await orders.find({ currency: { $exists: false } }).toArray();
    for (const order of legacyOrders) {
      const items = [];
      for (const item of order.items) {
        const productId = toObjectId(String(item.productId));
        const product = productId
          ? await getCollection("products").findOne({ _id: productId })
          : null;
        if (!product) {
          throw new Error(`Cannot update order ${order._id}: a product is missing.`);
        }
        items.push({ ...item, price: product.price });
      }

      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      await orders.updateOne(
        { _id: order._id },
        {
          $set: {
            items,
            total: Math.round(total * 100) / 100,
            currency: "NPR",
            updatedAt: new Date(),
          },
        }
      );
    }
    if (legacyOrders.length > 0) {
      console.log(`✅ Updated ${legacyOrders.length} existing orders to NPR.`);
    }
  } finally {
    await closeDB();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
