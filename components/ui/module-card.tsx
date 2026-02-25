"use client";

import Link from "next/link";
import { Eye, Pencil } from "lucide-react";
import { resolveIcon } from "@/lib/icons";
import { ModuleDefinition } from "@/lib/types";
import { can } from "@/lib/rbac";
import { useSessionStore } from "@/lib/stores/session-store";

export function ModuleCard({ module }: { module: ModuleDefinition }) {
  const Icon = resolveIcon(module.icon);
  const user = useSessionStore((s) => s.user);
  const href =
    module.slug === "parametres"
      ? "/settings"
      : module.slug === "rapport-fin-journee"
        ? "/report/end-of-day"
        : `/modules/${module.slug}`;
  const writable =
    module.recordModule && user
      ? can({ role: user.role, action: "createDraft", module: module.recordModule })
      : module.slug !== "parametres";

  return (
    <Link href={href} className="glass group block rounded-3xl p-4 shadow-soft transition duration-200 active:scale-[0.99]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${module.departmentColor}22`, color: module.departmentColor }}
        >
          <Icon className="h-5 w-5" />
        </div>
        {module.badgeText ? (
          <span className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/90">
            {module.badgeText}
          </span>
        ) : null}
      </div>
      <h3 className="text-sm font-bold text-white">{module.titre}</h3>
      <p className="mt-1 text-xs text-white/70">{module.description}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] text-white/60">
          {module.writeRoles?.length ? `Rôle: ${module.writeRoles.join(" / ")}` : "Lecture / utilitaire"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-1 text-[10px] font-semibold text-white/90">
          {writable ? <Pencil className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          {writable ? "Édition" : "Lecture seule"}
        </span>
      </div>
    </Link>
  );
}
