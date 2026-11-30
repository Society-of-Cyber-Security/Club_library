import Link from "next/link";

const links = [
  { href: "/admin", label: "Docs", key: "docs" },
  { href: "/admin/paths", label: "Paths", key: "paths" },
  { href: "/admin/members", label: "Members", key: "members" },
  { href: "/", label: "← Library", key: "library" },
];

export default function AdminNav({ current }) {
  return (
    <nav aria-label="Admin sections" className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-4">
      {links.map((item) => {
        const active = item.key === current;
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-panel text-white ring-1 ring-accent"
                : "text-muted hover:bg-panel/60 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/admin/edit/new"
        className="ml-auto rounded-lg bg-accent px-3.5 py-1.5 text-sm font-semibold text-ink hover:brightness-110"
      >
        + New doc
      </Link>
    </nav>
  );
}
