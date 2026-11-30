import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { hasBlobToken, uploadToBlob } from "@/lib/blob";

const MAX = 4 * 1024 * 1024; // Vercel function body limit is ~4.5 MB
const IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);
const README_EXTENSIONS = /\.(md|markdown|mdx|txt)$/i;

function isReadmeFile(file) {
  const type = (file.type || "").toLowerCase();
  return (
    type === "text/markdown" ||
    type === "text/x-markdown" ||
    type === "text/plain" ||
    README_EXTENSIONS.test(file.name || "")
  );
}

function isImageFile(file) {
  const type = (file.type || "").toLowerCase();
  return IMAGE_TYPES.has(type) || type.startsWith("image/");
}

export async function POST(req) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasBlobToken()) {
    return NextResponse.json(
      { error: "Vercel Blob is not configured. Set a valid BLOB_READ_WRITE_TOKEN in your environment." },
      { status: 503 },
    );
  }

  const file = (await req.formData()).get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "File must be under 4 MB" }, { status: 413 });
  }

  const image = isImageFile(file);
  const readme = !image && isReadmeFile(file);
  if (!image && !readme) {
    return NextResponse.json(
      { error: "Only image files or Markdown/README (.md, .txt) files are supported." },
      { status: 400 },
    );
  }

  const safe = (file.name || (readme ? "README.md" : "image")).replace(/[^a-zA-Z0-9._-]/g, "-");
  const folder = readme ? "resources/readmes" : "resources/images";
  const contentType = readme ? "text/markdown; charset=utf-8" : file.type || "application/octet-stream";

  const blob = await uploadToBlob(`${folder}/${Date.now()}-${safe}`, file, contentType);
  if (readme) {
    const content = await file.text();
    return NextResponse.json({ url: blob.url, kind: "readme", name: file.name, content });
  }

  return NextResponse.json({ url: blob.url, kind: "image", name: file.name });
}
