import { AdminFilters, AdminKpis, QhseChecklistPayload, RecordModule, UnifiedRecord } from "@/lib/types";

type RecordRowServer = UnifiedRecord & { pk: string };
type TemplateServer = {
  id: string;
  marketId: string;
  name: string;
  updatedAt: number;
  sections: unknown;
};

type Store = {
  records: Map<string, RecordRowServer>;
  templates: Map<string, TemplateServer>;
};

declare global {
  // eslint-disable-next-line no-var
  var __saegMockBackend: Store | undefined;
}

function getStore(): Store {
  if (!globalThis.__saegMockBackend) {
    globalThis.__saegMockBackend = {
      records: new Map(),
      templates: new Map()
    };
  }
  return globalThis.__saegMockBackend;
}

export function backendMode() {
  const hasSupabase =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  return hasSupabase ? "supabase_not_implemented" : "mock_memory";
}

function immutable(status: UnifiedRecord["status"]) {
  return status === "SUBMITTED" || status === "LOCKED";
}

export function pushRecordsToMock(rows: RecordRowServer[]) {
  const store = getStore();
  const okIds: string[] = [];
  const errors: Array<{ id: string; pk: string; reason: string }> = [];

  for (const row of rows) {
    const existing = store.records.get(row.pk);
    if (!existing) {
      store.records.set(row.pk, { ...row, syncedAt: Date.now() });
      okIds.push(row.pk);
      continue;
    }
    if (immutable(existing.status)) {
      errors.push({ id: row.id, pk: row.pk, reason: "Enregistrement immuable (soumis/verrouillé)" });
      continue;
    }
    store.records.set(row.pk, { ...existing, ...row, syncedAt: Date.now() });
    okIds.push(row.pk);
  }

  return { okIds, errors };
}

export function pullRecordsFromMock({
  since = 0,
  filters
}: {
  since?: number;
  filters?: Partial<AdminFilters>;
}) {
  const store = getStore();
  let rows = [...store.records.values()].filter((r) => r.updatedAt >= since);
  if (filters?.marketId) rows = rows.filter((r) => r.marketId === filters.marketId);
  if (filters?.module && filters.module !== "ALL") rows = rows.filter((r) => r.module === filters.module);
  if (filters?.status && filters.status !== "ALL") rows = rows.filter((r) => r.status === filters.status);
  if (filters?.service && filters.service !== "ALL") rows = rows.filter((r) => r.serviceRole === filters.service);
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}

function latest(rows: RecordRowServer[]) {
  const byId = new Map<string, RecordRowServer>();
  for (const row of rows) {
    const current = byId.get(row.id);
    if (!current || row.version > current.version || row.updatedAt > current.updatedAt) {
      byId.set(row.id, row);
    }
  }
  return [...byId.values()];
}

export function buildAdminSummaryFromMock(filters: Partial<AdminFilters> = {}) {
  const rows = pullRecordsFromMock({ since: 0, filters });
  const latestRows = latest(rows);

  let totalVisiteurs = 0;
  let totalVentes = 0;
  let nbIncidents = 0;
  let nbRapportsSoumis = 0;
  let nbRapportsVerrouilles = 0;
  let qhseCriticalTotal = 0;
  let qhseCriticalOk = 0;

  for (const row of latestRows) {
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
      const items = payload.sections.flatMap((s) => s.items).filter((i) => i.enabled !== false);
      const criticalItems = items.filter((i) => i.severity === "critique" || i.severity === "bloquant");
      qhseCriticalTotal += criticalItems.length;
      qhseCriticalOk += criticalItems.filter((i) => i.checked).length;
    }
  }

  const kpis: AdminKpis = {
    totalVisiteurs,
    totalVentes,
    nbIncidents,
    tauxConformiteQhse: qhseCriticalTotal ? Math.round((qhseCriticalOk / qhseCriticalTotal) * 100) : 0,
    nbRapportsSoumis,
    nbRapportsVerrouilles
  };

  return {
    mode: backendMode(),
    kpis,
    records: latestRows.slice(0, 100)
  };
}

