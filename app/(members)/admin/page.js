import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { getAllResources, getPaths } from "@/lib/data";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function Admin() {
  await requireAdmin();
  const [resources, paths] = await Promise.all([getAllResources(), getPaths()]);
  const pathName = Object.fromEntries(paths.map((p) => [p._id, p.title]));

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:pt-12">
      <AdminNav current="docs" />
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Docs</h1>
      <p className="mt-1 text-sm text-muted">
        Create, edit, and publish library documents. Saved markdown READMEs sync to Vercel Blob.
      </p>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {resources.length === 0 && (
          <li className="py-6 text-muted">No docs yet. Create a path first, then add a doc.</li>
        )}
        {resources.map((r) => (
          <li key={r._id} className="deferred-row">
            <Link
              href={`/admin/edit/${r._id}`}
              className="flex flex-wrap items-center justify-between gap-2 py-3.5 hover:bg-panel/60 sm:px-3"
            >
              <div className="min-w-0 flex-1">
                <span className="block truncate font-medium text-white">{r.title}</span>
                <span className="text-xs text-muted sm:text-sm">
                  {pathName[r.pathId] || "No path"}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {r.readmeUrl && (
                  <span className="rounded border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-xs text-accent">
                    Blob
                  </span>
                )}
                {!r.published && (
                  <span className="rounded border border-amber/40 bg-amber/10 px-1.5 py-0.5 text-xs text-amber">
                    Draft
                  </span>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
