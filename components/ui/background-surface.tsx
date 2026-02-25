import { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

export function BackgroundSurface({
  image = "/images/stitch/guide-terrain-cover.png",
  className,
  children
}: PropsWithChildren<{ image?: string; className?: string }>) {
  return (
    <div className={cn("relative min-h-dvh overflow-hidden", className)}>
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center blur-[2px]"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--overlay-soft),var(--overlay-strong))]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
