export default function MembersLoading() {
  return (
    <div
      className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 pt-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 lg:pt-10 xl:grid-cols-[15.5rem_minmax(0,1fr)_14rem]"
      aria-busy="true"
      aria-label="Loading document"
    >
      <aside className="hidden space-y-3 lg:block">
        <div className="h-4 w-24 animate-pulse rounded bg-panel" />
        <div className="h-8 w-full animate-pulse rounded bg-panel" />
        <div className="h-8 w-5/6 animate-pulse rounded bg-panel" />
        <div className="h-8 w-4/5 animate-pulse rounded bg-panel" />
      </aside>

      <main className="min-w-0 space-y-4">
        <div className="h-10 w-40 animate-pulse rounded-lg bg-panel lg:hidden" />
        <div className="h-10 w-3/4 animate-pulse rounded-lg bg-panel" />
        <div className="h-5 w-1/2 animate-pulse rounded bg-panel" />
        <div className="mt-6 space-y-3 pt-4">
          <div className="h-4 w-full animate-pulse rounded bg-panel" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-panel" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-panel" />
          <div className="h-32 w-full animate-pulse rounded-lg bg-panel" />
        </div>
      </main>

      <aside className="hidden space-y-2 xl:block">
        <div className="h-4 w-20 animate-pulse rounded bg-panel" />
        <div className="h-4 w-32 animate-pulse rounded bg-panel" />
        <div className="h-4 w-28 animate-pulse rounded bg-panel" />
      </aside>
    </div>
  );
}
