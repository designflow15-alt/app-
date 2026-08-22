"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { requestPasswordReset } from "@/actions/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await requestPasswordReset(email);
    setLoading(false);
    setSubmitted(true);
    if (result.ok && result.resetUrl) setResetUrl(result.resetUrl);
  }

  if (submitted) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold">Check your email</h1>
        <p className="text-sm text-ink-400">
          If an account exists for {email}, a reset link has been sent.
        </p>
        {resetUrl && (
          <div className="mt-5 rounded-xl border border-ink-700 bg-ink-900 p-4 text-sm">
            <p className="mb-2 text-ink-400">No email service is configured in this demo, so here&apos;s your link:</p>
            <Link href={resetUrl} className="break-all text-accent hover:underline">{resetUrl}</Link>
          </div>
        )}
        <Link href="/login" className="mt-6 block text-center text-sm text-accent hover:underline">Back to sign in</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Reset your password</h1>
      <p className="mb-6 text-sm text-ink-400">Enter your email and we&apos;ll send you a reset link.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email" className="text-ink-200">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="you@example.com" />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Send reset link</Button>
      </form>
      <Link href="/login" className="mt-6 block text-center text-sm text-accent hover:underline">Back to sign in</Link>
    </div>
  );
}
