import GoogleProvider from "next-auth/providers/google";
import { ensureBootstrapAdmin, getAllowlistEntry, normalizeEmail } from "@/lib/members";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google" || profile?.email_verified !== true || !user.email) return false;
      await ensureBootstrapAdmin();
      return Boolean(await getAllowlistEntry(normalizeEmail(user.email)));
    },
  },
};
