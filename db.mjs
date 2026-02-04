import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);
let db;

// Establish connection to MongoDB
export async function connectDB() {
  try {
    await client.connect();
    db = client.db("pitstoptalk");
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
}

// Return the active database instance
export function getDB() {
  if (!db) throw new Error("Database not initialized");
  return db;
}
