"use client";

import { db, dbAvailable, type RecordRow, type TemplateRow } from "@/lib/db";
import {
  defaultLogisticsSteps,
  defaultQhseSections,
  defaultQhseTemplates,
  defaultSettings,
  planningSteps
} from "@/lib/data/mock";
import {
  ChecklistSection,
  CustomerFeedbackPayload,
  EndOfDayPayload,
  EndOfDayReport,
  IncidentPayload,
  IncidentRecord,
  LogisticsStep,
  PlanningItem,
  QhseChecklistPayload,
  QhseTemplate,
  RecordModule,
  RecordSyncStatus,
  UnifiedRecord,
  WorkflowStatus
} from "@/lib/types";

const LS_KEYS = {
  records: "saeg-records-v2",
  templates: "saeg-qhse-templates-v2",
  deviceId: "saeg-device-id"
} as const;

const ls = {
  get<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T) {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const now = () => Date.now();
const pk = (id: string, version: number) => `${id}:v${version}`;
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function randomId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 12)}`;
}

export async function getDeviceId() {
  if (!dbAvailable()) {
    const existing = ls.get<string | null>(LS_KEYS.deviceId, null);
    if (existing) return existing;
    const created = randomId("device");
    ls.set(LS_KEYS.deviceId, created);
    return created;
  }
  const meta = await db.meta.get("deviceId");
  if (meta?.value) return meta.value;
  const created = randomId("device");
  await db.meta.put({ key: "deviceId", value: created });
  return created;
}

async function getAllRecordRows(): Promise<RecordRow[]> {
  if (!dbAvailable()) return ls.get<RecordRow[]>(LS_KEYS.records, []);
  return db.records.toArray();
}

async function putRecordRow(row: RecordRow) {
  if (!dbAvailable()) {
    const rows = await getAllRecordRows();
    const next = rows.filter((r) => r.pk !== row.pk);
    next.push(row);
    ls.set(LS_KEYS.records, next);
    return;
  }
  await db.records.put(row);
}

async function bulkPutRecordRows(rows: RecordRow[]) {
  if (!dbAvailable()) {
    ls.set(LS_KEYS.records, rows);
    return;
  }
  await db.records.bulkPut(rows);
}

function latestVersions(rows: RecordRow[]) {
  const byId = new Map<string, RecordRow>();
  for (const row of rows) {
    const current = byId.get(row.id);
    if (!current || row.version > current.version || (row.version === current.version && row.updatedAt > current.updatedAt)) {
      byId.set(row.id, row);
    }
  }
  return [...byId.values()];
}

export type RecordFilters = {
  module?: RecordModule;
  marketId?: string;
  status?: WorkflowStatus;
  serviceRole?: UnifiedRecord["serviceRole"];
  syncStatus?: RecordSyncStatus;
};

export async function listUnifiedRecords(filters: RecordFilters = {}) {
  let rows = await getAllRecordRows();
  rows = rows.filter((r) => {
    if (filters.module && r.module !== filters.module) return false;
    if (filters.marketId && r.marketId !== filters.marketId) return false;
    if (filters.status && r.status !== filters.status) return false;
    if (filters.serviceRole && r.serviceRole !== filters.serviceRole) return false;
    if (filters.syncStatus && r.syncStatus !== filters.syncStatus) return false;
    return true;
  });
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function listLatestUnifiedRecords(filters: RecordFilters = {}) {
  const rows = await listUnifiedRecords(filters);
  return latestVersions(rows).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getLatestRecordByModule<T = unknown>(module: RecordModule, marketId = defaultSettings.marketId) {
  const rows = await listLatestUnifiedRecords({ module, marketId });
  return (rows[0] as UnifiedRecord<T> & { pk: string }) ?? null;
}

export async function getRecordVersions<T = unknown>(id: string) {
  const rows = (await getAllRecordRows()).filter((r) => r.id === id).sort((a, b) => b.version - a.version);
  return rows as (UnifiedRecord<T> & { pk: string })[];
}

export async function createDraftRecord<TPayload>({
  module,
  serviceRole,
  marketId = defaultSettings.marketId,
  payload
}: {
  module: RecordModule;
  serviceRole: UnifiedRecord["serviceRole"];
  marketId?: string;
  payload: TPayload;
}) {
  const ts = now();
  const deviceId = await getDeviceId();
  const id = randomId(module);
  const row: RecordRow = {
    pk: pk(id, 1),
    id,
    marketId,
    module,
    serviceRole,
    status: "DRAFT",
    version: 1,
    createdAt: ts,
    updatedAt: ts,
    payload,
    deviceId,
    syncStatus: "pending"
  };
  await putRecordRow(row);
  return row as UnifiedRecord<TPayload> & { pk: string };
}

export async function upsertDraftLatestRecord<TPayload>({
  module,
  serviceRole,
  marketId = defaultSettings.marketId,
  payload,
  allowNewVersionFromImmutable = false
}: {
  module: RecordModule;
  serviceRole: UnifiedRecord["serviceRole"];
  marketId?: string;
  payload: TPayload;
  allowNewVersionFromImmutable?: boolean;
}) {
  const latest = await getLatestRecordByModule<TPayload>(module, marketId);
  if (!latest) {
    return createDraftRecord({ module, serviceRole, marketId, payload });
  }
  if (latest.status !== "DRAFT") {
    if (!allowNewVersionFromImmutable) return latest;
    return createNewVersionFromLatest({ latest, payload, serviceRole });
  }
  const updated: RecordRow = {
    ...(latest as RecordRow),
    payload,
    updatedAt: now(),
    syncStatus: "pending",
    syncError: undefined
  };
  await putRecordRow(updated);
  return updated as UnifiedRecord<TPayload> & { pk: string };
}

export async function submitLatestRecord(module: RecordModule, marketId = defaultSettings.marketId) {
  const latest = await getLatestRecordByModule(module, marketId);
  if (!latest || latest.status !== "DRAFT") return latest;
  const ts = now();
  const updated: RecordRow = {
    ...(latest as RecordRow),
    status: "SUBMITTED",
    updatedAt: ts,
    submittedAt: ts,
    syncStatus: "pending",
    syncError: undefined
  };
  await putRecordRow(updated);
  return updated;
}

export async function lockLatestRecord(module: RecordModule, marketId = defaultSettings.marketId) {
  const latest = await getLatestRecordByModule(module, marketId);
  if (!latest || latest.status !== "SUBMITTED") return latest;
  const ts = now();
  const updated: RecordRow = {
    ...(latest as RecordRow),
    status: "LOCKED",
    updatedAt: ts,
    lockedAt: ts,
    syncStatus: "pending",
    syncError: undefined
  };
  await putRecordRow(updated);
  return updated;
}

export async function createNewVersionFromLatest<TPayload>({
  latest,
  payload,
  serviceRole
}: {
  latest: UnifiedRecord<TPayload> & { pk: string };
  payload?: TPayload;
  serviceRole?: UnifiedRecord["serviceRole"];
}) {
  const ts = now();
  const deviceId = await getDeviceId();
  const row: RecordRow = {
    pk: pk(latest.id, latest.version + 1),
    id: latest.id,
    marketId: latest.marketId,
    module: latest.module,
    serviceRole: serviceRole ?? latest.serviceRole,
    status: "DRAFT",
    version: latest.version + 1,
    createdAt: latest.createdAt,
    updatedAt: ts,
    payload: clone((payload ?? latest.payload) as TPayload),
    deviceId,
    syncStatus: "pending"
  };
  await putRecordRow(row);
  return row as UnifiedRecord<TPayload> & { pk: string };
}

export async function markRecordsSyncResult({
  okPks,
  errors
}: {
  okPks: string[];
  errors: Array<{ pk: string; reason: string }>;
}) {
  const rows = await getAllRecordRows();
  const okSet = new Set(okPks);
  const errorMap = new Map(errors.map((e) => [e.pk, e.reason]));
  const ts = now();
  const next = rows.map((row) => {
    if (okSet.has(row.pk)) {
      return { ...row, syncStatus: "synced" as const, syncedAt: ts, syncError: undefined };
    }
    const reason = errorMap.get(row.pk);
    if (reason) {
      return { ...row, syncStatus: "error" as const, syncError: reason };
    }
    return row;
  });
  await bulkPutRecordRows(next);
}

export async function getPendingRecords() {
  return (await listUnifiedRecords({ syncStatus: "pending" })).map((row) => ({ ...row }));
}

export async function getErroredRecords() {
  return (await listUnifiedRecords({ syncStatus: "error" })).map((row) => ({ ...row }));
}

export async function markAllPendingSyncedLocal() {
  const rows = await getAllRecordRows();
  const ts = now();
  await bulkPutRecordRows(
    rows.map((r) =>
      r.syncStatus === "pending" || r.syncStatus === "error"
        ? { ...r, syncStatus: "synced", syncedAt: ts, syncError: undefined }
        : r
    )
  );
}

export async function loadQhseTemplates(marketId = defaultSettings.marketId): Promise<QhseTemplate[]> {
  if (!dbAvailable()) {
    const templates = ls.get<TemplateRow[]>(LS_KEYS.templates, []);
    if (templates.length === 0) {
      const seeded: TemplateRow[] = defaultQhseTemplates.map((t) => ({ ...t, syncStatus: "pending" }));
      ls.set(LS_KEYS.templates, seeded);
      return seeded.filter((t) => t.marketId === marketId);
    }
    return templates.filter((t) => t.marketId === marketId);
  }

  let rows = await db.qhseTemplates.where("marketId").equals(marketId).toArray();
  if (rows.length === 0) {
    const seed = defaultQhseTemplates
      .filter((t) => t.marketId === marketId)
      .map((t) => ({ ...t, syncStatus: "pending" as const }));
    if (seed.length > 0) {
      await db.qhseTemplates.bulkPut(seed);
      rows = seed;
    }
  }
  return rows;
}

export async function saveQhseTemplate(template: QhseTemplate) {
  const row: TemplateRow = { ...template, syncStatus: "pending" };
  if (!dbAvailable()) {
    const templates = ls.get<TemplateRow[]>(LS_KEYS.templates, []);
    const next = templates.filter((t) => t.id !== template.id);
    next.push(row);
    ls.set(LS_KEYS.templates, next);
    return row;
  }
  await db.qhseTemplates.put(row);
  return row;
}

export async function getPendingTemplates() {
  if (!dbAvailable()) {
    const rows = ls.get<TemplateRow[]>(LS_KEYS.templates, []);
    return rows.filter((t) => t.syncStatus !== "synced");
  }
  const rows = await db.qhseTemplates.toArray();
  return rows.filter((t) => t.syncStatus !== "synced");
}

export async function markTemplateSyncResult(okIds: string[], errors: Array<{ id: string; reason: string }>) {
  const errorMap = new Map(errors.map((e) => [e.id, e.reason]));
  const ts = now();
  if (!dbAvailable()) {
    const all = ls.get<TemplateRow[]>(LS_KEYS.templates, []);
    ls.set(
      LS_KEYS.templates,
      all.map((t) =>
        okIds.includes(t.id)
          ? { ...t, syncStatus: "synced", syncedAt: ts, syncError: undefined }
          : errorMap.has(t.id)
            ? { ...t, syncStatus: "error", syncError: errorMap.get(t.id) }
            : t
      )
    );
    return;
  }
  const all = await db.qhseTemplates.toArray();
  await db.qhseTemplates.bulkPut(
    all.map((t) =>
      okIds.includes(t.id)
        ? { ...t, syncStatus: "synced", syncedAt: ts, syncError: undefined }
        : errorMap.has(t.id)
          ? { ...t, syncStatus: "error", syncError: errorMap.get(t.id) }
          : t
    )
  );
}

function mapQhsePayloadFromSections(sections: ChecklistSection[]): QhseChecklistPayload {
  return {
    templateId: defaultSettings.marketId,
    finalValidation: false,
    sections
  };
}

export async function loadQhseRecord(marketId = defaultSettings.marketId) {
  const latest = await getLatestRecordByModule<QhseChecklistPayload>("qhse", marketId);
  if (latest) return latest;
  const templates = await loadQhseTemplates(marketId);
  const template = templates[0];
  return createDraftRecord<QhseChecklistPayload>({
    module: "qhse",
    serviceRole: "QHSE",
    marketId,
    payload: {
      templateId: template?.id ?? marketId,
      finalValidation: false,
      sections: clone(template?.sections ?? defaultQhseSections)
    }
  });
}

export async function saveQhseRecordPayload(payload: QhseChecklistPayload, marketId = defaultSettings.marketId) {
  return upsertDraftLatestRecord<QhseChecklistPayload>({
    module: "qhse",
    serviceRole: "QHSE",
    marketId,
    payload,
    allowNewVersionFromImmutable: true
  });
}

export async function loadQhseChecklist(): Promise<ChecklistSection[]> {
  const record = await loadQhseRecord();
  return record.payload.sections;
}

export async function saveQhseChecklist(sections: ChecklistSection[], _synced = false) {
  const latest = await loadQhseRecord();
  const payload: QhseChecklistPayload = {
    templateId: latest.payload.templateId ?? defaultSettings.marketId,
    finalValidation: latest.payload.finalValidation ?? false,
    sections
  };
  return saveQhseRecordPayload(payload);
}

export async function setQhseFinalValidation(value: boolean) {
  const latest = await loadQhseRecord();
  return saveQhseRecordPayload({ ...latest.payload, finalValidation: value });
}

export async function submitQhseRecord() {
  return submitLatestRecord("qhse");
}

export async function lockQhseRecord() {
  return lockLatestRecord("qhse");
}

export async function createNewQhseVersion() {
  const latest = await loadQhseRecord();
  return createNewVersionFromLatest<QhseChecklistPayload>({ latest, serviceRole: "QHSE" });
}

export async function loadLogisticsRecord() {
  const latest = await getLatestRecordByModule<{ steps: LogisticsStep[] }>("logistique");
  if (latest) return latest;
  return createDraftRecord({
    module: "logistique",
    serviceRole: "LOGISTIQUE",
    payload: { steps: clone(defaultLogisticsSteps) }
  });
}

export async function loadLogisticsSteps(): Promise<LogisticsStep[]> {
  return (await loadLogisticsRecord()).payload.steps;
}

export async function saveLogisticsSteps(steps: LogisticsStep[], _synced = false) {
  return upsertDraftLatestRecord<{ steps: LogisticsStep[] }>({
    module: "logistique",
    serviceRole: "LOGISTIQUE",
    payload: { steps },
    allowNewVersionFromImmutable: true
  });
}

export async function submitLogisticsRecord() {
  return submitLatestRecord("logistique");
}

export async function lockLogisticsRecord() {
  return lockLatestRecord("logistique");
}

export async function loadPlanningRecord() {
  const latest = await getLatestRecordByModule<{ items: PlanningItem[] }>("planning");
  if (latest) return latest;
  return createDraftRecord({
    module: "planning",
    serviceRole: "LOGISTIQUE",
    payload: { items: clone(planningSteps) }
  });
}

export async function loadPlanning() {
  return (await loadPlanningRecord()).payload.items;
}

export async function savePlanning(items: typeof planningSteps) {
  return upsertDraftLatestRecord<{ items: PlanningItem[] }>({
    module: "planning",
    serviceRole: "LOGISTIQUE",
    payload: { items },
    allowNewVersionFromImmutable: true
  });
}

export async function addIncident(record: IncidentRecord) {
  const payload: IncidentPayload = {
    type: record.type,
    description: record.description,
    photoName: record.photoName,
    notified: record.notified
  };
  await createDraftRecord({ module: "incidents", serviceRole: "SECURITE", payload });
  await submitLatestRecord("incidents");
}

export async function getIncidents() {
  const rows = await listLatestUnifiedRecords({ module: "incidents" });
  return rows.map((row) => ({
    id: Number.parseInt(row.pk.replace(/\D/g, "").slice(0, 8) || "0", 10),
    createdAt: new Date(row.createdAt).toISOString(),
    type: (row.payload as IncidentPayload).type,
    description: (row.payload as IncidentPayload).description,
    photoName: (row.payload as IncidentPayload).photoName,
    notified: (row.payload as IncidentPayload).notified,
    synced: row.syncStatus === "synced"
  })) as IncidentRecord[];
}

export async function saveIncidentDraft(payload: IncidentPayload) {
  return upsertDraftLatestRecord<IncidentPayload>({
    module: "incidents",
    serviceRole: "SECURITE",
    payload,
    allowNewVersionFromImmutable: true
  });
}

export async function submitIncidentRecord() {
  return submitLatestRecord("incidents");
}

export async function lockIncidentRecord() {
  return lockLatestRecord("incidents");
}

export async function addReport(report: EndOfDayReport) {
  const payload: EndOfDayPayload = {
    visiteurs: report.visiteurs,
    ventes: report.ventesEstimees,
    estimationVentes: report.ventesEstimees,
    observations: report.observations,
    photoName: report.photoName
  };
  await upsertDraftLatestRecord<EndOfDayPayload>({
    module: "rapport",
    serviceRole: "VENTES",
    payload,
    allowNewVersionFromImmutable: true
  });
}

export async function saveReportDraft(payload: EndOfDayPayload) {
  return upsertDraftLatestRecord<EndOfDayPayload>({
    module: "rapport",
    serviceRole: "VENTES",
    payload,
    allowNewVersionFromImmutable: true
  });
}

export async function submitReportRecord() {
  return submitLatestRecord("rapport");
}

export async function lockReportRecord() {
  return lockLatestRecord("rapport");
}

export async function getLatestReportRecord() {
  return getLatestRecordByModule<EndOfDayPayload>("rapport");
}

export async function getReports() {
  const rows = await listLatestUnifiedRecords({ module: "rapport" });
  return rows
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(
      (row) =>
        ({
          id: Number.parseInt(row.pk.replace(/\D/g, "").slice(0, 8) || "0", 10),
          createdAt: new Date(row.createdAt).toISOString(),
          visiteurs: (row.payload as EndOfDayPayload).visiteurs,
          ventesEstimees:
            (row.payload as EndOfDayPayload).ventes ??
            (row.payload as EndOfDayPayload).estimationVentes ??
            0,
          observations: (row.payload as EndOfDayPayload).observations,
          photoName: (row.payload as EndOfDayPayload).photoName,
          synced: row.syncStatus === "synced"
        }) satisfies EndOfDayReport
    );
}

export async function addCustomerFeedback(payload: CustomerFeedbackPayload) {
  await createDraftRecord<CustomerFeedbackPayload>({
    module: "avis",
    serviceRole: "STAFF",
    payload
  });
  await submitLatestRecord("avis");
}

export async function getCustomerFeedbackRecords() {
  return listLatestUnifiedRecords({ module: "avis" });
}

export async function simulateSyncAll() {
  await markAllPendingSyncedLocal();
  const records = await listLatestUnifiedRecords();
  return {
    incidents: records.filter((r) => r.module === "incidents").length,
    reports: records.filter((r) => r.module === "rapport").length,
    records: records.length
  };
}
