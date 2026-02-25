import { cn } from "@/lib/utils";

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  compact?: boolean;
};

export function Toggle({ checked, onChange, label, disabled, compact = false }: Props) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-left transition",
        compact ? "w-auto px-2 py-1.5" : "w-full",
        checked
          ? "border-saeg-green/30 bg-saeg-green/10"
          : "border-white/20 bg-white/10",
        disabled && "opacity-60"
      )}
    >
      {label ? <span className="text-sm font-medium">{label}</span> : null}
      <span
        className={cn(
          "relative h-7 w-12 rounded-full transition",
          compact && "h-6 w-10",
          checked ? "bg-saeg-green" : "bg-white/30"
        )}
      >
        <span
          className={cn(
            "absolute top-1 h-5 w-5 rounded-full bg-white shadow transition",
            compact && "top-0.5 h-5 w-5",
            checked ? (compact ? "left-5" : "left-6") : "left-1"
          )}
        />
      </span>
    </button>
  );
}
