"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, BookOpen, Users, Heart, BarChart3, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/train", label: "Train", icon: Dumbbell },
  { href: "/read", label: "Read", icon: BookOpen },
  { href: "/social", label: "Social", icon: Users },
  { href: "/dating", label: "Dating", icon: Heart },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/more", label: "More", icon: Menu },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-ink-100 bg-white/90 backdrop-blur-xl dark:border-ink-700 dark:bg-ink-950/90 md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-7">
        {ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/home" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
                active ? "text-accent" : "text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
