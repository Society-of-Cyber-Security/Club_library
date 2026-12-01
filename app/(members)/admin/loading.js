export default function AdminLoading() {
  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:pt-12" aria-busy="true" aria-label="Loading admin">
      <div className="mb-6 flex gap-2 border-b border-line pb-4">
        <div className="h-8 w-16 animate-pulse rounded-lg bg-panel" />
        <div className="h-8 w-16 animate-pulse rounded-lg bg-panel" />
        <div className="h-8 w-20 animate-pulse rounded-lg bg-panel" />
      </div>
      <div className="h-8 w-36 animate-pulse rounded bg-panel" />
      <div className="mt-2 h-4 w-72 animate-pulse rounded bg-panel" />
      <div className="mt-6 space-y-3 border-y border-line py-4">
        <div className="h-12 w-full animate-pulse rounded bg-panel" />
        <div className="h-12 w-full animate-pulse rounded bg-panel" />
        <div className="h-12 w-full animate-pulse rounded bg-panel" />
      </div>
    </main>
  );
}
