"use client";

import { useEffect, useRef } from "react";
import { pushPendingRecordsToBackend } from "@/lib/sync-client";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import { useSessionStore } from "@/lib/stores/session-store";
import { useUiStore } from "@/lib/stores/ui-store";

export function AutoSyncProvider() {
  const isOnline = useOnlineStatus();
  const user = useSessionStore((s) => s.user);
  const pushToast = useUiStore((s) => s.pushToast);
  const lastKey = useRef<string>("");

  useEffect(() => {
    if (!user || !isOnline) return;
    const key = `${user.id}:${user.connectedAt}`;
    if (lastKey.current === key) return;
    lastKey.current = key;

    void (async () => {
      pushToast("Synchronisation en cours...", "info");
      const result = await pushPendingRecordsToBackend();
      if (result.errors.length > 0) {
        pushToast(`Sync partielle: ${result.okIds.length} OK, ${result.errors.length} erreur(s)`, "error");
      } else {
        pushToast(`Synchronisation OK (${result.okIds.length})`, "success");
      }
    })();
  }, [isOnline, pushToast, user]);

  return null;
}

