"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import SubmitButton from "@/components/SubmitButton";

const MarkdownPreview = dynamic(() => import("./MarkdownPreview"), {
  ssr: false,
  loading: () => <p className="text-sm text-muted">Loading preview…</p>,
});

const field = "w-full rounded-lg border border-line bg-panel px-3 py-2 text-white focus:border-accent";

function isReadmeFile(file) {
  return (
    file.type === "text/markdown" ||
    file.type === "text/plain" ||
    /\.(md|markdown|mdx|txt)$/i.test(file.name || "")
  );
}

export default function Editor({ resource, paths, save, remove }) {
  const r = resource || {};
  const [content, setContent] = useState(r.content || "");
  const [readmeUrl, setReadmeUrl] = useState(r.readmeUrl || "");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState("write");
  const ta = useRef(null);
  const imgInput = useRef(null);
  const readmeInput = useRef(null);

  async function uploadFile(file) {
    if (!file) return;
    setUploading(true);
    const readme = isReadmeFile(file);
    setStatus(readme ? `Uploading README (${file.name})…` : `Uploading image (${file.name})…`);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(`Upload failed: ${data.error || res.status}`);
        return;
      }

      if (data.kind === "readme") {
        setReadmeUrl(data.url);
        if (typeof data.content === "string") {
          setContent(data.content);
        }
        setStatus(`README stored in Vercel Blob (${file.name}).`);
        return;
      }

      const el = ta.current;
      const at = el?.selectionStart ?? content.length;
      const md = `![${file.name.replace(/\.[^.]+$/, "")}](${data.url})`;
      setContent((prev) => prev.slice(0, at) + md + prev.slice(at));
      setStatus("Image uploaded to Vercel Blob and inserted.");
    } finally {
      setUploading(false);
    }
  }

  const onPaste = (e) => {
    const f = [...e.clipboardData.files].find(
      (x) => x.type.startsWith("image/") || isReadmeFile(x),
    );
    if (f) {
      e.preventDefault();
      uploadFile(f);
    }
  };

  const onDrop = (e) => {
    const f = [...e.dataTransfer.files].find(
      (x) => x.type.startsWith("image/") || isReadmeFile(x),
    );
    if (f) {
      e.preventDefault();
      uploadFile(f);
    }
  };

  return (
    <div className="pb-16">
      <form action={save} className="grid gap-4">
        {r._id && <input type="hidden" name="id" value={r._id} />}
        <input type="hidden" name="readmeUrl" value={readmeUrl} />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm text-muted">
            Title
            <input name="title" required defaultValue={r.title} className={field} />
          </label>
          <label className="grid gap-1 text-sm text-muted">
            Slug (optional)
            <input
              name="slug"
              defaultValue={r.slug}
              placeholder="auto from title"
              className={field}
            />
          </label>
          <label className="grid gap-1 text-sm text-muted">
            Path
            <select name="pathId" defaultValue={r.pathId || ""} required className={field}>
              <option value="" disabled>
                Choose a path
              </option>
              {paths.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted">
            Order in path
            <input name="order" type="number" defaultValue={r.order ?? 0} className={field} />
          </label>
        </div>

        <label className="grid gap-1 text-sm text-muted">
          Summary
          <input name="summary" defaultValue={r.summary} className={field} />
        </label>
        <label className="grid gap-1 text-sm text-muted">
          Tags (comma separated)
          <input name="tags" defaultValue={(r.tags || []).join(", ")} className={field} />
        </label>

        <div>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 lg:hidden" role="tablist">
              {["write", "preview"].map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                    tab === t ? "bg-panel text-white ring-1 ring-line" : "text-muted"
                  }`}
                >
                  {t === "write" ? "Write" : "Preview"}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={imgInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) uploadFile(file);
                }}
              />
              <input
                ref={readmeInput}
                type="file"
                accept=".md,.markdown,.mdx,.txt,text/markdown,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) uploadFile(file);
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => imgInput.current?.click()}
                className="rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-medium text-white hover:border-accent disabled:opacity-50"
              >
                + Upload image
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => readmeInput.current?.click()}
                className="rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-medium text-white hover:border-accent disabled:opacity-50"
              >
                + Upload README (.md)
              </button>
              {readmeUrl && (
                <a
                  href={readmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent hover:underline"
                >
                  Blob README ↗
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className={tab === "write" ? "" : "hidden lg:block"}>
              <textarea
                ref={ta}
                name="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onPaste={onPaste}
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                spellCheck="false"
                placeholder="Write markdown. Paste, drop, or upload images & README.md files to Vercel Blob."
                className={`${field} h-[55dvh] resize-y font-mono text-sm leading-relaxed lg:h-[70dvh]`}
              />
              <p className="mt-1.5 text-xs text-muted" aria-live="polite">
                {status || "Paste, drop, or upload images and README.md files to store in Vercel Blob."}
              </p>
            </div>
            <div
              className={`h-[55dvh] overflow-auto rounded-lg border border-line bg-ink/40 p-4 sm:p-5 lg:h-[70dvh] ${
                tab === "preview" ? "" : "hidden lg:block"
              }`}
            >
              <MarkdownPreview>{content}</MarkdownPreview>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="published"
              defaultChecked={r.published ?? false}
              className="size-4 accent-[#4285F4]"
            />
            Published
          </label>
          <SubmitButton
            pendingText="Saving doc…"
            className="rounded-lg bg-accent px-4 py-2 font-semibold text-ink hover:brightness-110"
          >
            Save doc
          </SubmitButton>
        </div>
      </form>

      {r._id && (
        <form
          action={remove}
          className="mt-6"
          onSubmit={(e) => {
            if (!window.confirm("Delete this doc permanently?")) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={r._id} />
          <SubmitButton pendingText="Deleting…" className="text-sm text-red-400 hover:underline">
            Delete this doc
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
