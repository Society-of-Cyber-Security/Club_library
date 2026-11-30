import { requireMember } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

export default async function MembersLayout({ children }) {
  const member = await requireMember();
  return (
    <>
      <SiteHeader member={member} />
      {children}
    </>
  );
}
