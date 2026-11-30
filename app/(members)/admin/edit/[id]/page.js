import { notFound } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { getPaths, getResourceById } from "@/lib/data";
import Editor from "@/components/Editor";
import { saveResource, deleteResource } from "../../actions";

export const metadata = { title: "Edit doc" };
export const dynamic = "force-dynamic";

export default async function EditPage({ params }) {
  await requireAdmin();
  const [paths, resource] = await Promise.all([
    getPaths(),
    params.id === "new" ? null : getResourceById(params.id),
  ]);
  if (params.id !== "new" && !resource) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:pt-10">
      <AdminNav current="docs" />
      <h1 className="mb-6 font-display text-2xl font-bold text-white sm:text-3xl">
        {resource ? "Edit doc" : "New doc"}
      </h1>
      {paths.length === 0 && (
        <p className="mb-4 text-sm text-amber">Create a path first, in Manage paths.</p>
      )}
      <Editor resource={resource} paths={paths} save={saveResource} remove={deleteResource} />
    </main>
  );
}
