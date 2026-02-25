"use client";

import { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { can } from "@/lib/rbac";
import { useSessionStore } from "@/lib/stores/session-store";
import { PermissionAction, RecordModule, WorkflowStatus } from "@/lib/types";

type Props = {
  action: PermissionAction;
  module?: RecordModule;
  recordStatus?: WorkflowStatus;
  children: ReactNode;
  fallback?: ReactNode;
};

export function RequireAccess({ action, module, recordStatus, children, fallback }: Props) {
  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const allowed = can({ role: user?.role, action, module, recordStatus });

  useEffect(() => {
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (!allowed) router.replace("/unauthorized");
  }, [allowed, router, user]);

  if (!user) return fallback ?? null;
  if (!allowed) return fallback ?? null;
  return <>{children}</>;
}
