import Image from "next/image";
import Link from "next/link";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export const metadata = { title: "Sign in" };

const errors = {
  AccessDenied:
    "This Google account is not on the member allowlist. Ask a club administrator for access.",
  AdminRequired: "This Google account does not have administrator access.",
  OAuthAccountNotLinked:
    "Use the Google account that was originally authorized for this email.",
};

export default function LoginPage({ searchParams }) {
  const message =
    errors[searchParams?.error] ||
    (searchParams?.error ? "Google sign-in failed. Please try again." : "");

  return (
    <div className="min-h-dvh bg-ink">
      <header className="border-b border-line bg-ink/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-white"
          >
            <Image
              src="/club-logo.jpg"
              width={36}
              height={36}
              alt="Society of Cyber Security logo"
              priority
              className="size-9 rounded object-cover"
            />
            <span>Club Library</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-md items-center px-4 py-10">
        <div className="w-full rounded-2xl border border-line bg-panel/70 p-6 shadow-xl sm:p-8">
          <div className="flex items-center gap-3">
            <Image
              src="/club-logo.jpg"
              width={44}
              height={44}
              alt="Society of Cyber Security"
              priority
              className="size-11 rounded-lg object-cover"
            />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-accent">
                SOCS Knowledge Base
              </p>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Member sign in
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            Sign in with an allowlisted Google account to read club guides, playbooks, and
            curated docs.
          </p>

          {message && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-400/40 bg-red-950/30 px-3.5 py-2.5 text-sm text-red-300"
            >
              {message}
            </p>
          )}

          <div className="mt-6">
            <GoogleSignInButton />
          </div>
        </div>
      </main>
    </div>
  );
}
