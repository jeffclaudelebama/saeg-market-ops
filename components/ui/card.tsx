import { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type Props = PropsWithChildren<{
  className?: string;
  interactive?: boolean;
}>;

export function Card({ children, className, interactive = false }: Props) {
  return (
    <div
      className={cn(
        "glass rounded-3xl p-4 shadow-soft",
        interactive && "transition duration-200 ease-saeg active:scale-[0.99]",
        className
      )}
    >
      {children}
    </div>
  );
}
