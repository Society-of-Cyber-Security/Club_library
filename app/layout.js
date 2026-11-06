import "./globals.css";
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import { getCurrentMember } from "@/lib/auth";
import SignOutButton from "@/components/SignOutButton";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata = {
  title: { default: "Club Library", template: "%s · Club Library" },
  description: "Docs and guides curated by our club.",
};

export default async function RootLayout({ children }) {
  const member = await getCurrentMember();
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
            <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold tracking-tight text-white">
              <Image src="/club-logo.jpg" width={40} height={40} alt="Society of Cyber Security logo" priority className="size-10 rounded object-cover" />
              <span>Club Library</span>
            </Link>
            <form action="/search" className="ml-auto w-full max-w-xs">
              <input name="q" type="search" placeholder="Search docs…" aria-label="Search docs"
                className="w-full rounded-lg border border-line bg-panel px-3 py-1.5 text-sm placeholder:text-muted" />
            </form>
            {member?.role === "admin" && <Link href="/admin" className="shrink-0 text-sm text-amber hover:underline">Admin</Link>}
            {member ? (
              <>
                <span className="hidden text-sm text-muted sm:inline">{member.email}</span>
                <SignOutButton />
              </>
            ) : <Link href="/login" className="shrink-0 text-sm text-accent hover:underline">Sign in</Link>}
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
