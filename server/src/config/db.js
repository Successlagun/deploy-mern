import { MongoClient, ObjectId } from "mongodb";

let mongoClient;
let mongoDatabase;
let connectingPromise;
let indexEnsured = false;

export async function connectDB() {
  if (mongoDatabase) {
    return mongoDatabase;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is required. Set it in server/.env or Vercel Environment Variables."
    );
  }

  connectingPromise = (async () => {
    const client = new MongoClient(uri);
    try {
      await client.connect();
      const db = client.db();
      await db.command({ ping: 1 });

      if (!indexEnsured) {
        await db.collection("users").createIndex({ email: 1 }, { unique: true });
        indexEnsured = true;
      }

      mongoClient = client;
      mongoDatabase = db;
      console.log(`Connected to MongoDB database "${db.databaseName}"`);
      return db;
    } catch (err) {
      await client.close().catch(() => {});
      mongoClient = undefined;
      mongoDatabase = undefined;
      throw new Error(`MongoDB connection failed: ${err.message}`);
    } finally {
      connectingPromise = undefined;
    }
  })();

  return connectingPromise;
}

export async function closeDB() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = undefined;
    mongoDatabase = undefined;
    indexEnsured = false;
  }
}

export function getCollection(name) {
  if (!mongoDatabase) {
    throw new Error("MongoDB is not connected");
  }
  return mongoDatabase.collection(name);
}

export function toObjectId(id) {
  if (typeof id !== "string" || !/^[0-9a-f]{24}$/i.test(id)) {
    return null;
  }
  return new ObjectId(id);
}