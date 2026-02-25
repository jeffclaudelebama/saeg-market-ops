"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PropsWithChildren } from "react";

export function Modal({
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
            className="fixed inset-0 z-40 bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-4 top-24 z-50 rounded-3xl glass p-4 shadow-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.22 } }}
            exit={{ opacity: 0, y: 14, transition: { duration: 0.2 } }}
          >
            {children}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
