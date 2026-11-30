import Link from "next/link";
import { notFound } from "next/navigation";
import { getPath, getPathResources } from "@/lib/data";
import { requireMember } from "@/lib/auth";
import ResourceRow from "@/components/ResourceRow";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  await requireMember();
  const p = await getPath(params.slug);
  return { title: p?.title || "Path" };
}

export default async function PathPage({ params }) {
  await requireMember();
  const path = await getPath(params.slug);
  if (!path) notFound();
  const resources = await getPathResources(path._id);
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:pt-12">
      <Link href="/" className="text-sm text-accent hover:underline">
        ← Back to library
      </Link>
      <p className="mt-4 text-4xl" aria-hidden>
        {path.icon || "📦"}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
        {path.title}
      </h1>
      {path.description && <p className="mt-2 text-muted">{path.description}</p>}
      <ul className="mt-8 border-t border-line">
        {resources.length === 0 && (
          <li className="py-6 text-muted">Nothing published here yet.</li>
        )}
        {resources.map((r) => (
          <ResourceRow key={r._id} r={r} />
        ))}
      </ul>
    </main>
  );
}
