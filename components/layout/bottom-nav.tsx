"use client";

import { BarChart3, CalendarClock, Grid2X2, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Accueil", icon: Grid2X2 },
  { href: "/modules/planning", label: "Planning", icon: CalendarClock },
  { href: "/report/end-of-day", label: "Rapport", icon: BarChart3 },
  { href: "/settings", label: "Réglages", icon: Settings }
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/35 px-3 pb-[calc(8px+var(--safe-bottom))] pt-2 backdrop-blur-xl">
      <div className="mx-auto grid max-w-xl grid-cols-4 gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "touch-target flex flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-semibold transition",
                active ? "bg-white/15 text-lime-200" : "text-white/70 hover:bg-white/10"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
