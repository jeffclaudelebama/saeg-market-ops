"use client";

import { AlertTriangle, Camera, Check, ChevronDown, ShieldAlert } from "lucide-react";
import { ChecklistSection } from "@/lib/types";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Input, Textarea } from "@/components/ui/input";

type Props = {
  sections: ChecklistSection[];
  readOnly?: boolean;
  onToggle: (sectionId: string, itemId: string) => void;
  onSectionCollapseToggle?: (sectionId: string) => void;
  onItemCommentChange?: (sectionId: string, itemId: string, commentaire: string) => void;
  onItemPhotoChange?: (sectionId: string, itemId: string, photoName: string) => void;
  onSectionObservationChange?: (sectionId: string, observation: string) => void;
};

const severityUi = {
  normal: { label: "Normal", className: "text-white/70 border-white/15 bg-white/5" },
  critique: { label: "Critique", className: "text-amber-100 border-amber-300/20 bg-amber-500/15" },
  bloquant: { label: "Bloquant", className: "text-rose-100 border-rose-300/20 bg-rose-500/15" }
} as const;

export function Checklist({
  sections,
  readOnly = false,
  onToggle,
  onSectionCollapseToggle,
  onItemCommentChange,
  onItemPhotoChange,
  onSectionObservationChange
}: Props) {
  const enabledItems = sections.flatMap((s) => s.items.filter((i) => i.enabled !== false));
  const total = enabledItems.length;
  const checked = enabledItems.filter((i) => i.checked).length;
  const progress = total > 0 ? (checked / total) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="glass rounded-3xl p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-white">Progression conformité globale</span>
          <span className="font-bold text-lime-200">{Math.round(progress)}%</span>
        </div>
        <ProgressBar value={progress} />
      </div>

      {sections.map((section, index) => {
        const sectionItems = section.items.filter((i) => i.enabled !== false);
        const sectionChecked = sectionItems.filter((i) => i.checked).length;
        const sectionProgress = sectionItems.length ? Math.round((sectionChecked / sectionItems.length) * 100) : 0;
        const collapsed = !!section.collapsed;

        return (
          <div key={section.id} className="glass rounded-3xl p-4">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2"
              onClick={() => onSectionCollapseToggle?.(section.id)}
            >
              <div className="flex items-center gap-2 text-left">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-saeg-green text-xs font-bold">
                  {index + 1}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{section.title}</h3>
                  <p className="text-[11px] text-white/70">{sectionProgress}% · {sectionChecked}/{sectionItems.length}</p>
                </div>
              </div>
              <ChevronDown className={`h-4 w-4 transition ${collapsed ? "" : "rotate-180"}`} />
            </button>

            {!collapsed && (
              <div className="mt-3 space-y-3">
                <ProgressBar value={sectionProgress} />

                <div className="space-y-2">
                  {sectionItems.map((item) => {
                    const severity = item.severity ?? "normal";
                    const ui = severityUi[severity];
                    return (
                      <div key={item.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={readOnly}
                            onClick={() => onToggle(section.id, item.id)}
                            className="flex flex-1 items-center gap-2 text-left disabled:cursor-not-allowed"
                          >
                            {severity === "bloquant" ? (
                              <ShieldAlert className="h-4 w-4 text-rose-200" />
                            ) : severity === "critique" ? (
                              <AlertTriangle className="h-4 w-4 text-amber-200" />
                            ) : null}
                            <span className="text-sm text-white">{item.label}</span>
                          </button>
                          <div className="flex items-center gap-2">
                            <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${ui.className}`}>
                              {ui.label}
                            </span>
                            <button
                              type="button"
                              disabled={readOnly}
                              onClick={() => onToggle(section.id, item.id)}
                              className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                                item.checked
                                  ? "border-lime-300 bg-lime-400 text-black"
                                  : "border-white/20 bg-white/5 text-white/70"
                              } disabled:cursor-not-allowed`}
                            >
                              {item.checked ? <Check className="h-4 w-4" /> : null}
                            </button>
                          </div>
                        </div>

                        <div className="mt-2 grid grid-cols-1 gap-2">
                          <Input
                            disabled={readOnly}
                            placeholder="Commentaire (optionnel)"
                            value={item.commentaire ?? ""}
                            onChange={(e) =>
                              onItemCommentChange?.(section.id, item.id, e.target.value)
                            }
                          />
                          <div className="flex items-center gap-2">
                            <Camera className="h-4 w-4 text-white/70" />
                            <Input
                              disabled={readOnly}
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                onItemPhotoChange?.(section.id, item.id, e.target.files?.[0]?.name ?? "")
                              }
                            />
                          </div>
                          {item.photoName ? (
                            <p className="text-[11px] text-white/70">Preuve: {item.photoName}</p>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Textarea
                  disabled={readOnly}
                  placeholder="Observation de section"
                  value={section.observation ?? ""}
                  onChange={(e) => onSectionObservationChange?.(section.id, e.target.value)}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

