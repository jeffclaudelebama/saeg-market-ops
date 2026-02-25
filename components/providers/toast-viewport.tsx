"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useUiStore } from "@/lib/stores/ui-store";

export function ToastViewport() {
  const { toasts, removeToast } = useUiStore();

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-xl flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "error" ? XCircle : Info;
          return (
            <motion.button
              key={toast.id}
              onClick={() => removeToast(toast.id)}
              className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-black/75 px-4 py-3 text-left text-sm text-white shadow-card backdrop-blur"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
            >
              <Icon className="h-4 w-4" />
              <span>{toast.message}</span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
