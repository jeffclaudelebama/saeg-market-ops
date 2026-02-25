"use client";

import { useEffect, useState } from "react";
import { WorkflowPanel } from "@/components/modules/workflow-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import {
  createNewVersionFromLatest,
  loadPlanningRecord,
  lockLatestRecord,
  savePlanning,
  submitLatestRecord
} from "@/lib/repositories";
import { useUiStore } from "@/lib/stores/ui-store";
import { PlanningItem, UnifiedRecord } from "@/lib/types";

type PlanningPayload = { items: PlanningItem[] };

export function PlanningWorkflowScreen() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [record, setRecord] = useState<(UnifiedRecord<PlanningPayload> & { pk: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    setRecord(await loadPlanningRecord());
    setLoading(false);
  };

  useEffect(() => {
    void reload();
  }, []);

  const items = record?.payload.items ?? [];
  const readOnly = !!record && record.status !== "DRAFT";

  const toggle = async (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, active: !item.active } : item));
    const saved = await savePlanning(updated);
    setRecord(saved as UnifiedRecord<PlanningPayload> & { pk: string });
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Planning opérationnel</h3>
        <p className="text-xs text-white/70">RBAC + workflow (Brouillon → Soumis → Verrouillé)</p>
      </Card>

      <WorkflowPanel
        module="planning"
        record={record}
        onSaveDraft={() => pushToast("Planning enregistré", "success")}
        onSubmit={async () => {
          await submitLatestRecord("planning");
          pushToast("Planning soumis", "success");
          await reload();
        }}
        onLock={async () => {
          await lockLatestRecord("planning");
          pushToast("Planning verrouillé", "success");
          await reload();
        }}
        onNewVersion={async () => {
          if (!record) return;
          await createNewVersionFromLatest({ latest: record, serviceRole: "LOGISTIQUE" });
          pushToast("Nouvelle version planning créée", "success");
          await reload();
        }}
      />

      {loading ? (
        <Card><p className="text-sm text-white/70">Chargement planning...</p></Card>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-white/70">{item.time}</p>
                </div>
                <Toggle compact checked={item.active} disabled={readOnly} onChange={() => void toggle(item.id)} />
              </div>
            </Card>
          ))}
        </div>
      )}
      <Button fullWidth disabled={readOnly} onClick={() => pushToast("Planning enregistré localement", "success")}>
        Enregistrer planning
      </Button>
    </div>
  );
}
