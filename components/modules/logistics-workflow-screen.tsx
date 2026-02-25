"use client";

import { useEffect, useState } from "react";
import { WorkflowPanel } from "@/components/modules/workflow-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Timeline } from "@/components/ui/timeline";
import {
  createNewVersionFromLatest,
  loadLogisticsRecord,
  lockLogisticsRecord,
  saveLogisticsSteps,
  submitLogisticsRecord
} from "@/lib/repositories";
import { useUiStore } from "@/lib/stores/ui-store";
import { LogisticsStep, UnifiedRecord } from "@/lib/types";

type LogisticsPayload = { steps: LogisticsStep[] };

export function LogisticsWorkflowScreen() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [record, setRecord] = useState<(UnifiedRecord<LogisticsPayload> & { pk: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    setRecord(await loadLogisticsRecord());
    setLoading(false);
  };

  useEffect(() => {
    void reload();
  }, []);

  const steps = record?.payload.steps ?? [];
  const readOnly = !record || record.status !== "DRAFT";

  const updateStatus = async (id: string, status: LogisticsStep["status"]) => {
    const updated = steps.map((step) => (step.id === id ? { ...step, status } : step));
    const saved = await saveLogisticsSteps(updated);
    setRecord(saved as UnifiedRecord<LogisticsPayload> & { pk: string });
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Timeline logistique</h3>
        <p className="text-xs text-white/70">Workflow immuable + verrouillage superviseur/admin</p>
      </Card>

      <WorkflowPanel
        module="logistique"
        record={record}
        onSaveDraft={() => pushToast("Brouillon logistique enregistré", "success")}
        onSubmit={async () => {
          await submitLogisticsRecord();
          pushToast("Logistique soumise", "success");
          await reload();
        }}
        onLock={async () => {
          await lockLogisticsRecord();
          pushToast("Logistique verrouillée", "success");
          await reload();
        }}
        onNewVersion={async () => {
          if (!record) return;
          await createNewVersionFromLatest({ latest: record, serviceRole: "LOGISTIQUE" });
          pushToast("Nouvelle version logistique créée", "success");
          await reload();
        }}
      />

      {loading ? <Card><p className="text-sm text-white/70">Chargement timeline...</p></Card> : <Timeline steps={steps} />}
      <div className="space-y-2">
        {steps.map((step) => (
          <Card key={`${step.id}-actions`} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">{step.title}</p>
              <span className="text-xs text-white/70">{step.time}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" disabled={readOnly || step.status === "en_cours"} onClick={() => void updateStatus(step.id, "en_cours")}>
                Démarrer étape
              </Button>
              <Button disabled={readOnly || step.status === "valide"} onClick={() => void updateStatus(step.id, "valide")}>
                Marquer validé
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
