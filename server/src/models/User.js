import bcrypt from "bcryptjs";
import { getCollection, toObjectId } from "../config/db.js";

export const User = {
  async create({ name, email, password, isAdmin = false }) {
    const hashed = await bcrypt.hash(password, 10);
    const now = new Date();
    const doc = {
      name,
      email: email.toLowerCase(),
      password: hashed,
      isAdmin,
      createdAt: now,
      updatedAt: now,
    };

    const result = await getCollection("users").insertOne(doc);
    return { ...doc, _id: result.insertedId };
  },

  async findByEmail(email) {
    const lower = email.toLowerCase();
    return getCollection("users").findOne({ email: lower });
  },

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return getCollection("users").findOne({ _id });
  },

  async comparePassword(user, plain) {
    return bcrypt.compare(plain, user.password);
  },
};
