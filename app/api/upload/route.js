import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";

const MAX = 4 * 1024 * 1024; // Vercel function body limit is ~4.5 MB

export async function POST(req) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!file || !file.type?.startsWith("image/")) return NextResponse.json({ error: "Image files only" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Image must be under 4 MB" }, { status: 413 });
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const blob = await put(`resources/${Date.now()}-${safe}`, file, { access: "public" });
  return NextResponse.json({ url: blob.url });
}
