"use client";

import { Lock, Plus, Save, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { can, getRoleLabel, getStatusLabel } from "@/lib/rbac";
import { useSessionStore } from "@/lib/stores/session-store";
import { RecordModule, UnifiedRecord } from "@/lib/types";

export function WorkflowPanel({
  module,
  record,
  onSaveDraft,
  onSubmit,
  onLock,
  onNewVersion,
  disableSave
}: {
  module: RecordModule;
  record: (UnifiedRecord & { pk?: string }) | null;
  onSaveDraft?: () => void | Promise<void>;
  onSubmit?: () => void | Promise<void>;
  onLock?: () => void | Promise<void>;
  onNewVersion?: () => void | Promise<void>;
  disableSave?: boolean;
}) {
  const user = useSessionStore((s) => s.user);
  const status = record?.status ?? "DRAFT";
  const role = user?.role ?? null;

  const canSave = can({ role, action: "editDraft", module, recordStatus: status }) && !!onSaveDraft;
  const canSubmit = can({ role, action: "submit", module, recordStatus: status }) && !!onSubmit;
  const canLock = can({ role, action: "lock", module, recordStatus: status }) && !!onLock;
  const canVersion = can({ role, action: "createVersion", module }) && status !== "DRAFT" && !!onNewVersion;

  return (
    <div className="glass rounded-3xl p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white">
          Rôle: {getRoleLabel(role)}
        </span>
        <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white">
          État: {getStatusLabel(status)}
        </span>
        {record ? (
          <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white">
            Version: v{record.version}
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Button variant="secondary" disabled={!canSave || disableSave} onClick={() => void onSaveDraft?.()}>
          <Save className="h-4 w-4" />
          Brouillon
        </Button>
        <Button disabled={!canSubmit} onClick={() => void onSubmit?.()}>
          <Send className="h-4 w-4" />
          Soumettre
        </Button>
        <Button variant="secondary" disabled={!canLock} onClick={() => void onLock?.()}>
          <Lock className="h-4 w-4" />
          Verrouiller
        </Button>
        <Button variant="secondary" disabled={!canVersion} onClick={() => void onNewVersion?.()}>
          <Plus className="h-4 w-4" />
          Nouvelle v.
        </Button>
      </div>
      {(status === "SUBMITTED" || status === "LOCKED") && (
        <p className="mt-2 text-xs text-amber-100">
          Enregistrement en lecture seule. Utilisez “Nouvelle v.” pour corriger sans modifier l’historique.
        </p>
      )}
    </div>
  );
}

