import { CheckCircle2, Clock3, PlayCircle } from "lucide-react";
import { LogisticsStep } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusUi = {
  en_attente: { label: "En attente", icon: Clock3, className: "text-white/70 border-white/15 bg-white/5" },
  en_cours: { label: "En cours", icon: PlayCircle, className: "text-amber-100 border-amber-300/25 bg-amber-500/20" },
  valide: { label: "Validé", icon: CheckCircle2, className: "text-lime-100 border-lime-300/20 bg-lime-500/20" }
} as const;

export function Timeline({ steps }: { steps: LogisticsStep[] }) {
  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const ui = statusUi[step.status];
        const Icon = ui.icon;
        return (
          <div key={step.id} className="relative rounded-3xl border border-white/10 bg-black/20 p-4 backdrop-blur">
            {index < steps.length - 1 ? (
              <div className="absolute bottom-[-14px] left-7 top-[52px] w-px bg-white/15" />
            ) : null}
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 ring-2 ring-white/10">
                <span className="text-xs font-bold">{index + 1}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold">{step.title}</h4>
                  <span className="text-xs text-white/70">{step.time}</span>
                </div>
                <div className={cn("mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs", ui.className)}>
                  <Icon className="h-3.5 w-3.5" />
                  <span>{ui.label}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
