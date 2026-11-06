import Link from "next/link";
import AllowlistManager from "@/components/AllowlistManager";
import { listAllowlistEntries, isBootstrapAdmin } from "@/lib/members";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Manage members" };
export const dynamic = "force-dynamic";

export default async function MembersAdminPage() {
  await requireAdmin();
  const entries = await listAllowlistEntries();
  const serializableEntries = entries.map(({ email, role }) => ({
    email,
    role,
    isBootstrap: isBootstrapAdmin(email),
  }));
  return (
    <main className="mx-auto max-w-3xl px-4 pt-12">
      <Link href="/admin" className="text-sm text-accent hover:underline">Back to docs</Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">Member allowlist</h1>
      <p className="mt-2 text-sm text-muted">Only these Google email addresses can access the library. Administrators can manage documents and this list.</p>
      <AllowlistManager entries={serializableEntries} />
    </main>
  );
}
