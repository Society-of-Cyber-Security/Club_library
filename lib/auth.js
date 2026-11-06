import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { getAllowlistEntry, normalizeEmail } from "@/lib/members";

export async function getCurrentMember() {
  const session = await getServerSession(authOptions);
  const email = normalizeEmail(session?.user?.email);
  if (!email) return null;

  const entry = await getAllowlistEntry(email);
  return entry ? { email: entry.email, role: entry.role } : null;
}

export async function requireMember() {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  return member;
}

export async function requireAdmin() {
  const member = await requireMember();
  if (member.role !== "admin") redirect("/login?error=AdminRequired");
  return member;
}

export async function isAdmin() {
  return (await getCurrentMember())?.role === "admin";
}
