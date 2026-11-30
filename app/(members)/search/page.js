import Link from "next/link";
import { searchResources } from "@/lib/data";
import ResourceRow from "@/components/ResourceRow";
import { requireMember } from "@/lib/auth";

export const metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }) {
  await requireMember();
  const q = searchParams?.q || "";
  const results = await searchResources(q);
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:pt-12">
      <Link href="/" className="text-sm text-accent hover:underline">
        ← Back to library
      </Link>
      <h1 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
        {q ? `Results for “${q}”` : "Search"}
      </h1>
      <ul className="mt-6 border-t border-line">
        {q && results.length === 0 && (
          <li className="py-6 text-muted">
            No docs match that search. Try a package name or a shorter term.
          </li>
        )}
        {!q && (
          <li className="py-6 text-muted">
            Type a keyword in the search box above to search docs, summaries, and tags.
          </li>
        )}
        {results.map((r) => (
          <ResourceRow key={r._id} r={r} />
        ))}
      </ul>
    </main>
  );
}
