"use client";
import { useEffect, useState } from "react";

export default function Toc({ items }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-80px 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  if (!items.length) return null;
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-2.5 font-display text-xs font-semibold uppercase tracking-wider text-muted">
        On this page
      </p>
      <ul className="space-y-1 border-l border-line">
        {items.map((i) => {
          const isActive = active === i.id;
          return (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1 pr-2 transition-colors ${
                  i.level === 3 ? "pl-6 text-xs" : "pl-3"
                } ${
                  isActive
                    ? "border-accent font-medium text-white"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                {i.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
