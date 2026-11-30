import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

const options = {
  maxPoolSize: 10,
  minPoolSize: 1,
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
  socketTimeoutMS: 10000,
};

function getClientPromise() {
  if (!globalThis._mongo) {
    globalThis._mongo = new MongoClient(uri, options).connect().catch((err) => {
      globalThis._mongo = null;
      throw err;
    });
  }
  return globalThis._mongo;
}

export async function getDb() {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_DB || "club_library");
}
