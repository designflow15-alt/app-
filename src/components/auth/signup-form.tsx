"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label, FieldError } from "@/components/ui/form";
import { createAccount } from "@/actions/auth";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await createAccount({ name, email, password });
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
      return;
    }
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Account created — please sign in.");
      router.push("/login");
      return;
    }
    router.push("/onboarding");
    router.refresh();
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Start your 90 days</h1>
      <p className="mb-6 text-sm text-ink-400">Create your account to build your personalized plan.</p>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name" className="text-ink-200">Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="Alex" />
        </div>
        <div>
          <Label htmlFor="email" className="text-ink-200">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="you@example.com" />
        </div>
        <div>
          <Label htmlFor="password" className="text-ink-200">Password</Label>
          <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
            className="bg-ink-900 border-ink-700 text-white" placeholder="At least 8 characters" />
        </div>
        <FieldError>{error}</FieldError>
        <Button type="submit" size="lg" className="w-full" loading={loading}>Create account</Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-400">
        Already have an account? <Link href="/login" className="text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
