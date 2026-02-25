"use client";

import { PropsWithChildren, useEffect } from "react";
import { useSettingsStore } from "@/lib/stores/settings-store";

export function ThemeProvider({ children }: PropsWithChildren) {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = theme === "sombre" || (theme === "systeme" && systemDark);
    root.classList.toggle("dark", dark);
  }, [theme]);

  return <>{children}</>;
}
