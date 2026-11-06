"use client";
import { useRef, useState } from "react";
import Markdown from "./Markdown";

const field = "w-full rounded-lg border border-line bg-panel px-3 py-2";

export default function Editor({ resource, paths, save, remove }) {
  const r = resource || {};
  const [content, setContent] = useState(r.content || "");
  const [status, setStatus] = useState("");
  const [tab, setTab] = useState("write");
  const ta = useRef(null);

  async function upload(file) {
    setStatus("Uploading image…");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) return setStatus(`Upload failed: ${(await res.json().catch(() => ({}))).error || res.status}`);
    const { url } = await res.json();
    const el = ta.current;
    const at = el.selectionStart ?? content.length;
    const md = `![${file.name.replace(/\.[^.]+$/, "")}](${url})`;
    setContent(content.slice(0, at) + md + content.slice(at));
    setStatus("Image added.");
  }

  const onPaste = (e) => {
    const f = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
    if (f) { e.preventDefault(); upload(f); }
  };
  const onDrop = (e) => {
    const f = [...e.dataTransfer.files].find((x) => x.type.startsWith("image/"));
    if (f) { e.preventDefault(); upload(f); }
  };

  return (
    <div>
      <form action={save} className="grid gap-4">
        {r._id && <input type="hidden" name="id" value={r._id} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm text-muted">Title<input name="title" required defaultValue={r.title} className={field} /></label>
          <label className="grid gap-1 text-sm text-muted">Slug (optional)<input name="slug" defaultValue={r.slug} placeholder="auto from title" className={field} /></label>
          <label className="grid gap-1 text-sm text-muted">Path
            <select name="pathId" defaultValue={r.pathId || ""} required className={field}>
              <option value="" disabled>Choose a path</option>
              {paths.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted">Order in path<input name="order" type="number" defaultValue={r.order ?? 0} className={field} /></label>
        </div>
        <label className="grid gap-1 text-sm text-muted">Summary<input name="summary" defaultValue={r.summary} className={field} /></label>
        <label className="grid gap-1 text-sm text-muted">Tags (comma separated)<input name="tags" defaultValue={(r.tags || []).join(", ")} className={field} /></label>

        <div>
          <div className="mb-2 flex items-center gap-2 lg:hidden" role="tablist">
            {["write", "preview"].map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`rounded px-3 py-1 text-sm ${tab === t ? "bg-panel text-white" : "text-muted"}`}>{t === "write" ? "Write" : "Preview"}</button>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className={tab === "write" ? "" : "hidden lg:block"}>
              <textarea ref={ta} name="content" value={content} onChange={(e) => setContent(e.target.value)} onPaste={onPaste} onDrop={onDrop} onDragOver={(e) => e.preventDefault()}
                spellCheck="false" placeholder="Write markdown. Paste or drop an image to upload it."
                className={`${field} h-[70vh] resize-y font-mono text-sm leading-relaxed`} />
              <p className="mt-1 text-xs text-muted" aria-live="polite">{status || "Paste or drop images straight into the editor."}</p>
            </div>
            <div className={`h-[70vh] overflow-auto rounded-lg border border-line p-5 ${tab === "preview" ? "" : "hidden lg:block"}`}>
              <Markdown>{content}</Markdown>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={r.published ?? false} className="size-4 accent-[#8fa2ff]" /> Published</label>
          <button className="rounded-lg bg-accent px-4 py-2 font-semibold text-ink hover:brightness-110">Save doc</button>
        </div>
      </form>
      {r._id && (
        <form action={remove} className="mt-6">
          <input type="hidden" name="id" value={r._id} />
          <button className="text-sm text-red-400 hover:underline">Delete this doc</button>
        </form>
      )}
    </div>
  );
}
