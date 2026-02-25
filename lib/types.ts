export type AppRole =
  | "ADMIN"
  | "SUPERVISEUR"
  | "QHSE"
  | "LOGISTIQUE"
  | "VENTES"
  | "SECURITE"
  | "STAFF";

export type UserRole = AppRole;

export type SessionUser = {
  id: string;
  nom: string;
  role: AppRole;
  pin: string;
  connectedAt: string;
  deviceId: string;
};

export type ModuleSlug =
  | "installation"
  | "qhse"
  | "logistique"
  | "charte-vendeurs"
  | "securite-incidents"
  | "parcours-client"
  | "avis-client"
  | "rapport-fin-journee"
  | "contacts-urgence"
  | "planning"
  | "parametres";

export type RecordModule =
  | "qhse"
  | "qhse_template"
  | "logistique"
  | "incidents"
  | "rapport"
  | "avis"
  | "planning";

export type ModuleDefinition = {
  slug: ModuleSlug;
  titre: string;
  description: string;
  icon: string;
  departmentColor: string;
  badgeText?: string;
  recordModule?: RecordModule;
  writeRoles?: AppRole[];
};

export type WorkflowStatus = "DRAFT" | "SUBMITTED" | "LOCKED";
export type RecordSyncStatus = "pending" | "synced" | "error";

export type UnifiedRecord<TPayload = unknown> = {
  id: string;
  marketId: string;
  module: RecordModule;
  serviceRole: AppRole;
  status: WorkflowStatus;
  version: number;
  createdAt: number;
  updatedAt: number;
  submittedAt?: number;
  lockedAt?: number;
  payload: TPayload;
  deviceId: string;
  syncStatus: RecordSyncStatus;
  syncedAt?: number;
  syncError?: string;
};

export type ChecklistItemSeverity = "normal" | "critique" | "bloquant";

export type ChecklistItem = {
  id: string;
  label: string;
  severity?: ChecklistItemSeverity;
  checked: boolean;
  photoName?: string;
  commentaire?: string;
  enabled?: boolean;
};

export type ChecklistSection = {
  id: string;
  title: string;
  icon: string;
  items: ChecklistItem[];
  warning?: string;
  observation?: string;
  collapsed?: boolean;
};

export type QhseChecklistPayload = {
  templateId: string;
  finalValidation: boolean;
  sections: ChecklistSection[];
};

export type QhseTemplate = {
  id: string;
  marketId: string;
  name: string;
  updatedAt: number;
  sections: ChecklistSection[];
};

export type LogisticsStep = {
  id: string;
  title: string;
  time: string;
  status: "en_attente" | "en_cours" | "valide";
};

export type LogisticsPayload = {
  steps: LogisticsStep[];
};

export type IncidentPayload = {
  type: string;
  description: string;
  photoName?: string;
  notified: boolean;
};

export type IncidentRecord = {
  id?: number;
  createdAt: string;
  type: string;
  description: string;
  photoName?: string;
  notified: boolean;
  synced: boolean;
};

export type EndOfDayPayload = {
  visiteurs: number;
  ventes: number;
  estimationVentes?: number;
  observations: string;
  photoName?: string;
};

export type EndOfDayReport = {
  id?: number;
  createdAt: string;
  visiteurs: number;
  ventesEstimees: number;
  observations: string;
  photoName?: string;
  synced: boolean;
};

export type CustomerFeedbackPayload = {
  note: 1 | 2 | 3 | 4 | 5;
  aime: string;
  ameliorer: string;
  produitRecherche?: string;
  consentementContact: boolean;
  telephone?: string;
  submittedAt: number;
};

export type PlanningItem = {
  id: string;
  label: string;
  time: string;
  active: boolean;
};

export type PlanningPayload = {
  items: PlanningItem[];
};

export type MarketDescriptor = {
  id: string;
  name: string;
  date: string;
  location: string;
};

export type AppSettings = {
  marcheNom: string;
  date: string;
  lieu: string;
  marketId: string;
  theme: "clair" | "sombre" | "systeme";
  activeModules: Record<ModuleSlug, boolean>;
};

export type PermissionAction =
  | "createDraft"
  | "editDraft"
  | "submit"
  | "lock"
  | "viewAdminDashboard"
  | "manageSettings"
  | "createVersion"
  | "view";

export type AdminKpis = {
  totalVisiteurs: number;
  totalVentes: number;
  nbIncidents: number;
  tauxConformiteQhse: number;
  nbRapportsSoumis: number;
  nbRapportsVerrouilles: number;
};

export type AdminFilters = {
  marketId?: string;
  date?: string;
  service?: AppRole | "ALL";
  module?: RecordModule | "ALL";
  status?: WorkflowStatus | "ALL";
};

