"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink-200 py-3 text-sm font-medium text-ink-500 hover:bg-ink-100 dark:border-ink-700 dark:hover:bg-ink-800"
    >
      <LogOut size={16} /> Sign out
    </button>
  );
}
