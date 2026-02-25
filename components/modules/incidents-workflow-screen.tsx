"use client";

import { ArrowRight, PhoneCall, Siren } from "lucide-react";
import { useEffect, useState } from "react";
import { WorkflowPanel } from "@/components/modules/workflow-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import {
  createNewVersionFromLatest,
  getIncidents,
  getLatestRecordByModule,
  lockIncidentRecord,
  saveIncidentDraft,
  submitIncidentRecord
} from "@/lib/repositories";
import { useUiStore } from "@/lib/stores/ui-store";
import { IncidentPayload, IncidentRecord, UnifiedRecord } from "@/lib/types";
import { emergencyContacts } from "@/lib/data/mock";
import { formatDateFr } from "@/lib/utils";

export function IncidentsWorkflowScreen() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [history, setHistory] = useState<IncidentRecord[]>([]);
  const [record, setRecord] = useState<(UnifiedRecord<IncidentPayload> & { pk: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [items, latest] = await Promise.all([
      getIncidents(),
      getLatestRecordByModule<IncidentPayload>("incidents")
    ]);
    setHistory(items);
    setRecord(latest);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const payload: IncidentPayload = record?.payload ?? {
    type: "Sécurité",
    description: "",
    notified: false
  };
  const readOnly = !!record && record.status !== "DRAFT";

  const saveDraft = async (next: IncidentPayload) => {
    const saved = await saveIncidentDraft(next);
    setRecord(saved as UnifiedRecord<IncidentPayload> & { pk: string });
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-2 flex items-center gap-2">
          <Siren className="h-4 w-4 text-rose-200" />
          <h3 className="text-sm font-bold text-white">Sécurité & incidents</h3>
        </div>
        <p className="text-xs text-white/70">Déclaration offline, workflow soumis/verrouillé, historique synchronisable.</p>
      </Card>

      <WorkflowPanel
        module="incidents"
        record={record}
        onSaveDraft={() => saveDraft({ ...payload, notified: false })}
        onSubmit={async () => {
          if (!payload.description.trim()) {
            pushToast("Description requise", "error");
            return;
          }
          await saveDraft({ ...payload, notified: true });
          await submitIncidentRecord();
          pushToast("Incident soumis", "success");
          await load();
        }}
        onLock={async () => {
          await lockIncidentRecord();
          pushToast("Incident verrouillé", "success");
          await load();
        }}
        onNewVersion={async () => {
          if (!record) return;
          await createNewVersionFromLatest({ latest: record, serviceRole: "SECURITE" });
          pushToast("Nouvelle version incident créée", "success");
          await load();
        }}
      />

      <Card>
        <div className="space-y-3">
          <Field label="Type">
            <Select
              disabled={readOnly}
              value={payload.type}
              onChange={(e) => void saveDraft({ ...payload, type: e.target.value })}
            >
              <option>Sécurité</option>
              <option>Médical</option>
              <option>QHSE</option>
              <option>Technique</option>
              <option>Flux client</option>
            </Select>
          </Field>
          <Field label="Photo (placeholder)">
            <Input
              disabled={readOnly}
              type="file"
              accept="image/*"
              onChange={(e) => void saveDraft({ ...payload, photoName: e.target.files?.[0]?.name ?? payload.photoName })}
            />
          </Field>
          <Field label="Description">
            <Textarea
              disabled={readOnly}
              placeholder="Décrivez l’incident, la zone, les actions immédiates..."
              value={payload.description}
              onChange={(e) => void saveDraft({ ...payload, description: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <PhoneCall className="h-4 w-4 text-lime-200" />
          <h3 className="text-sm font-bold text-white">Contacts d’urgence (1 clic)</h3>
        </div>
        <div className="space-y-2">
          {emergencyContacts.map((contact) => (
            <a key={contact.id} href={`tel:${contact.phone}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-3">
              <div>
                <p className="text-sm font-semibold">{contact.label}</p>
                <p className="text-xs text-white/70">{contact.note}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-white/70" />
            </a>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-white">Historique incidents</h3>
        <div className="space-y-2">
          {loading ? (
            <p className="text-xs text-white/70">Chargement...</p>
          ) : history.length === 0 ? (
            <p className="text-xs text-white/70">Aucun incident enregistré.</p>
          ) : (
            history.map((item) => (
              <div key={item.id ?? item.createdAt} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{item.type}</span>
                  <span className={`rounded-full px-2 py-1 text-[10px] ${item.synced ? "bg-lime-500/20 text-lime-100" : "bg-amber-500/20 text-amber-100"}`}>
                    {item.synced ? "Envoyé" : "Local"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/80">{item.description}</p>
                <p className="mt-1 text-[11px] text-white/60">{formatDateFr(item.createdAt)}</p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
