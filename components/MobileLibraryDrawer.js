"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import PathTree from "@/components/PathTree";

export default function MobileLibraryDrawer({ paths, activeResource, activePath, toc = [] }) {
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const openBtnRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  const closeDrawer = useCallback(() => {
    const scroller = scrollerRef.current;
    const drawer = drawerRef.current;
    if (!scroller || !drawer?.open) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }, []);

  const openDrawer = useCallback(async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || drawer.open) return;

    drawer.showModal();

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setExpanded(false);
        } else if (entry.intersectionRatio === 1) {
          setExpanded(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] },
    );
    observer.observe(sheet);

    let onScroll = null;
    if (!CSS.supports("animation-timeline: scroll()")) {
      onScroll = () => {
        const width = sheet.offsetWidth || 1;
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      };
      scroller.addEventListener("scroll", onScroll, { passive: true });
    }

    const onCancel = (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    };
    drawer.addEventListener("cancel", onCancel);

    return () => {
      observer.disconnect();
      drawer.removeEventListener("cancel", onCancel);
      if (onScroll) scroller.removeEventListener("scroll", onScroll);
    };
  }, [closeDrawer]);

  const handleDialogClick = (event) => {
    if (sheetRef.current && !sheetRef.current.contains(event.target)) {
      closeDrawer();
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 lg:hidden">
        <button
          ref={openBtnRef}
          type="button"
          onClick={openDrawer}
          aria-expanded={expanded}
          aria-controls="library-drawer"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm font-medium text-white hover:border-accent"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="size-4 text-accent"
          >
            <path
              fillRule="evenodd"
              d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 5A.75.75 0 0 1 2.75 9h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 9.75Zm0 5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z"
              clipRule="evenodd"
            />
          </svg>
          <span>Library Menu</span>
        </button>

        {activePath && (
          <span className="truncate text-xs text-muted">
            {activePath.icon || "📦"} {activePath.title}
          </span>
        )}
      </div>

      {toc.length > 0 && (
        <div className="mb-6 rounded-lg border border-line bg-panel/60 xl:hidden">
          <button
            type="button"
            aria-expanded={tocOpen}
            aria-controls="mobile-toc-list"
            onClick={() => setTocOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm font-medium text-white"
          >
            <span>On this page</span>
            <span aria-hidden className={`text-xs text-muted transition-transform ${tocOpen ? "rotate-90" : ""}`}>
              ›
            </span>
          </button>
          <ul id="mobile-toc-list" hidden={!tocOpen} className="space-y-1 border-t border-line px-3.5 py-2.5 text-sm">
            {toc.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setTocOpen(false)}
                  className={`block py-1 text-muted hover:text-accent ${item.level === 3 ? "pl-4 text-xs" : ""}`}
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dialog
        ref={drawerRef}
        id="library-drawer"
        aria-label="Library navigation"
        onClick={handleDialogClick}
        className="Drawer"
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <div ref={sheetRef} className="Drawer-sheet p-4">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <span className="font-display text-base font-bold text-white">Browse Library</span>
              <button
                type="button"
                autoFocus
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-line bg-panel text-muted hover:text-white"
              >
                <span aria-hidden className="text-lg leading-none">
                  ×
                </span>
              </button>
            </div>
            <div className="overflow-y-auto pr-1">
              <PathTree
                paths={paths}
                activeResource={activeResource}
                onNavigate={closeDrawer}
                idPrefix="mobile"
              />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
