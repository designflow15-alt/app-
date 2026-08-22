"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, Dumbbell, BookOpen, Users, Heart, BarChart3, Briefcase, Instagram,
  Bot, Trophy, Settings, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MAIN = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/train", label: "Train", icon: Dumbbell },
  { href: "/read", label: "Read", icon: BookOpen },
  { href: "/social", label: "Social", icon: Users },
  { href: "/dating", label: "Dating", icon: Heart },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

const MORE = [
  { href: "/business", label: "Business", icon: Briefcase },
  { href: "/instagram", label: "Instagram", icon: Instagram },
  { href: "/coach", label: "AI Coach", icon: Bot },
  { href: "/conversation-coach", label: "Conversation Coach", icon: Sparkles },
  { href: "/achievements", label: "Achievements", icon: Trophy },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const renderLink = (item: (typeof MAIN)[number]) => {
    const active = pathname === item.href || pathname.startsWith(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          active
            ? "bg-accent/10 text-accent"
            : "text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white"
        )}
      >
        <Icon size={18} />
        {item.label}
      </Link>
    );
  };

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-60 flex-col border-r border-ink-100 bg-white px-4 py-6 dark:border-ink-700 dark:bg-ink-950 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-sm font-bold text-white">90</div>
        <span className="font-semibold">90D</span>
      </div>
      <div className="flex flex-1 flex-col gap-1">
        {MAIN.map(renderLink)}
        <div className="my-3 h-px bg-ink-100 dark:bg-ink-800" />
        {MORE.map(renderLink)}
      </div>
    </aside>
  );
}
