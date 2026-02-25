"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PropsWithChildren } from "react";

export function BottomSheet({
  open,
  onClose,
  children
}: PropsWithChildren<{ open: boolean; onClose: () => void }>) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            aria-label="Fermer"
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl glass p-4 pb-[calc(16px+var(--safe-bottom))] shadow-card"
            initial={{ y: "100%" }}
            animate={{ y: 0, transition: { duration: 0.26, ease: "easeInOut" } }}
            exit={{ y: "100%", transition: { duration: 0.22, ease: "easeInOut" } }}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/30" />
            {children}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
