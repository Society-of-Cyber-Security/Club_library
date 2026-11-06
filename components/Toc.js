"use client";
import { useEffect, useState } from "react";

export default function Toc({ items }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-80px 0px -70% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  if (!items.length) return null;
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-2 font-display font-semibold text-white">On this page</p>
      <ul className="space-y-1 border-l border-line">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`}
              className={`-ml-px block border-l py-0.5 ${i.level === 3 ? "pl-6" : "pl-3"} ${active === i.id ? "border-accent text-accent" : "border-transparent text-muted hover:text-text"}`}>
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
