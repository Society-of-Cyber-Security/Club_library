import Link from "next/link";
import Image from "next/image";
import SignOutButton from "@/components/SignOutButton";

export default function SiteHeader({ member }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 font-display text-base font-bold tracking-tight text-white sm:text-lg"
          >
            <Image
              src="/club-logo.jpg"
              width={36}
              height={36}
              alt="Society of Cyber Security logo"
              priority
              className="size-8 rounded object-cover sm:size-9"
            />
            <span>Club Library</span>
          </Link>

          <form action="/search" className="ml-auto hidden w-full max-w-xs sm:block">
            <input
              name="q"
              type="search"
              placeholder="Search docs…"
              aria-label="Search docs"
              className="w-full rounded-lg border border-line bg-panel px-3 py-1.5 text-sm placeholder:text-muted focus:border-accent"
            />
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-3 sm:ml-0 sm:gap-4">
            {member?.isAdmin && (
              <Link
                href="/admin"
                className="rounded-md border border-amber/30 bg-amber/10 px-2.5 py-1 text-xs font-medium text-amber hover:bg-amber/20 sm:text-sm"
              >
                Admin
              </Link>
            )}
            {member ? (
              <>
                <span className="hidden max-w-[14rem] truncate text-xs text-muted md:inline">
                  {member.email}
                </span>
                <SignOutButton />
              </>
            ) : (
              <Link href="/login" className="text-sm text-accent hover:underline">
                Sign in
              </Link>
            )}
          </div>
        </div>

        <form action="/search" className="pb-2.5 sm:hidden">
          <input
            name="q"
            type="search"
            placeholder="Search docs…"
            aria-label="Search docs"
            className="w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm placeholder:text-muted focus:border-accent"
          />
        </form>
      </div>
    </header>
  );
}
