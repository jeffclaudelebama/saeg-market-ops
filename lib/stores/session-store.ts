"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SessionUser } from "@/lib/types";

type SessionState = {
  user: SessionUser | null;
  login: (user: SessionUser) => void;
  logout: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null })
    }),
    {
      name: "saeg-session",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (state) => {
        const s = state as { user?: Partial<SessionUser> | null } | undefined;
        if (!s?.user) return { user: null };
        return {
          user: {
            id: s.user.id ?? `user-${Math.random().toString(36).slice(2, 8)}`,
            nom: s.user.nom ?? "Utilisateur",
            role: s.user.role ?? "STAFF",
            pin: s.user.pin ?? "",
            connectedAt: s.user.connectedAt ?? new Date().toISOString(),
            deviceId: s.user.deviceId ?? `device-${Math.random().toString(36).slice(2, 8)}`
          }
        };
      }
    }
  )
);
