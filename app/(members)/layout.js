import { requireMember } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MembersLayout({ children }) {
  await requireMember();
  return children;
}
