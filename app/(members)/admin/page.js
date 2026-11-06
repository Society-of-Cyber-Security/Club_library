import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllResources, getPaths } from "@/lib/data";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Admin() {
  await requireAdmin();
  const [resources, paths] = await Promise.all([getAllResources(), getPaths()]);
  const pathName = Object.fromEntries(paths.map((p) => [p._id, p.title]));
  return (
    <main className="mx-auto max-w-4xl px-4 pt-12">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold text-white">Docs</h1>
        <Link href="/admin/edit/new" className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-ink">New doc</Link>
        <Link href="/admin/paths" className="text-sm text-accent hover:underline">Manage paths</Link>
        <Link href="/admin/members" className="text-sm text-accent hover:underline">Manage members</Link>
      </div>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {resources.length === 0 && <li className="py-6 text-muted">No docs yet. Create a path first, then add a doc.</li>}
        {resources.map((r) => (
          <li key={r._id}>
            <Link href={`/admin/edit/${r._id}`} className="flex items-center gap-3 py-3 hover:bg-panel/60 sm:px-3">
              <span className="font-medium text-white">{r.title}</span>
              <span className="text-sm text-muted">{pathName[r.pathId] || "No path"}</span>
              {!r.published && <span className="rounded border border-amber/40 px-1.5 text-xs text-amber">Draft</span>}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
