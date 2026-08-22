import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-950 px-6 text-center text-white">
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-sm text-ink-400">This page doesn't exist or has moved.</p>
      <Link href="/home" className="mt-6 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent-600">
        Back to dashboard
      </Link>
    </div>
  );
}
