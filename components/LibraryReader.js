import Link from "next/link";
import { extractToc } from "@/lib/utils";
import Markdown from "@/components/Markdown";
import Toc from "@/components/Toc";

function PathNavigation({ paths, activeResource }) {
  return (
    <aside className="hidden min-w-0 lg:block">
      <nav aria-label="Library paths" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 text-sm">
        <p className="mb-3 font-display font-semibold text-white">Library</p>
        <ul className="space-y-2">
          {paths.map((path) => {
            const activePath = String(path._id) === String(activeResource?.pathId)
              || path.resources.some((resource) => resource.slug === activeResource?.slug);
            return (
              <li key={path._id}>
                <details open={activePath} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-2 py-1.5 font-medium text-text hover:bg-panel [&::-webkit-details-marker]:hidden">
                    <span aria-hidden>{path.icon || "📦"}</span>
                    <span className="min-w-0 flex-1 truncate">{path.title}</span>
                    <span aria-hidden className="text-xs text-muted transition-transform group-open:rotate-90">›</span>
                  </summary>
                  <div className="ml-3 border-l border-line pl-3">
                    <Link href={`/paths/${path.slug}`} className="mt-1 block py-1 text-xs text-muted hover:text-accent">
                      Path overview
                    </Link>
                    {path.resources.length > 0 ? (
                      <ul className="space-y-0.5">
                        {path.resources.map((resource) => {
                          const active = resource.slug === activeResource?.slug;
                          return (
                            <li key={resource._id}>
                              <Link
                                href={`/r/${resource.slug}`}
                                aria-current={active ? "page" : undefined}
                                className={`-ml-px block border-l py-1 pl-2.5 ${active ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"}`}
                              >
                                {resource.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : <p className="py-1 text-xs text-muted">No published docs</p>}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
        {paths.length === 0 && <p className="mt-2 text-muted">No paths yet.</p>}
      </nav>
    </aside>
  );
}

export default function LibraryReader({ paths, resource, siblings = [], admin = false }) {
  const index = siblings.findIndex((sibling) => sibling.slug === resource?.slug);
  const previous = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  const toc = resource ? extractToc(resource.content) : [];

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
      <PathNavigation paths={paths} activeResource={resource} />

      <main className="min-w-0">
        {resource ? (
          <>
            {!resource.published && <p className="mb-4 rounded border border-amber/40 px-3 py-2 text-sm text-amber">Draft. Only admins can see this.</p>}
            <h1 className="font-display text-4xl font-bold tracking-tight text-white">{resource.title}</h1>
            {resource.summary && <p className="mt-2 max-w-2xl text-lg text-muted">{resource.summary}</p>}
            {admin && <Link href={`/admin/edit/${resource._id}`} className="mt-3 inline-block text-sm text-amber hover:underline">Edit this doc</Link>}
            <div className="mt-8"><Markdown>{resource.content}</Markdown></div>

            <nav className="mt-16 grid gap-3 border-t border-line pt-6 sm:grid-cols-2" aria-label="Previous and next">
              {previous ? <Link href={`/r/${previous.slug}`} className="rounded-lg border border-line p-4 hover:border-accent"><span className="block text-xs text-muted">Previous</span><span className="font-display font-semibold text-white">{previous.title}</span></Link> : <span />}
              {next ? <Link href={`/r/${next.slug}`} className="rounded-lg border border-line p-4 text-right hover:border-accent"><span className="block text-xs text-muted">Next</span><span className="font-display font-semibold text-white">{next.title}</span></Link> : <span />}
            </nav>
          </>
        ) : (
          <div className="py-10">
            <h1 className="font-display text-3xl font-bold text-white">No published docs yet</h1>
            <p className="mt-3 text-muted">{admin ? "Create a document from the admin area to get started." : "Check back later for new club docs."}</p>
            {admin && <Link href="/admin" className="mt-4 inline-block text-sm text-accent hover:underline">Open admin</Link>}
          </div>
        )}
      </main>

      <aside className="hidden min-w-0 xl:block"><div className="sticky top-20"><Toc items={toc} /></div></aside>
    </div>
  );
}
