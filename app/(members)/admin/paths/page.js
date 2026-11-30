import AdminNav from "@/components/AdminNav";
import SubmitButton from "@/components/SubmitButton";
import { getPaths } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { savePath, deletePath } from "../actions";

export const metadata = { title: "Paths" };
export const dynamic = "force-dynamic";

const field = "w-full rounded-lg border border-line bg-panel px-3 py-2 text-white focus:border-accent";

export default async function PathsAdmin({ searchParams }) {
  await requireAdmin();
  const paths = await getPaths();
  const errorMsg =
    searchParams?.error === "PathNotEmpty"
      ? "Move or delete the docs in that path before deleting it."
      : "";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:pt-12">
      <AdminNav current="paths" />
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Paths</h1>

      {errorMsg && (
        <p role="alert" className="mt-4 rounded-lg border border-red-400/40 bg-red-950/30 px-3.5 py-2.5 text-sm text-red-300">
          {errorMsg}
        </p>
      )}

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {paths.length === 0 && (
          <li className="py-6 text-muted">No paths yet. Add one below.</li>
        )}
        {paths.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-3 py-3.5">
            <span aria-hidden className="text-lg">
              {p.icon || "📦"}
            </span>
            <div className="min-w-0 flex-1">
              <span className="block truncate font-medium text-white">{p.title}</span>
              <span className="text-xs text-muted">{p.count} published docs</span>
            </div>
            <form action={deletePath} className="ml-auto">
              <input type="hidden" name="id" value={p._id} />
              <SubmitButton
                pendingText="Deleting…"
                disabled={p.count > 0}
                className="text-sm text-red-400 hover:underline"
              >
                {p.count > 0 ? "Has docs" : "Delete"}
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-display text-xl font-semibold text-white">Add a path</h2>
      <form action={savePath} className="mt-3 grid gap-3">
        <input name="title" required placeholder="Title, e.g. Web Security" className={field} aria-label="Title" />
        <input name="description" placeholder="One-line description" className={field} aria-label="Description" />
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="icon" placeholder="Emoji icon (e.g. 🛡️)" className={field} aria-label="Icon" />
          <input name="order" type="number" defaultValue={0} className={field} aria-label="Order" />
        </div>
        <SubmitButton
          pendingText="Adding path…"
          className="w-fit rounded-lg bg-accent px-4 py-2 font-semibold text-ink hover:brightness-110"
        >
          Add path
        </SubmitButton>
      </form>
    </main>
  );
}
