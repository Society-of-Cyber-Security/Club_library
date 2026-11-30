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
  const collection = db.collection("member_allowlist");
  if (!globalThis._allowlistIndexPromise) {
    globalThis._allowlistIndexPromise = collection
      .createIndex({ email: 1 }, { unique: true })
      .catch((err) => {
        globalThis._allowlistIndexPromise = null;
        throw err;
      });
  }
  await globalThis._allowlistIndexPromise;
  return collection;
}

export async function ensureBootstrapAdmin() {
  if (!globalThis._bootstrapAdminPromise) {
    globalThis._bootstrapAdminPromise = (async () => {
      const superEmail = getSuperAdminEmail();
      if (!superEmail || !isValidEmail(superEmail)) {
        throw new Error("SUPER_ADMIN_EMAIL must be a valid email address");
      }

      const collection = await getAllowlistCollection();

      // Ensure the socs.club super admin always exists with the super_admin role.
      await collection.updateOne(
        { email: superEmail },
        {
          $set: { role: "super_admin" },
          $setOnInsert: { email: superEmail, createdAt: new Date() },
        },
        { upsert: true },
      );

      // Ensure ADMIN_EMAIL exists as an admin (unless it is already the super admin).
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
    await ensureBootstrapAdmin();
    const doc = await (await getAllowlistCollection()).findOne(
      { email: normalizedEmail },
      { projection: { email: 1, role: 1 } },
    );
    if (!doc) return null;
    const role = isSuperAdminEmail(doc.email) ? "super_admin" : doc.role;
    return { email: doc.email, role };
  },
  ["allowlist-entry"],
  { tags: ["allowlist"], revalidate: 60 },
);

export const getAllowlistEntry = cache(async (email) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) return null;
  return fetchAllowlistEntryCached(normalizedEmail);
});

export async function listAllowlistEntries() {
  await ensureBootstrapAdmin();
  const list = await (await getAllowlistCollection())
    .find({}, { projection: { email: 1, role: 1 } })
    .sort({ email: 1 })
    .toArray();
  return list.map((entry) => ({
    email: entry.email,
    role: isSuperAdminEmail(entry.email) ? "super_admin" : entry.role,
  }));
}
