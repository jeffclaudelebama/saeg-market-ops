"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BackgroundSurface } from "@/components/ui/background-surface";
import { Loader } from "@/components/ui/loader";
import { SaegLogo } from "@/components/ui/saeg-logo";
import { useSessionStore } from "@/lib/stores/session-store";

export default function SplashPage() {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      router.replace(user ? "/dashboard" : "/auth");
    }, 1300);
    return () => window.clearTimeout(timeout);
  }, [router, user]);

  return (
    <BackgroundSurface image="/images/stitch/guide-terrain-cover.png">
      <main className="flex min-h-dvh items-center justify-center px-6">
        <div className="w-full max-w-sm space-y-6 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28 }}>
            <div className="mx-auto w-fit rounded-[28px] glass p-5 shadow-card">
              <SaegLogo compact className="justify-center" />
            </div>
          </motion.div>
          <motion.div
            className="glass rounded-3xl p-5 text-left"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.28 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime-200">Société d'Agriculture et d'Élevage du Gabon</p>
            <h1 className="mt-3 text-3xl font-black leading-tight text-white">
              SAEG <span className="text-lime-200">MARKET OPS</span>
            </h1>
            <p className="mt-2 text-sm text-white/75">Marchés Éphémères · Manuel opérationnel mobile</p>
          </motion.div>
          <Loader label="Initialisation de l’application..." />
        </div>
      </main>
    </BackgroundSurface>
  );
}
