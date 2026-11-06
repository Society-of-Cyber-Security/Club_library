"use server";
import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { isBootstrapAdmin, isValidEmail, normalizeEmail } from "@/lib/members";
import { slugify } from "@/lib/utils";

const guard = () => requireAdmin();
const refresh = () => revalidatePath("/", "layout");

export async function saveResource(formData) {
  await guard();
  const db = await getDb();
  const id = formData.get("id");
  const title = String(formData.get("title") || "").trim();
  const doc = {
    title,
    slug: slugify(String(formData.get("slug") || "") || title),
    pathId: String(formData.get("pathId") || ""),
    summary: String(formData.get("summary") || "").trim(),
    content: String(formData.get("content") || ""),
    tags: String(formData.get("tags") || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    order: Number(formData.get("order") || 0),
    published: formData.get("published") === "on",
    updatedAt: new Date(),
  };
  if (!doc.title || !doc.slug) throw new Error("Title is required");

  const col = db.collection("resources");
  if (id) await col.updateOne({ _id: new ObjectId(id) }, { $set: doc });
  else await col.insertOne({ ...doc, createdAt: new Date() });
  refresh();
  redirect("/admin");
}

export async function deleteResource(formData) {
  await guard();
  await (await getDb()).collection("resources").deleteOne({ _id: new ObjectId(formData.get("id")) });
  refresh();
  redirect("/admin");
}

export async function savePath(formData) {
  await guard();
  const title = String(formData.get("title") || "").trim();
  if (!title) return;
  await (await getDb()).collection("paths").insertOne({
    title,
    slug: slugify(title),
    description: String(formData.get("description") || "").trim(),
    icon: String(formData.get("icon") || "").trim(),
    order: Number(formData.get("order") || 0),
  });
  refresh();
  redirect("/admin/paths");
}

export async function deletePath(formData) {
  await guard();
  const db = await getDb();
  const id = String(formData.get("id"));
  const used = await db.collection("resources").countDocuments({ pathId: id });
  if (used > 0) throw new Error("Move or delete the docs in this path first.");
  await db.collection("paths").deleteOne({ _id: new ObjectId(id) });
  refresh();
  redirect("/admin/paths");
}

export async function addAllowlistEntry(_previousState, formData) {
  await guard();
  const email = normalizeEmail(formData.get("email"));
  const role = String(formData.get("role") || "member");
  if (!isValidEmail(email)) return { error: "Enter a valid email address." };
  if (role !== "member" && role !== "admin") return { error: "Choose a valid role." };

  const db = await getDb();
  const result = await db.collection("member_allowlist").updateOne(
    { email },
    { $setOnInsert: { email, role, createdAt: new Date() } },
    { upsert: true },
  );
  if (!result.upsertedCount) return { error: "That email is already on the allowlist." };
  revalidatePath("/admin/members");
  return { success: `${email} added as ${role}.` };
}

export async function updateAllowlistRole(_previousState, formData) {
  await guard();
  const email = normalizeEmail(formData.get("email"));
  const role = String(formData.get("role") || "");
  if (!isValidEmail(email)) return { error: "Invalid email address." };
  if (role !== "member" && role !== "admin") return { error: "Choose a valid role." };
  if (isBootstrapAdmin(email) && role !== "admin") {
    return { error: "The configured bootstrap administrator must remain an admin." };
  }

  const db = await getDb();
  const collection = db.collection("member_allowlist");
  if (role !== "admin") {
    const entry = await collection.findOne({ email, role: "admin" });
    if (entry && await collection.countDocuments({ role: "admin" }) <= 1) {
      return { error: "The last administrator cannot be demoted." };
    }
  }
  const result = await collection.updateOne({ email }, { $set: { role } });
  if (!result.matchedCount) return { error: "That email is no longer on the allowlist." };
  revalidatePath("/admin/members");
  return { success: `${email} is now a ${role}.` };
}

export async function removeAllowlistEntry(_previousState, formData) {
  await guard();
  const email = normalizeEmail(formData.get("email"));
  if (!isValidEmail(email)) return { error: "Invalid email address." };
  if (isBootstrapAdmin(email)) {
    return { error: "The configured bootstrap administrator cannot be removed." };
  }

  const db = await getDb();
  const collection = db.collection("member_allowlist");
  const entry = await collection.findOne({ email });
  if (!entry) return { error: "That email is no longer on the allowlist." };
  if (entry.role === "admin" && await collection.countDocuments({ role: "admin" }) <= 1) {
    return { error: "The last administrator cannot be removed." };
  }
  await collection.deleteOne({ email });
  revalidatePath("/admin/members");
  return { success: `${email} removed from the allowlist.` };
}
