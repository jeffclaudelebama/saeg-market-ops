"use client";

import { useEffect, useMemo, useState } from "react";
import { Checklist } from "@/components/ui/checklist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WorkflowPanel } from "@/components/modules/workflow-panel";
import {
  createNewQhseVersion,
  loadQhseRecord,
  lockQhseRecord,
  saveQhseRecordPayload,
  setQhseFinalValidation,
  submitQhseRecord
} from "@/lib/repositories";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useUiStore } from "@/lib/stores/ui-store";
import { ChecklistSection, QhseChecklistPayload, UnifiedRecord } from "@/lib/types";

function qhseStats(payload: QhseChecklistPayload) {
  const items = payload.sections.flatMap((s) => s.items).filter((i) => i.enabled !== false);
  const bloquants = items.filter((i) => i.severity === "bloquant");
  const bloquantsPending = bloquants.filter((i) => !i.checked).length;
  const checked = items.filter((i) => i.checked).length;
  return {
    total: items.length,
    checked,
    progress: items.length ? Math.round((checked / items.length) * 100) : 0,
    bloquantsPending
  };
}

export function QhseWorkflowScreen() {
  const marketId = useSettingsStore((s) => s.marketId);
  const pushToast = useUiStore((s) => s.pushToast);
  const [record, setRecord] = useState<(UnifiedRecord<QhseChecklistPayload> & { pk: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    setRecord(await loadQhseRecord(marketId));
    setLoading(false);
  };

  useEffect(() => {
    void reload();
  }, [marketId]);

  const payload = record?.payload;
  const stats = useMemo(() => (payload ? qhseStats(payload) : { total: 0, checked: 0, progress: 0, bloquantsPending: 0 }), [payload]);
  const readOnly = record ? record.status !== "DRAFT" : true;

  const updateSections = async (nextSections: ChecklistSection[]) => {
    if (!record || readOnly) return;
    const nextPayload: QhseChecklistPayload = { ...record.payload, sections: nextSections };
    const saved = await saveQhseRecordPayload(nextPayload, marketId);
    setRecord(saved);
  };

  const patchSections = async (mutator: (sections: ChecklistSection[]) => ChecklistSection[]) => {
    if (!record) return;
    const next = mutator(record.payload.sections.map((s) => ({ ...s, items: s.items.map((i) => ({ ...i })) })));
    await updateSections(next);
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Checklist QHSE étendue (phase 1.5)</h3>
        <p className="mt-1 text-xs text-white/70">
          Multi-sections, items critiques/bloquants, workflow immuable et sync offline.
        </p>
        {payload ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold">
              Template: {payload.templateId}
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold">
              Progression: {stats.progress}%
            </span>
            <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${stats.bloquantsPending ? "bg-rose-500/20 text-rose-100" : "bg-lime-500/20 text-lime-100"}`}>
              Bloquants restants: {stats.bloquantsPending}
            </span>
          </div>
        ) : null}
      </Card>

      <WorkflowPanel
        module="qhse"
        record={record}
        onSaveDraft={() => pushToast("Brouillon QHSE déjà sauvegardé localement", "success")}
        onSubmit={async () => {
          if (!record) return;
          if (stats.bloquantsPending > 0 || !record.payload.finalValidation) {
            pushToast("Validation finale QHSE impossible: items bloquants ou validation finale non cochée", "error");
            return;
          }
          await submitQhseRecord();
          pushToast("QHSE soumis", "success");
          await reload();
        }}
        onLock={async () => {
          await lockQhseRecord();
          pushToast("QHSE verrouillé", "success");
          await reload();
        }}
        onNewVersion={async () => {
          await createNewQhseVersion();
          pushToast("Nouvelle version QHSE créée", "success");
          await reload();
        }}
      />

      {loading || !payload ? (
        <Card><p className="text-sm text-white/70">Chargement checklist...</p></Card>
      ) : (
        <>
          <Checklist
            sections={payload.sections}
            readOnly={readOnly}
            onToggle={(sectionId, itemId) =>
              void patchSections((sections) =>
                sections.map((section) =>
                  section.id !== sectionId
                    ? section
                    : {
                        ...section,
                        items: section.items.map((item) =>
                          item.id === itemId ? { ...item, checked: !item.checked } : item
                        )
                      }
                )
              )
            }
            onSectionCollapseToggle={(sectionId) =>
              void patchSections((sections) =>
                sections.map((section) =>
                  section.id === sectionId ? { ...section, collapsed: !section.collapsed } : section
                )
              )
            }
            onItemCommentChange={(sectionId, itemId, commentaire) =>
              void patchSections((sections) =>
                sections.map((section) =>
                  section.id !== sectionId
                    ? section
                    : {
                        ...section,
                        items: section.items.map((item) =>
                          item.id === itemId ? { ...item, commentaire } : item
                        )
                      }
                )
              )
            }
            onItemPhotoChange={(sectionId, itemId, photoName) =>
              void patchSections((sections) =>
                sections.map((section) =>
                  section.id !== sectionId
                    ? section
                    : {
                        ...section,
                        items: section.items.map((item) =>
                          item.id === itemId ? { ...item, photoName } : item
                        )
                      }
                )
              )
            }
            onSectionObservationChange={(sectionId, observation) =>
              void patchSections((sections) =>
                sections.map((section) =>
                  section.id === sectionId ? { ...section, observation } : section
                )
              )
            }
          />

          <Card>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-white">Validation finale QHSE</p>
                <p className="text-xs text-white/70">Obligatoire avant soumission</p>
              </div>
              <Button
                variant={payload.finalValidation ? "primary" : "secondary"}
                disabled={readOnly || stats.bloquantsPending > 0}
                onClick={async () => {
                  const next = !payload.finalValidation;
                  const saved = await setQhseFinalValidation(next);
                  setRecord(saved as UnifiedRecord<QhseChecklistPayload> & { pk: string });
                  pushToast(next ? "Validation finale activée" : "Validation finale retirée", "info");
                }}
              >
                {payload.finalValidation ? "Validé" : "Valider"}
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
