import { AppRole, PermissionAction, RecordModule, WorkflowStatus } from "@/lib/types";

type CanInput = {
  role?: AppRole | null;
  action: PermissionAction;
  module?: RecordModule;
  recordStatus?: WorkflowStatus;
};

const WRITE_BY_MODULE: Partial<Record<RecordModule, AppRole[]>> = {
  qhse: ["QHSE"],
  qhse_template: ["ADMIN"],
  logistique: ["LOGISTIQUE"],
  incidents: ["SECURITE"],
  rapport: ["VENTES"],
  avis: ["STAFF"],
  planning: ["LOGISTIQUE"]
};

const ADMIN_ROLES: AppRole[] = ["ADMIN", "SUPERVISEUR"];

export function isPrivilegedRole(role?: AppRole | null) {
  return !!role && ADMIN_ROLES.includes(role);
}

export function moduleWriteRoles(module?: RecordModule) {
  if (!module) return [];
  return WRITE_BY_MODULE[module] ?? [];
}

export function can({ role, action, module, recordStatus }: CanInput): boolean {
  if (!role) return false;

  if (action === "view") return true;
  if (action === "viewAdminDashboard") return isPrivilegedRole(role);
  if (action === "manageSettings") return role === "ADMIN";

  const privileged = isPrivilegedRole(role);
  const moduleAllowed = !!module && (privileged || moduleWriteRoles(module).includes(role));

  if (action === "createDraft") return moduleAllowed;
  if (action === "createVersion") return moduleAllowed;

  if (action === "editDraft") {
    return moduleAllowed && (recordStatus === undefined || recordStatus === "DRAFT");
  }

  if (action === "submit") {
    return moduleAllowed && (recordStatus === undefined || recordStatus === "DRAFT");
  }

  if (action === "lock") {
    return privileged && !!module && recordStatus === "SUBMITTED";
  }

  return false;
}

export function getRoleLabel(role?: AppRole | null) {
  const map: Record<AppRole, string> = {
    ADMIN: "Admin",
    SUPERVISEUR: "Superviseur",
    QHSE: "QHSE",
    LOGISTIQUE: "Logistique",
    VENTES: "Ventes",
    SECURITE: "Sécurité",
    STAFF: "Staff"
  };
  return role ? map[role] : "Invité";
}

export function getStatusLabel(status: WorkflowStatus) {
  const map: Record<WorkflowStatus, string> = {
    DRAFT: "Brouillon",
    SUBMITTED: "Soumis",
    LOCKED: "Verrouillé"
  };
  return map[status];
}

