import { cache } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { getAllowlistEntry, isAdminRole, isSuperAdminEmail, normalizeEmail } from "@/lib/members";

export const getCurrentMember = cache(async () => {
  const session = await getServerSession(authOptions);
  const email = normalizeEmail(session?.user?.email);
  if (!email) return null;

  const entry = await getAllowlistEntry(email);
  if (!entry) return null;

  const superAdmin = entry.role === "super_admin" || isSuperAdminEmail(entry.email);
  const role = superAdmin ? "super_admin" : entry.role;
  return {
    email: entry.email,
    role,
    isAdmin: isAdminRole(role),
    isSuperAdmin: superAdmin,
  };
});

export async function requireMember() {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  return member;
}

export async function requireAdmin() {
  const member = await requireMember();
  if (!member.isAdmin) redirect("/login?error=AdminRequired");
  return member;
}

export async function requireSuperAdmin() {
  const member = await requireAdmin();
  if (!member.isSuperAdmin) redirect("/admin?error=SuperAdminRequired");
  return member;
}

export async function isAdmin() {
  return Boolean((await getCurrentMember())?.isAdmin);
}

export async function isSuperAdmin() {
  return Boolean((await getCurrentMember())?.isSuperAdmin);
}
