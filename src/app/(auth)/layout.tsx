export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-950 text-white flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 flex flex-col items-center gap-1 animate-fade-in">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-2xl font-bold">
            90
          </div>
          <span className="mt-2 text-lg font-semibold tracking-tight">90D</span>
          <span className="text-sm text-ink-400">90 Day Transformation</span>
        </div>
        <div className="w-full max-w-sm animate-slide-up">{children}</div>
      </div>
    </div>
  );
}
