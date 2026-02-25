"use client";

import { AdminFilters, AdminKpis, QhseChecklistPayload, UnifiedRecord } from "@/lib/types";

export function computeAdminKpisFromRecords(records: Array<UnifiedRecord & { pk?: string }>): AdminKpis {
  let totalVisiteurs = 0;
  let totalVentes = 0;
  let nbIncidents = 0;
  let nbRapportsSoumis = 0;
  let nbRapportsVerrouilles = 0;
  let qhseCriticalOk = 0;
  let qhseCriticalTotal = 0;

  for (const row of records) {
    if (row.module === "rapport") {
      const payload = row.payload as { visiteurs?: number; ventes?: number; estimationVentes?: number };
      if (row.status === "LOCKED") {
        totalVisiteurs += payload.visiteurs ?? 0;
        totalVentes += payload.ventes ?? payload.estimationVentes ?? 0;
      }
      if (row.status === "SUBMITTED") nbRapportsSoumis += 1;
      if (row.status === "LOCKED") nbRapportsVerrouilles += 1;
    }
    if (row.module === "incidents") nbIncidents += 1;
    if (row.module === "qhse") {
      const payload = row.payload as QhseChecklistPayload;
      const critical = payload.sections
        .flatMap((s) => s.items)
        .filter((i) => i.enabled !== false && (i.severity === "critique" || i.severity === "bloquant"));
      qhseCriticalTotal += critical.length;
      qhseCriticalOk += critical.filter((i) => i.checked).length;
    }
  }

  return {
    totalVisiteurs,
    totalVentes,
    nbIncidents,
    tauxConformiteQhse: qhseCriticalTotal ? Math.round((qhseCriticalOk / qhseCriticalTotal) * 100) : 0,
    nbRapportsSoumis,
    nbRapportsVerrouilles
  };
}

export function filterRecords<T extends UnifiedRecord>(records: T[], filters: Partial<AdminFilters>) {
  return records.filter((row) => {
    if (filters.marketId && row.marketId !== filters.marketId) return false;
    if (filters.module && filters.module !== "ALL" && row.module !== filters.module) return false;
    if (filters.status && filters.status !== "ALL" && row.status !== filters.status) return false;
    if (filters.service && filters.service !== "ALL" && row.serviceRole !== filters.service) return false;
    if (filters.date) {
      const iso = new Date(row.updatedAt).toISOString().slice(0, 10);
      if (iso !== filters.date) return false;
    }
    return true;
  });
}

export function exportRecordsCsv(records: Array<UnifiedRecord & { pk?: string }>) {
  const headers = ["id", "pk", "marketId", "module", "serviceRole", "status", "version", "updatedAt", "syncStatus"];
  const lines = [
    headers.join(","),
    ...records.map((row) =>
      [
        row.id,
        (row as { pk?: string }).pk ?? "",
        row.marketId,
        row.module,
        row.serviceRole,
        row.status,
        row.version,
        new Date(row.updatedAt).toISOString(),
        row.syncStatus
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    )
  ];
  return lines.join("\n");
}

