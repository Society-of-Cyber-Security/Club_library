import { searchResources } from "@/lib/data";
import ResourceRow from "@/components/ResourceRow";
import { requireMember } from "@/lib/auth";

export const metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }) {
  await requireMember();
  const q = searchParams.q || "";
  const results = await searchResources(q);
  return (
    <main className="mx-auto max-w-3xl px-4 pt-12">
      <h1 className="font-display text-3xl font-bold text-white">{q ? `Results for “${q}”` : "Search"}</h1>
      <ul className="mt-6 border-t border-line">
        {q && results.length === 0 && <li className="py-6 text-muted">No docs match that search. Try a package name or a shorter term.</li>}
        {results.map((r) => <ResourceRow key={r._id} r={r} />)}
      </ul>
    </main>
  );
}
