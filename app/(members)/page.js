import LibraryReader from "@/components/LibraryReader";
import { getLibraryNavigation, getResource } from "@/lib/data";
import { isAdmin, requireMember } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireMember();
  const paths = await getLibraryNavigation();
  const firstResource = paths.find((path) => path.resources.length > 0)?.resources[0];
  const [resource, admin] = await Promise.all([
    firstResource ? getResource(firstResource.slug) : null,
    isAdmin(),
  ]);
  const siblings = resource
    ? paths.find((item) => String(item._id) === String(resource.pathId))?.resources || []
    : [];

  return <LibraryReader paths={paths} resource={resource} siblings={siblings} admin={admin} />;
}
