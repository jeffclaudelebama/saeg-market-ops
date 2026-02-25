"use client";

import { Bell, ChevronLeft, CloudUpload, LogOut, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SaegLogo } from "@/components/ui/saeg-logo";
import { Button } from "@/components/ui/button";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import { pushPendingRecordsToBackend } from "@/lib/sync-client";
import { useSessionStore } from "@/lib/stores/session-store";
import { useUiStore } from "@/lib/stores/ui-store";

type Props = {
  title?: string;
  subtitle?: string;
  backHref?: string;
};

export function AppHeader({ title, subtitle, backHref }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const logout = useSessionStore((s) => s.logout);
  const pushToast = useUiStore((s) => s.pushToast);
  const isDashboard = pathname === "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/20 px-4 py-3 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {backHref ? (
            <Button variant="icon" className="h-11 w-11 rounded-2xl" onClick={() => router.push(backHref)}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
          ) : null}
          {isDashboard ? (
            <SaegLogo className="shrink-0" />
          ) : (
            <div className="flex min-w-0 items-center gap-2">
              <SaegLogo compact className="shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{title}</p>
                {subtitle ? <p className="truncate text-xs text-white/70">{subtitle}</p> : null}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/offline"
            className="touch-target inline-flex h-10 items-center gap-1 rounded-2xl px-2 text-xs text-white/90"
          >
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4 text-amber-300" />}
          </Link>
          <button aria-label="Notifications" className="touch-target rounded-2xl p-2 text-white/90">
            <Bell className="h-5 w-5" />
          </button>
          <button
            aria-label="Synchroniser"
            className="touch-target rounded-2xl p-2 text-white/90"
            onClick={async () => {
              const result = await pushPendingRecordsToBackend();
              if (result.errors.length > 0) {
                pushToast(`Sync partielle (${result.okIds.length}/${result.okIds.length + result.errors.length})`, "error");
              } else {
                pushToast(`Synchronisation OK (${result.okIds.length})`, "success");
              }
            }}
          >
            <CloudUpload className="h-5 w-5" />
          </button>
          <button
            aria-label="Déconnexion"
            className="touch-target rounded-2xl p-2 text-white/90"
            onClick={() => {
              logout();
              router.push("/auth");
            }}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
