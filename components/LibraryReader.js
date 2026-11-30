import Link from "next/link";
import { extractToc } from "@/lib/utils";
import Markdown from "@/components/Markdown";
import Toc from "@/components/Toc";
import PathTree from "@/components/PathTree";
import MobileLibraryDrawer from "@/components/MobileLibraryDrawer";

export default function LibraryReader({ paths, resource, siblings = [], admin = false }) {
  const index = siblings.findIndex((sibling) => sibling.slug === resource?.slug);
  const previous = index > 0 ? siblings[index - 1] : null;
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;
  const toc = resource ? extractToc(resource.content) : [];
  const activePath = resource
    ? paths.find((item) => String(item._id) === String(resource.pathId))
    : null;

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 pt-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 lg:pt-10 xl:grid-cols-[15.5rem_minmax(0,1fr)_14rem]">
      <aside className="hidden min-w-0 lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2">
          <PathTree paths={paths} activeResource={resource} idPrefix="desktop" />
        </div>
      </aside>

      <main className="min-w-0">
        <MobileLibraryDrawer
          paths={paths}
          activeResource={resource}
          activePath={activePath}
          toc={toc}
        />

        {resource ? (
          <>
            {!resource.published && (
              <p className="mb-4 rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">
                Draft. Only admins can see this.
              </p>
            )}
            <h1 className="font-display text-[clamp(1.75rem,1.25rem+2vw,2.5rem)] font-bold leading-tight tracking-tight text-white">
              {resource.title}
            </h1>
            {resource.summary && (
              <p className="mt-2.5 max-w-2xl text-base text-muted sm:text-lg">{resource.summary}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              {admin && (
                <Link href={`/admin/edit/${resource._id}`} className="text-amber hover:underline">
                  Edit this doc
                </Link>
              )}
              {resource.readmeUrl && (
                <a
                  href={resource.readmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted hover:text-accent"
                >
                  Raw README ↗
                </a>
              )}
            </div>

            <div className="mt-7 sm:mt-8">
              <Markdown>{resource.content}</Markdown>
            </div>

            {(previous || next) && (
              <nav
                className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
                aria-label="Previous and next"
              >
                {previous ? (
                  <Link
                    href={`/r/${previous.slug}`}
                    className="rounded-lg border border-line bg-panel/40 p-4 transition-colors hover:border-accent"
                  >
                    <span className="block text-xs text-muted">Previous</span>
                    <span className="mt-0.5 block font-display font-semibold text-white">
                      {previous.title}
                    </span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {next ? (
                  <Link
                    href={`/r/${next.slug}`}
                    className="rounded-lg border border-line bg-panel/40 p-4 transition-colors hover:border-accent sm:text-right"
                  >
                    <span className="block text-xs text-muted">Next</span>
                    <span className="mt-0.5 block font-display font-semibold text-white">
                      {next.title}
                    </span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="py-10">
            <h1 className="font-display text-3xl font-bold text-white">No published docs yet</h1>
            <p className="mt-3 text-muted">
              {admin
                ? "Create a document from the admin area to get started."
                : "Check back later for new club docs."}
            </p>
            {admin && (
              <Link href="/admin" className="mt-4 inline-block text-sm text-accent hover:underline">
                Open admin
              </Link>
            )}
          </div>
        )}
      </main>

      <aside className="hidden min-w-0 xl:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto">
          <Toc items={toc} />
        </div>
      </aside>
    </div>
  );
}
