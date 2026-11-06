import Link from "next/link";
import { getPaths } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { savePath, deletePath } from "../actions";

export const metadata = { title: "Paths" };
export const dynamic = "force-dynamic";

const field = "w-full rounded-lg border border-line bg-panel px-3 py-2";

export default async function PathsAdmin() {
  await requireAdmin();
  const paths = await getPaths();
  return (
    <main className="mx-auto max-w-3xl px-4 pt-12">
      <Link href="/admin" className="text-sm text-accent hover:underline">Back to docs</Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">Paths</h1>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {paths.map((p) => (
          <li key={p._id} className="flex items-center gap-3 py-3">
            <span>{p.icon}</span><span className="font-medium text-white">{p.title}</span>
            <span className="text-sm text-muted">{p.count} docs</span>
            <form action={deletePath} className="ml-auto"><input type="hidden" name="id" value={p._id} /><button className="text-sm text-red-400 hover:underline">Delete</button></form>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">Add a path</h2>
      <form action={savePath} className="mt-3 grid gap-3">
        <input name="title" required placeholder="Title, e.g. React" className={field} aria-label="Title" />
        <input name="description" placeholder="One-line description" className={field} aria-label="Description" />
        <div className="grid grid-cols-2 gap-3">
          <input name="icon" placeholder="Emoji icon" className={field} aria-label="Icon" />
          <input name="order" type="number" defaultValue={0} className={field} aria-label="Order" />
        </div>
        <button className="w-fit rounded-lg bg-accent px-4 py-2 font-semibold text-ink">Add path</button>
      </form>
    </main>
  );
}
