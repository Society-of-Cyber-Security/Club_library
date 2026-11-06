import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getPaths, getResourceById } from "@/lib/data";
import Editor from "@/components/Editor";
import { saveResource, deleteResource } from "../../actions";

export const metadata = { title: "Edit doc" };
export const dynamic = "force-dynamic";

export default async function EditPage({ params }) {
  await requireAdmin();
  const paths = await getPaths();
  const resource = params.id === "new" ? null : await getResourceById(params.id);
  if (params.id !== "new" && !resource) notFound();
  return (
    <main className="mx-auto max-w-7xl px-4 pt-10">
      <Link href="/admin" className="text-sm text-accent hover:underline">Back to docs</Link>
      <h1 className="mb-6 mt-2 font-display text-3xl font-bold text-white">{resource ? "Edit doc" : "New doc"}</h1>
      {paths.length === 0 && <p className="mb-4 text-amber">Create a path first, in Manage paths.</p>}
      <Editor resource={resource} paths={paths} save={saveResource} remove={deleteResource} />
    </main>
  );
}
