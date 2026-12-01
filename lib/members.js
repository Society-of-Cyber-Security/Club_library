import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getDb } from "@/lib/mongodb";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const DEFAULT_SUPER_ADMIN_EMAIL = "socs.club@rishihood.edu.in";

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email);
}

export function getSuperAdminEmail() {
  return normalizeEmail(process.env.SUPER_ADMIN_EMAIL || DEFAULT_SUPER_ADMIN_EMAIL);
}

export function isSuperAdminEmail(email) {
  const superEmail = getSuperAdminEmail();
  return Boolean(superEmail && normalizeEmail(email) === superEmail);
}

export function isBootstrapAdmin(email) {
  const bootstrapEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  return isSuperAdminEmail(email) || Boolean(bootstrapEmail && normalizeEmail(email) === bootstrapEmail);
}

export function isAdminRole(role) {
  return role === "admin" || role === "super_admin";
}

async function getAllowlistCollection() {
  const db = await getDb();
  return db.collection("member_allowlist");
}

export async function ensureBootstrapAdmin() {
  if (!globalThis._bootstrapAdminPromise) {
    globalThis._bootstrapAdminPromise = (async () => {
      const superEmail = getSuperAdminEmail();
      if (!superEmail || !isValidEmail(superEmail)) {
        throw new Error("SUPER_ADMIN_EMAIL must be a valid email address");
      }

      const collection = await getAllowlistCollection();
      await collection.createIndex({ email: 1 }, { unique: true });

      await collection.updateOne(
        { email: superEmail },
        {
          $set: { role: "super_admin" },
          $setOnInsert: { email: superEmail, createdAt: new Date() },
        },
        { upsert: true },
      );

      const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
      if (adminEmail && adminEmail !== superEmail) {
        if (!isValidEmail(adminEmail)) {
          throw new Error("ADMIN_EMAIL must be a valid email address");
        }
        await collection.updateOne(
          { email: adminEmail },
          { $setOnInsert: { email: adminEmail, role: "admin", createdAt: new Date() } },
          { upsert: true },
        );
      }
    })().catch((err) => {
      globalThis._bootstrapAdminPromise = null;
      throw err;
    });
  }
  await globalThis._bootstrapAdminPromise;
}

const fetchAllowlistEntryCached = unstable_cache(
  async (normalizedEmail) => {
    const collection = await getAllowlistCollection();
    let doc = await collection.findOne(
      { email: normalizedEmail },
      { projection: { email: 1, role: 1 } },
    );

    if (!doc && isBootstrapAdmin(normalizedEmail)) {
      await ensureBootstrapAdmin();
      doc = await collection.findOne(
        { email: normalizedEmail },
        { projection: { email: 1, role: 1 } },
      );
    }

    if (!doc) return null;
    const role = isSuperAdminEmail(doc.email) ? "super_admin" : doc.role;
    return { email: doc.email, role };
  },
  ["allowlist-entry"],
  { tags: ["allowlist"], revalidate: 300 },
);

export const getAllowlistEntry = cache(async (email) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) return null;
  return fetchAllowlistEntryCached(normalizedEmail);
});

export async function listAllowlistEntries() {
  const collection = await getAllowlistCollection();
  let list = await collection
    .find({}, { projection: { email: 1, role: 1 } })
    .sort({ email: 1 })
    .toArray();

  const superEmail = getSuperAdminEmail();
  if (!list.some((item) => item.email === superEmail && item.role === "super_admin")) {
    await ensureBootstrapAdmin();
    list = await collection
      .find({}, { projection: { email: 1, role: 1 } })
      .sort({ email: 1 })
      .toArray();
  }

  return list.map((entry) => ({
    email: entry.email,
    role: isSuperAdminEmail(entry.email) ? "super_admin" : entry.role,
  }));
}
