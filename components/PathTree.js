"use client";
import { useState } from "react";
import Link from "next/link";

function PathGroup({ path, activeResource, onNavigate, idPrefix }) {
  const isActivePath =
    String(path._id) === String(activeResource?.pathId) ||
    path.resources.some((resource) => resource.slug === activeResource?.slug);

  const [open, setOpen] = useState(isActivePath);
  const listId = `${idPrefix}-path-${path._id}`;

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-text transition-colors hover:bg-panel"
      >
        <span aria-hidden className="shrink-0">
          {path.icon || "📦"}
        </span>
        <span className="min-w-0 flex-1 truncate">{path.title}</span>
        <span
          aria-hidden
          className={`shrink-0 text-xs text-muted transition-transform ${open ? "rotate-90" : ""}`}
        >
          ›
        </span>
      </button>

      <div id={listId} hidden={!open} className="ml-3 mt-0.5 border-l border-line pl-3">
        <Link
          href={`/paths/${path.slug}`}
          onClick={onNavigate}
          className="block rounded-r px-2 py-1.5 text-xs text-muted transition-colors hover:text-accent"
        >
          Path overview
        </Link>
        {path.resources.length > 0 ? (
          <ul className="space-y-0.5 pb-1">
            {path.resources.map((resource) => {
              const active = resource.slug === activeResource?.slug;
              return (
                <li key={resource._id}>
                  <Link
                    href={`/r/${resource.slug}`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`-ml-px block rounded-r border-l-2 py-1.5 pl-2.5 pr-2 text-sm transition-colors ${
                      active
                        ? "nav-link-active"
                        : "border-transparent text-muted hover:text-text"
                    }`}
                  >
                    {resource.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-1.5 pl-2 text-xs text-muted">No published docs</p>
        )}
      </div>
    </li>
  );
}

export default function PathTree({ paths, activeResource, onNavigate, idPrefix = "desktop" }) {
  return (
    <nav aria-label="Library paths" className="text-sm">
      <p className="mb-3 px-2 font-display text-xs font-semibold uppercase tracking-wider text-muted">
        Library Paths
      </p>
      <ul className="space-y-1">
        {paths.map((path) => (
          <PathGroup
            key={path._id}
            path={path}
            activeResource={activeResource}
            onNavigate={onNavigate}
            idPrefix={idPrefix}
          />
        ))}
      </ul>
      {paths.length === 0 && <p className="mt-2 px-2 text-muted">No paths yet.</p>}
    </nav>
  );
}
