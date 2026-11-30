import Link from "next/link";

export default function ResourceRow({ r }) {
  return (
    <li className="deferred-row">
      <Link
        href={`/r/${r.slug}`}
        className="group flex flex-col gap-1 border-b border-line py-4 transition-colors hover:bg-panel/60 sm:px-3"
      >
        <span className="font-display text-lg font-semibold text-white group-hover:text-accent">
          {r.title}
        </span>
        {r.summary && <span className="max-w-2xl text-sm text-muted">{r.summary}</span>}
        {r.tags?.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1.5">
            {r.tags.map((t) => (
              <span
                key={t}
                className="rounded bg-panel px-1.5 py-0.5 font-mono text-xs text-amber"
              >
                {t}
              </span>
            ))}
          </span>
        )}
      </Link>
    </li>
  );
}
