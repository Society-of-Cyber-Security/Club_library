import { getDb } from "@/lib/mongodb";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let indexPromise;

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email);
}

async function getAllowlist() {
  const db = await getDb();
  const collection = db.collection("member_allowlist");
  if (!indexPromise) indexPromise = collection.createIndex({ email: 1 }, { unique: true });
  await indexPromise;
  return collection;
}

export async function ensureBootstrapAdmin() {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  if (!email) throw new Error("ADMIN_EMAIL must be configured with the initial administrator's email");
  if (!isValidEmail(email)) throw new Error("ADMIN_EMAIL must be a valid email address");

  const collection = await getAllowlist();
  await collection.updateOne(
    { email },
    { $setOnInsert: { email, role: "admin", createdAt: new Date() } },
    { upsert: true },
  );
}

export async function getAllowlistEntry(email) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) return null;
  await ensureBootstrapAdmin();
  return (await getAllowlist()).findOne({ email: normalizedEmail });
}

export async function listAllowlistEntries() {
  await ensureBootstrapAdmin();
  return (await getAllowlist()).find().sort({ email: 1 }).toArray();
}

export function isBootstrapAdmin(email) {
  const bootstrapEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  return Boolean(bootstrapEmail && normalizeEmail(email) === bootstrapEmail);
}
