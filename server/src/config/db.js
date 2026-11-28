import { MongoClient, ObjectId } from "mongodb";

let mongoClient;
let mongoDatabase;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is required. Set it in server/.env before starting the API.");
  }

  mongoClient = new MongoClient(uri);
  try {
    await mongoClient.connect();
    mongoDatabase = mongoClient.db();
    await mongoDatabase.command({ ping: 1 });
    await mongoDatabase.collection("users").createIndex({ email: 1 }, { unique: true });
    console.log(`✅ Connected to MongoDB database "${mongoDatabase.databaseName}"`);
  } catch {
    await mongoClient.close();
    mongoClient = undefined;
    mongoDatabase = undefined;
    throw new Error(
      "MongoDB connection failed. Check MONGODB_URI and confirm the MongoDB server is running."
    );
  }
}

export async function closeDB() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = undefined;
    mongoDatabase = undefined;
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
