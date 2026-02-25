"use client";

import { Download, RefreshCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { RequireAccess } from "@/components/auth/require-access";
import { MobileShell } from "@/components/layout/mobile-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { computeAdminKpisFromRecords, exportRecordsCsv, filterRecords } from "@/lib/admin";
import { MODULES } from "@/lib/data/modules";
import { listLatestUnifiedRecords } from "@/lib/repositories";
import { fetchAdminGlobal } from "@/lib/sync-client";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useUiStore } from "@/lib/stores/ui-store";
import { AdminFilters, AppRole, RecordModule, UnifiedRecord, WorkflowStatus } from "@/lib/types";
import { currencyFcfa, formatDateFr } from "@/lib/utils";

type AdminResponse = {
  mode: string;
  kpis: ReturnType<typeof computeAdminKpisFromRecords>;
  records: Array<UnifiedRecord & { pk: string }>;
};

const moduleOptions: Array<RecordModule | "ALL"> = ["ALL", "qhse", "logistique", "incidents", "rapport", "avis", "planning", "qhse_template"];
const roleOptions: Array<AppRole | "ALL"> = ["ALL", "ADMIN", "SUPERVISEUR", "QHSE", "LOGISTIQUE", "VENTES", "SECURITE", "STAFF"];
const statusOptions: Array<WorkflowStatus | "ALL"> = ["ALL", "DRAFT", "SUBMITTED", "LOCKED"];

export default function AdminGlobalPage() {
  const pushToast = useUiStore((s) => s.pushToast);
  const settings = useSettingsStore((s) => s);
  const [filters, setFilters] = useState<AdminFilters>({
    marketId: settings.marketId,
    date: "",
    module: "ALL",
    service: "ALL",
    status: "ALL"
  });
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"online" | "offline">("offline");
  const [partialOffline, setPartialOffline] = useState(false);
  const [records, setRecords] = useState<Array<UnifiedRecord & { pk?: string }>>([]);
  const [remoteKpis, setRemoteKpis] = useState<ReturnType<typeof computeAdminKpisFromRecords> | null>(null);

  const refresh = async () => {
    setLoading(true);
    const local = await listLatestUnifiedRecords();
    const filteredLocal = filterRecords(local, filters);
    setRecords(filteredLocal);
    setRemoteKpis(computeAdminKpisFromRecords(filteredLocal));
    setMode("offline");
    setPartialOffline(true);

    if (typeof navigator !== "undefined" && navigator.onLine) {
      try {
        const remote = (await fetchAdminGlobal(filters)) as AdminResponse;
        setRecords(remote.records);
        setRemoteKpis(remote.kpis);
        setMode("online");
        setPartialOffline(false);
      } catch {
        setMode("offline");
        setPartialOffline(true);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.marketId, filters.date, filters.module, filters.service, filters.status]);

  const kpis = remoteKpis ?? computeAdminKpisFromRecords(records);

  const exportCsv = () => {
    const csv = exportRecordsCsv(records);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "saeg-admin-global-export.csv";
    link.click();
    URL.revokeObjectURL(url);
    pushToast("Export CSV généré", "success");
  };

  return (
    <RequireAccess action="viewAdminDashboard" fallback={<MobileShell title="Admin" subtitle="Accès restreint" backHref="/dashboard"><Card><p className="text-sm text-white">Vérification des droits...</p></Card></MobileShell>}>
      <MobileShell
        title="Dashboard Global"
        subtitle="Admin / Superviseur"
        backHref="/dashboard"
        backgroundImage="/images/stitch/dashboard-home.png"
      >
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">Consolidation multi-enregistrements</h2>
                <p className="text-xs text-white/70">
                  {mode === "online" ? "Source: backend" : "Source: local"}{" "}
                  {partialOffline ? "· mode hors ligne / données partielles" : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" className="px-3" onClick={() => void refresh()}>
                  <RefreshCcw className="h-4 w-4" />
                </Button>
                <Button variant="secondary" className="px-3" onClick={exportCsv}>
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={filters.marketId ?? ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, marketId: e.target.value || undefined }))}
                placeholder="marketId"
              />
              <Input
                type="date"
                value={filters.date ?? ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, date: e.target.value || undefined }))}
              />
              <Select value={filters.service ?? "ALL"} onChange={(e) => setFilters((prev) => ({ ...prev, service: e.target.value as AdminFilters["service"] }))}>
                {roleOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
              <Select value={filters.module ?? "ALL"} onChange={(e) => setFilters((prev) => ({ ...prev, module: e.target.value as AdminFilters["module"] }))}>
                {moduleOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
              <Select value={filters.status ?? "ALL"} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value as AdminFilters["status"] }))}>
                {statusOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
              <Select value={settings.marketId} onChange={(e) => setFilters((prev) => ({ ...prev, marketId: e.target.value }))}>
                {["nzeng-ayong", "akanda", "owendo"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card><p className="text-xs text-white/70">Total visiteurs (rapports verrouillés)</p><p className="mt-2 text-lg font-black text-white">{kpis.totalVisiteurs}</p></Card>
            <Card><p className="text-xs text-white/70">Total ventes</p><p className="mt-2 text-lg font-black text-white">{currencyFcfa(kpis.totalVentes)}</p></Card>
            <Card><p className="text-xs text-white/70">Incidents</p><p className="mt-2 text-lg font-black text-white">{kpis.nbIncidents}</p></Card>
            <Card><p className="text-xs text-white/70">Conformité QHSE</p><p className="mt-2 text-lg font-black text-white">{kpis.tauxConformiteQhse}%</p></Card>
            <Card><p className="text-xs text-white/70">Rapports soumis</p><p className="mt-2 text-lg font-black text-white">{kpis.nbRapportsSoumis}</p></Card>
            <Card><p className="text-xs text-white/70">Rapports verrouillés</p><p className="mt-2 text-lg font-black text-white">{kpis.nbRapportsVerrouilles}</p></Card>
          </div>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Derniers enregistrements</h3>
              <span className="text-xs text-white/70">{loading ? "Chargement..." : `${records.length} élément(s)`}</span>
            </div>
            <div className="space-y-2">
              {records.slice(0, 50).map((row) => {
                const moduleTitle = MODULES.find((m) => m.recordModule === row.module)?.titre ?? row.module;
                return (
                  <div key={`${row.id}:${row.version}`} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{moduleTitle}</p>
                      <span className="rounded-full border border-white/10 bg-white/10 px-2 py-1 text-[10px] font-semibold">
                        {row.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/70">
                      {row.marketId} · {row.serviceRole} · v{row.version}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">{formatDateFr(row.updatedAt)}</p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs text-lime-200">Voir détail (lecture seule)</summary>
                      <pre className="mt-2 max-h-44 overflow-auto rounded-xl bg-black/40 p-2 text-[10px] text-white/80">
                        {JSON.stringify(row.payload, null, 2)}
                      </pre>
                    </details>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </MobileShell>
    </RequireAccess>
  );
}

