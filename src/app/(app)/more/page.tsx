import Link from "next/link";
import { Briefcase, Instagram, Bot, Trophy, Settings, Sparkles, Scissors, ClipboardList } from "lucide-react";
import { SignOutButton } from "@/components/nav/sign-out-button";

const ITEMS = [
  { href: "/business", label: "Business", desc: "Focus timer, tasks, revenue goals", icon: Briefcase },
  { href: "/instagram", label: "Instagram", desc: "Personal brand tracker & ideas", icon: Instagram },
  { href: "/coach", label: "AI Coach", desc: "Honest, practical daily advice", icon: Bot },
  { href: "/conversation-coach", label: "Conversation Coach", desc: "Practice real conversations", icon: Sparkles },
  { href: "/grooming", label: "Grooming", desc: "Daily checklist & weekly review", icon: Scissors },
  { href: "/weekly-review", label: "Weekly Review", desc: "Sunday reflection & report", icon: ClipboardList },
  { href: "/achievements", label: "Achievements", desc: "Your unlocked badges", icon: Trophy },
  { href: "/settings", label: "Settings", desc: "Notifications, theme, privacy", icon: Settings },
];

export default function MorePage() {
  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold">More</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="card flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon size={20} />
              </div>
              <div>
                <p className="font-semibold">{item.label}</p>
                <p className="text-sm text-ink-400">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="pt-4">
        <SignOutButton />
      </div>
    </div>
  );
}
