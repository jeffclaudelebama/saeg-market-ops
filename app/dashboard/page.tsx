"use client";

import { CloudUpload, Search, Shield } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ModuleCard } from "@/components/ui/module-card";
import { MODULES } from "@/lib/data/modules";
import { getPendingRecords } from "@/lib/repositories";
import { can, getRoleLabel } from "@/lib/rbac";
import { pushPendingRecordsToBackend } from "@/lib/sync-client";
import { useSessionStore } from "@/lib/stores/session-store";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useUiStore } from "@/lib/stores/ui-store";

export default function DashboardPage() {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const settings = useSettingsStore((s) => s);
  const pushToast = useUiStore((s) => s.pushToast);
  const [query, setQuery] = useState("");
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!user) router.replace("/auth");
  }, [router, user]);

  useEffect(() => {
    void (async () => setPendingCount((await getPendingRecords()).length))();
  }, [user]);

  const modules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULES.filter((m) => settings.activeModules[m.slug]).filter((module) =>
      !q ? true : `${module.titre} ${module.description}`.toLowerCase().includes(q)
    );
  }, [query, settings.activeModules]);

  return (
    <MobileShell backgroundImage="/images/stitch/dashboard-home.png">
      <div className="space-y-4">
        <div className="glass rounded-3xl p-4">
          <p className="text-xs text-white/70">Bonjour {user?.nom ?? "Equipe"}</p>
          <h1 className="mt-1 text-2xl font-black text-white">Tableau de Bord</h1>
          <p className="mt-1 text-sm text-white/70">{settings.marcheNom}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white">
              Rôle: {getRoleLabel(user?.role)}
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white">
              Sync en attente: {pendingCount}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-saeg-green/80">
            <p className="text-xs text-white/85">Statut du Marché</p>
            <p className="mt-2 text-xl font-black text-white">En cours</p>
            <p className="mt-1 text-xs text-lime-100">3 tâches prioritaires</p>
          </Card>
          <Card>
            <p className="text-xs text-white/70">Taux d’occupation</p>
            <p className="mt-2 text-xl font-black text-white">84%</p>
            <p className="mt-1 text-xs text-white/70">Mise à jour mock temps réel</p>
          </Card>
        </div>

        <Card>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="pl-10"
                placeholder="Recherche rapide (QHSE, planning, rapport...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              variant="secondary"
              className="px-3"
              onClick={async () => {
                const result = await pushPendingRecordsToBackend();
                if (result.errors.length) {
                  pushToast(`Sync partielle (${result.okIds.length} OK / ${result.errors.length} erreurs)`, "error");
                } else {
                  pushToast(`Synchronisation OK (${result.okIds.length})`, "success");
                }
                setPendingCount((await getPendingRecords()).length);
              }}
            >
              <CloudUpload className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        {can({ role: user?.role, action: "viewAdminDashboard" }) ? (
          <Link href="/admin/global" className="block">
            <Card className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-white">Dashboard global Admin / Superviseur</p>
                <p className="text-xs text-white/70">KPIs consolidés, filtres, export CSV</p>
              </div>
              <Shield className="h-5 w-5 text-lime-200" />
            </Card>
          </Link>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          {modules.map((module) => (
            <ModuleCard key={module.slug} module={module} />
          ))}
        </div>
      </div>
    </MobileShell>
  );
}
