import { PropsWithChildren } from "react";
import { AutoSyncProvider } from "@/components/providers/auto-sync-provider";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { ServiceWorkerRegistrar } from "@/components/providers/sw-registrar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastViewport } from "@/components/providers/toast-viewport";

export function ClientProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <ServiceWorkerRegistrar />
      <AutoSyncProvider />
      <OfflineBanner />
      {children}
      <ToastViewport />
    </ThemeProvider>
  );
}
