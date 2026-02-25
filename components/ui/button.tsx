import { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "alert" | "disabled" | "icon" | "ghost";

type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
  variant?: Variant;
  fullWidth?: boolean;
};

const variantClasses: Record<Variant, string> = {
  primary: "bg-saeg-green text-white shadow-card hover:brightness-110 active:scale-[0.99]",
  secondary:
    "glass text-[color:var(--text)] hover:bg-white/95 dark:hover:bg-black/30 active:scale-[0.99]",
  alert: "bg-[color:var(--dept-security)] text-white shadow-card hover:brightness-105",
  disabled: "bg-gray-300 text-gray-500 cursor-not-allowed",
  icon: "glass text-[color:var(--text)] p-0 aspect-square",
  ghost: "bg-transparent text-white/90 hover:bg-white/10"
};

export function Button({
  children,
  className,
  variant = "primary",
  fullWidth,
  disabled,
  ...props
}: Props) {
  const effectiveVariant = disabled ? "disabled" : variant;
  return (
    <button
      className={cn(
        "touch-target inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 ease-saeg",
        fullWidth && "w-full",
        variantClasses[effectiveVariant],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
