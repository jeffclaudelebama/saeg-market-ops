"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { BackgroundSurface } from "@/components/ui/background-surface";
import { Card } from "@/components/ui/card";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";

export default function OfflinePage() {
  const isOnline = useOnlineStatus();

  return (
    <BackgroundSurface image="/images/stitch/guide-terrain-cover.png">
      <main className="flex min-h-dvh items-center px-4 py-8">
        <div className="mx-auto w-full max-w-md space-y-4">
          <Card className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-200">
              <WifiOff className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-black text-white">Mode hors ligne</h1>
            <p className="mt-2 text-sm text-white/75">
              {isOnline
                ? "Le réseau est disponible. Vous pouvez revenir au tableau de bord."
                : "Réseau indisponible. Les données locales restent accessibles (checklists, incidents, rapports)."}
            </p>
          </Card>
          <Link href="/dashboard" className="block">
            <span className="touch-target flex w-full items-center justify-center rounded-2xl bg-saeg-green px-4 py-3 text-sm font-semibold text-white shadow-card">
              Retour au tableau de bord
            </span>
          </Link>
        </div>
      </main>
    </BackgroundSurface>
  );
}
