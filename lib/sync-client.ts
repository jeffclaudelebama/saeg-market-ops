"use client";

import { getDeviceId, getPendingRecords, markRecordsSyncResult } from "@/lib/repositories";
import { useSessionStore } from "@/lib/stores/session-store";
import { AdminFilters, UnifiedRecord } from "@/lib/types";

export type SyncResult = {
  mode: string;
  okIds: string[];
  errors: Array<{ id: string; pk: string; reason: string }>;
  skipped?: number;
};

export async function pushPendingRecordsToBackend() {
  const pending = await getPendingRecords();
  if (pending.length === 0) {
    return { mode: "none", okIds: [], errors: [] } satisfies SyncResult;
  }

  const user = useSessionStore.getState().user;
  if (!navigator.onLine) {
    return {
      mode: "offline",
      okIds: [],
      errors: pending.map((r) => ({ id: r.id, pk: r.pk, reason: "Hors ligne" }))
    } satisfies SyncResult;
  }

  const deviceId = await getDeviceId();

  try {
    const response = await fetch("/api/sync/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(user?.role ? { "x-saeg-role": user.role } : {})
      },
      body: JSON.stringify({
        deviceId,
        userId: user?.id,
        role: user?.role,
        records: pending
      })
    });

    if (!response.ok) {
      const message = `HTTP ${response.status}`;
      await markRecordsSyncResult({
        okPks: [],
        errors: pending.map((r) => ({ pk: r.pk, reason: message }))
      });
      return { mode: "api_error", okIds: [], errors: pending.map((r) => ({ id: r.id, pk: r.pk, reason: message })) };
    }

    const result = (await response.json()) as SyncResult;
    await markRecordsSyncResult({
      okPks: result.okIds,
      errors: result.errors.map((e) => ({ pk: e.pk, reason: e.reason }))
    });
    return result;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Erreur réseau";
    await markRecordsSyncResult({
      okPks: [],
      errors: pending.map((r) => ({ pk: r.pk, reason }))
    });
    return { mode: "network_error", okIds: [], errors: pending.map((r) => ({ id: r.id, pk: r.pk, reason })) };
  }
}

export async function pullRecordsFromBackend(since = 0, filters: Partial<AdminFilters> = {}) {
  const user = useSessionStore.getState().user;
  const params = new URLSearchParams();
  if (since) params.set("since", String(since));
  if (filters.marketId) params.set("marketId", filters.marketId);
  if (filters.module && filters.module !== "ALL") params.set("module", filters.module);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.service && filters.service !== "ALL") params.set("service", filters.service);
  const response = await fetch(`/api/sync/pull?${params.toString()}`, {
    headers: user?.role ? { "x-saeg-role": user.role } : {}
  });
  if (!response.ok) {
    throw new Error(`Pull sync HTTP ${response.status}`);
  }
  return (await response.json()) as { mode: string; records: Array<UnifiedRecord & { pk: string }> };
}

export async function fetchAdminGlobal(filters: Partial<AdminFilters> = {}) {
  const user = useSessionStore.getState().user;
  const params = new URLSearchParams();
  if (filters.marketId) params.set("marketId", filters.marketId);
  if (filters.date) params.set("date", filters.date);
  if (filters.service && filters.service !== "ALL") params.set("service", filters.service);
  if (filters.module && filters.module !== "ALL") params.set("module", filters.module);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  const response = await fetch(`/api/admin/global?${params.toString()}`, {
    headers: user?.role ? { "x-saeg-role": user.role } : {}
  });
  if (!response.ok) {
    throw new Error(`Admin global HTTP ${response.status}`);
  }
  return response.json();
}

