import { put } from "@vercel/blob";

export function hasBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN || "";
  return Boolean(token && !token.includes("xxx") && token.startsWith("vercel_blob_"));
}

export async function uploadToBlob(pathname, body, contentType) {
  if (!hasBlobToken()) {
    throw new Error("Vercel Blob token is not configured.");
  }
  return put(pathname, body, {
    access: "public",
    contentType,
    addRandomSuffix: true,
  });
}
