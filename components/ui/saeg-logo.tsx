import { cn } from "@/lib/utils";

type Props = {
  compact?: boolean;
  className?: string;
};

export function SaegLogo({ compact = false, className }: Props) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white/90 shadow-soft ring-1 ring-white/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,#c5ff67_0%,#2fd06f_35%,#05621f_100%)]" />
        <div className="absolute inset-[5px] rounded-lg border-2 border-white/70" />
        <div className="absolute left-[10px] top-[8px] h-5 w-4 rotate-[-12deg] rounded-[100%_0_100%_0] bg-white/85" />
        <div className="absolute bottom-[8px] left-[8px] h-1.5 w-24 -rotate-6 rounded-full bg-white/80" />
        <div className="absolute bottom-[12px] left-[7px] h-1 w-24 -rotate-6 rounded-full bg-[#0d6f2a]" />
      </div>
      {!compact && (
        <div className="text-white">
          <p className="text-sm font-extrabold tracking-wide text-shadow">SAEG</p>
          <p className="text-[11px] text-white/85 text-shadow">Marchés Éphémères</p>
        </div>
      )}
    </div>
  );
}
