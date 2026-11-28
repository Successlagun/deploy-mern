import { getCollection, toObjectId } from "../config/db.js";

export const Product = {
  async create(data) {
    const now = new Date();
    const product = { ...data, createdAt: now, updatedAt: now };
    const result = await getCollection("products").insertOne(product);
    return { ...product, _id: result.insertedId };
  },

  async upsertByName(data) {
    const now = new Date();
    return getCollection("products").updateOne(
      { name: data.name },
      {
        $set: { ...data, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );
  },

  async findAll(filter = {}) {
    return getCollection("products").find(filter).toArray();
  },

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return getCollection("products").findOne({ _id });
  },

  async updateById(id, data) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const result = await getCollection("products").updateOne(
      { _id },
      { $set: { ...data, updatedAt: new Date() } }
    );
    return result.matchedCount > 0 ? this.findById(id) : null;
  },

  async deleteById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const result = await getCollection("products").deleteOne({ _id });
    return result.deletedCount > 0;
  },

  async reserveStock(id, quantity) {
    const _id = toObjectId(id);
    if (!_id) return false;
    const result = await getCollection("products").updateOne(
      { _id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } }
    );
    return result.modifiedCount === 1;
  },

  async releaseStock(id, quantity) {
    const _id = toObjectId(id);
    if (!_id) throw new Error("Cannot restore inventory for an invalid product ID");
    const result = await getCollection("products").updateOne(
      { _id },
      { $inc: { stock: quantity }, $set: { updatedAt: new Date() } }
    );
    if (result.matchedCount !== 1) {
      throw new Error(`Cannot restore inventory for missing product ${id}`);
    }
  },

  async deleteAll() {
    return getCollection("products").deleteMany({});
  },
};
