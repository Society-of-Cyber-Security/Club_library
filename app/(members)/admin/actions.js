"use server";
import { ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { hasBlobToken, uploadToBlob } from "@/lib/blob";
import {
  getSuperAdminEmail,
  isSuperAdminEmail,
  isValidEmail,
  normalizeEmail,
} from "@/lib/members";
import { slugify } from "@/lib/utils";

const guard = () => requireAdmin();
const refreshLibrary = () => {
  revalidateTag("library");
  revalidatePath("/", "layout");
};

export async function saveResource(formData) {
  await guard();
  const db = await getDb();
  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "");
  const slug = slugify(String(formData.get("slug") || "") || title);
  let readmeUrl = String(formData.get("readmeUrl") || "").trim();

  if (!title || !slug) throw new Error("Title is required");

  if (hasBlobToken() && content.trim()) {
    try {
      const blob = await uploadToBlob(
        `resources/readmes/${slug}.md`,
        content,
        "text/markdown; charset=utf-8",
      );
      readmeUrl = blob.url;
    } catch {
      // Keep existing readmeUrl if blob upload fails transiently; content is still saved in MongoDB.
    }
  }

  const doc = {
    title,
    slug,
    pathId: String(formData.get("pathId") || ""),
    summary: String(formData.get("summary") || "").trim(),
    content,
    ...(readmeUrl ? { readmeUrl } : {}),
    tags: String(formData.get("tags") || "")
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    order: Number(formData.get("order") || 0),
    published: formData.get("published") === "on",
    updatedAt: new Date(),
  };

  const col = db.collection("resources");
  if (id) await col.updateOne({ _id: new ObjectId(id) }, { $set: doc });
  else await col.insertOne({ ...doc, createdAt: new Date() });
  refreshLibrary();
  redirect("/admin");
}

export async function deleteResource(formData) {
  await guard();
  await (await getDb()).collection("resources").deleteOne({ _id: new ObjectId(String(formData.get("id"))) });
  refreshLibrary();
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
  refreshLibrary();
  redirect("/admin/paths");
}

export async function deletePath(formData) {
  await guard();
  const db = await getDb();
  const id = String(formData.get("id"));
  const used = await db.collection("resources").countDocuments({ pathId: id });
  if (used > 0) {
    redirect("/admin/paths?error=PathNotEmpty");
  }
  await db.collection("paths").deleteOne({ _id: new ObjectId(id) });
  refreshLibrary();
  redirect("/admin/paths");
}

export async function addAllowlistEntry(_previousState, formData) {
  const actor = await guard();
  const email = normalizeEmail(formData.get("email"));
  const requestedRole = String(formData.get("role") || "member");
  if (!isValidEmail(email)) return { error: "Enter a valid email address." };
  if (requestedRole !== "member" && requestedRole !== "admin") {
    return { error: "Choose a valid role." };
  }

  if (!actor.isSuperAdmin && requestedRole !== "member") {
    return {
      error: `Only the super admin (${getSuperAdminEmail()}) can grant admin roles.`,
    };
  }

  const role = actor.isSuperAdmin ? requestedRole : "member";
  const db = await getDb();
  const result = await db.collection("member_allowlist").updateOne(
    { email },
    { $setOnInsert: { email, role, createdAt: new Date() } },
    { upsert: true },
  );
  if (!result.upsertedCount) return { error: "That email is already on the allowlist." };
  revalidateTag("allowlist");
  revalidatePath("/admin/members");
  return { success: `${email} added as ${role}.` };
}

export async function updateAllowlistRole(_previousState, formData) {
  const actor = await guard();
  if (!actor.isSuperAdmin) {
    return {
      error: `Only the super admin (${getSuperAdminEmail()}) can change member roles.`,
    };
  }

  const email = normalizeEmail(formData.get("email"));
  const role = String(formData.get("role") || "");
  if (!isValidEmail(email)) return { error: "Invalid email address." };
  if (role !== "member" && role !== "admin") return { error: "Choose a valid role." };
  if (isSuperAdminEmail(email)) {
    return { error: "The super admin role cannot be modified." };
  }

  const db = await getDb();
  const collection = db.collection("member_allowlist");
  const result = await collection.updateOne({ email }, { $set: { role } });
  if (!result.matchedCount) return { error: "That email is no longer on the allowlist." };
  revalidateTag("allowlist");
  revalidatePath("/admin/members");
  return { success: `${email} is now a ${role}.` };
}

export async function removeAllowlistEntry(_previousState, formData) {
  const actor = await guard();
  const email = normalizeEmail(formData.get("email"));
  if (!isValidEmail(email)) return { error: "Invalid email address." };
  if (isSuperAdminEmail(email)) {
    return { error: "The super admin account cannot be removed." };
  }

  const db = await getDb();
  const collection = db.collection("member_allowlist");
  const entry = await collection.findOne({ email });
  if (!entry) return { error: "That email is no longer on the allowlist." };

  if ((entry.role === "admin" || entry.role === "super_admin") && !actor.isSuperAdmin) {
    return {
      error: `Only the super admin (${getSuperAdminEmail()}) can remove an administrator.`,
    };
  }

  await collection.deleteOne({ email });
  revalidateTag("allowlist");
  revalidatePath("/admin/members");
  return { success: `${email} removed from the allowlist.` };
}
