import { PropsWithChildren } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { BackgroundSurface } from "@/components/ui/background-surface";
import { PageTransition } from "@/components/ui/page-transition";
import { cn } from "@/lib/utils";

type Props = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  backHref?: string;
  backgroundImage?: string;
  contentClassName?: string;
}>;

export function MobileShell({
  title,
  subtitle,
  backHref,
  backgroundImage,
  contentClassName,
  children
}: Props) {
  return (
    <BackgroundSurface image={backgroundImage}>
      <AppHeader title={title} subtitle={subtitle} backHref={backHref} />
      <PageTransition>
        <main className={cn("safe-bottom mx-auto w-full max-w-xl px-4 py-4 text-white", contentClassName)}>{children}</main>
      </PageTransition>
      <BottomNav />
    </BackgroundSurface>
  );
}
