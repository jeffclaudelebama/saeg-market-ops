import { ReactNode, forwardRef, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full rounded-2xl border border-white/30 bg-white/85 px-4 py-3 text-sm text-slate-900 shadow-soft outline-none placeholder:text-slate-400 focus:border-saeg-green focus:ring-2 focus:ring-saeg-green/20 dark:border-white/10 dark:bg-black/35 dark:text-white";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(base, className)} {...props} />
);
Input.displayName = "Input";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => <select ref={ref} className={cn(base, className)} {...props} />
);
Select.displayName = "Select";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(base, "min-h-24", className)} {...props} />
);
Textarea.displayName = "Textarea";

export function Field({
  label,
  hint,
  error,
  children
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-white text-shadow">{label}</span>
        {hint ? <span className="text-xs text-white/80">{hint}</span> : null}
      </div>
      {children}
      {error ? <p className="text-xs font-medium text-rose-200">{error}</p> : null}
    </label>
  );
}
