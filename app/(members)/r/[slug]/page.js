import { notFound } from "next/navigation";
import { getLibraryNavigation, getPathResources, getResource } from "@/lib/data";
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

  const pathMatch = paths.find((item) => String(item._id) === String(r.pathId));
  const siblings = pathMatch?.resources || (await getPathResources(r.pathId));

  return <LibraryReader paths={paths} resource={r} siblings={siblings} admin={admin} />;
}
