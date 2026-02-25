"use client";

import { create } from "zustand";
import { uid } from "@/lib/utils";

export type ToastKind = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  message: string;
  kind: ToastKind;
};

type UiState = {
  toasts: ToastItem[];
  pushToast: (message: string, kind?: ToastKind) => void;
  removeToast: (id: string) => void;
};

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  pushToast: (message, kind = "info") => {
    const toast = { id: uid("toast"), message, kind };
    set((state) => ({ toasts: [...state.toasts, toast] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== toast.id) })), 2600);
    }
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
}));
