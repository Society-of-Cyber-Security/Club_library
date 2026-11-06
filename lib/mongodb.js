import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

let promise = globalThis._mongo;
if (!promise) promise = globalThis._mongo = new MongoClient(uri).connect();

export async function getDb() {
  const client = await promise;
  return client.db(process.env.MONGODB_DB || "club_library");
}
