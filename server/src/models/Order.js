import { getCollection, toObjectId } from "../config/db.js";

export const Order = {
  async create(data) {
    const now = new Date();
    const order = { ...data, createdAt: now, updatedAt: now };
    const result = await getCollection("orders").insertOne(order);
    return { ...order, _id: result.insertedId };
  },

  async findByUser(userId) {
    return getCollection("orders").find({ userId }).sort({ createdAt: -1 }).toArray();
  },

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return getCollection("orders").findOne({ _id });
  },
};
