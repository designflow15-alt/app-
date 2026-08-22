"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/form";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Incorrect email or password.");
      return;
    }
    router.push(params.get("callbackUrl") || "/home");
    router.refresh();
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Welcome back</h1>
      <p className="mb-6 text-sm text-ink-400">Sign in to continue your program.</p>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email" className="text-ink-200">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="you@example.com" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-ink-200">Password</Label>
            <Link href="/forgot-password" className="text-xs text-accent hover:underline">Forgot?</Link>
          </div>
          <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="••••••••" />
        </div>
        <FieldError>{error}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Sign in</Button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-500">
            <div className="h-px flex-1 bg-ink-700" /> OR <div className="h-px flex-1 bg-ink-700" />
          </div>
          <Button type="button" variant="outline" size="lg" className="w-full border-ink-700 text-white"
            onClick={() => signIn("google", { callbackUrl: "/home" })}>
            Continue with Google
          </Button>
        </>
      )}

      <p className="mt-6 text-center text-sm text-ink-400">
        No account? <Link href="/signup" className="text-accent hover:underline">Create one</Link>
      </p>
    </div>
  );
}
