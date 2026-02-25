"use client";

import { WifiOff } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -36, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -36, opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-x-4 top-3 z-50 mx-auto max-w-xl rounded-2xl border border-amber-300/30 bg-amber-500/90 px-3 py-2 text-sm font-semibold text-black shadow-card"
        >
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>Mode hors ligne: l’app utilise vos données locales.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
