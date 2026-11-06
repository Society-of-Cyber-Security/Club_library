import { notFound } from "next/navigation";
import { getLibraryNavigation, getResource, getPathResources } from "@/lib/data";
import { isAdmin, requireMember } from "@/lib/auth";
import LibraryReader from "@/components/LibraryReader";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  await requireMember();
  const r = await getResource(params.slug);
  return { title: r?.title || "Doc", description: r?.summary };
}

export default async function ResourcePage({ params }) {
  await requireMember();
  const [r, admin, paths] = await Promise.all([
    getResource(params.slug),
    isAdmin(),
    getLibraryNavigation(),
  ]);
  if (!r || (!r.published && !admin)) notFound();

  const siblings = await getPathResources(r.pathId);

  return <LibraryReader paths={paths} resource={r} siblings={siblings} admin={admin} />;
}
