"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { defaultSettings } from "@/lib/data/mock";
import { AppSettings, ModuleSlug } from "@/lib/types";

type SettingsState = AppSettings & {
  setField: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  toggleModule: (slug: ModuleSlug) => void;
  resetSettings: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setField: (key, value) => set({ [key]: value } as Partial<SettingsState>),
      toggleModule: (slug) =>
        set((state) => ({
          activeModules: {
            ...state.activeModules,
            [slug]: !state.activeModules[slug]
          }
        })),
      resetSettings: () => set({ ...defaultSettings })
    }),
    {
      name: "saeg-settings",
      storage: createJSONStorage(() => localStorage)
    }
  )
);
