import AdminNav from "@/components/AdminNav";
import AllowlistManager from "@/components/AllowlistManager";
import { getSuperAdminEmail, isSuperAdminEmail, listAllowlistEntries } from "@/lib/members";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Manage members" };
export const dynamic = "force-dynamic";

export default async function MembersAdminPage() {
  const actor = await requireAdmin();
  const entries = await listAllowlistEntries();
  const serializableEntries = entries.map(({ email, role }) => ({
    email,
    role,
    isSuperAdmin: isSuperAdminEmail(email),
  }));

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:pt-12">
      <AdminNav current="members" />
      <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Member allowlist</h1>
      <p className="mt-2 text-sm text-muted">
        Only these Google email addresses can access the library. Admins can manage docs and add
        members, while only the Super Admin can change roles.
      </p>
      <AllowlistManager
        entries={serializableEntries}
        canManageRoles={actor.isSuperAdmin}
        superAdminEmail={getSuperAdminEmail()}
      />
    </main>
  );
}
