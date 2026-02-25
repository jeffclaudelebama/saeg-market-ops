"use client";

import Dexie, { type Table } from "dexie";
import {
  EndOfDayReport,
  IncidentRecord,
  QhseTemplate,
  UnifiedRecord
} from "@/lib/types";

export type ChecklistDoc = {
  id: string;
  sections: string;
  updatedAt: string;
  synced: boolean;
};

export type TimelineDoc = {
  id: string;
  steps: string;
  updatedAt: string;
  synced: boolean;
};

export type PlanningDoc = {
  id: string;
  items: string;
  updatedAt: string;
};

export type RecordRow = UnifiedRecord & {
  pk: string;
};

export type TemplateRow = QhseTemplate & {
  syncStatus: "pending" | "synced" | "error";
  syncedAt?: number;
  syncError?: string;
};

class SaegOpsDb extends Dexie {
  checklists!: Table<ChecklistDoc, string>;
  timelines!: Table<TimelineDoc, string>;
  incidents!: Table<IncidentRecord, number>;
  reports!: Table<EndOfDayReport, number>;
  planning!: Table<PlanningDoc, string>;
  flags!: Table<{ key: string; value: string }, string>;

  records!: Table<RecordRow, string>;
  qhseTemplates!: Table<TemplateRow, string>;
  meta!: Table<{ key: string; value: string }, string>;

  constructor() {
    super("saeg-market-ops");

    this.version(1).stores({
      checklists: "id, updatedAt, synced",
      timelines: "id, updatedAt, synced",
      incidents: "++id, createdAt, synced, notified",
      reports: "++id, createdAt, synced",
      planning: "id, updatedAt",
      flags: "key"
    });

    this.version(2)
      .stores({
        checklists: "id, updatedAt, synced",
        timelines: "id, updatedAt, synced",
        incidents: "++id, createdAt, synced, notified",
        reports: "++id, createdAt, synced",
        planning: "id, updatedAt",
        flags: "key",
        records: "&pk, id, marketId, module, status, serviceRole, updatedAt, syncStatus",
        qhseTemplates: "&id, marketId, updatedAt, syncStatus",
        meta: "key"
      })
      .upgrade(async (tx) => {
        const records = tx.table("records");
        const meta = tx.table("meta");
        const already = await records.count();
        if (already > 0) return;

        const now = Date.now();
        const deviceId = `device-migrated-${Math.random().toString(36).slice(2, 8)}`;
        await meta.put({ key: "deviceId", value: deviceId });

        const legacyChecklist = await tx.table("checklists").get("qhse");
        if (legacyChecklist?.sections) {
          await records.put({
            pk: "mig-qhse:v1",
            id: "mig-qhse",
            marketId: "nzeng-ayong",
            module: "qhse",
            serviceRole: "QHSE",
            status: "DRAFT",
            version: 1,
            createdAt: now,
            updatedAt: new Date(legacyChecklist.updatedAt).getTime() || now,
            payload: { templateId: "nzeng-ayong", finalValidation: false, sections: JSON.parse(legacyChecklist.sections) },
            deviceId,
            syncStatus: legacyChecklist.synced ? "synced" : "pending"
          });
        }

        const legacyTimeline = await tx.table("timelines").get("logistique");
        if (legacyTimeline?.steps) {
          await records.put({
            pk: "mig-logistique:v1",
            id: "mig-logistique",
            marketId: "nzeng-ayong",
            module: "logistique",
            serviceRole: "LOGISTIQUE",
            status: "DRAFT",
            version: 1,
            createdAt: now,
            updatedAt: new Date(legacyTimeline.updatedAt).getTime() || now,
            payload: { steps: JSON.parse(legacyTimeline.steps) },
            deviceId,
            syncStatus: legacyTimeline.synced ? "synced" : "pending"
          });
        }

        const legacyReports = await tx.table("reports").toArray();
        for (const r of legacyReports as EndOfDayReport[]) {
          const id = `mig-report-${r.id ?? Math.random().toString(36).slice(2, 8)}`;
          const createdAt = r.createdAt ? new Date(r.createdAt).getTime() : now;
          await records.put({
            pk: `${id}:v1`,
            id,
            marketId: "nzeng-ayong",
            module: "rapport",
            serviceRole: "VENTES",
            status: "DRAFT",
            version: 1,
            createdAt,
            updatedAt: createdAt,
            payload: {
              visiteurs: r.visiteurs ?? 0,
              ventes: r.ventesEstimees ?? 0,
              estimationVentes: r.ventesEstimees ?? 0,
              observations: r.observations ?? "",
              photoName: r.photoName
            },
            deviceId,
            syncStatus: r.synced ? "synced" : "pending"
          });
        }

        const legacyIncidents = await tx.table("incidents").toArray();
        for (const i of legacyIncidents as IncidentRecord[]) {
          const id = `mig-incident-${i.id ?? Math.random().toString(36).slice(2, 8)}`;
          const createdAt = i.createdAt ? new Date(i.createdAt).getTime() : now;
          await records.put({
            pk: `${id}:v1`,
            id,
            marketId: "nzeng-ayong",
            module: "incidents",
            serviceRole: "SECURITE",
            status: "SUBMITTED",
            version: 1,
            createdAt,
            updatedAt: createdAt,
            submittedAt: createdAt,
            payload: {
              type: i.type,
              description: i.description,
              photoName: i.photoName,
              notified: i.notified
            },
            deviceId,
            syncStatus: i.synced ? "synced" : "pending"
          });
        }
      });
  }
}

export const db = typeof window !== "undefined" ? new SaegOpsDb() : (null as unknown as SaegOpsDb);

export const dbAvailable = () => typeof window !== "undefined" && typeof indexedDB !== "undefined";

