export default function Loading() {
  return (
    <div className="animate-fade-in space-y-5">
      <div className="h-6 w-40 animate-pulse rounded-lg bg-ink-100 dark:bg-ink-800" />
      <div className="card h-40 animate-pulse" />
      <div className="card h-56 animate-pulse" />
      <div className="card h-32 animate-pulse" />
    </div>
  );
}
