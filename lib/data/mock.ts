import {
  AppSettings,
  ChecklistSection,
  LogisticsStep,
  ModuleSlug,
  QhseTemplate
} from "@/lib/types";

const baseModules = [
  "installation",
  "qhse",
  "logistique",
  "charte-vendeurs",
  "securite-incidents",
  "parcours-client",
  "avis-client",
  "rapport-fin-journee",
  "contacts-urgence",
  "planning",
  "parametres"
] as const satisfies ModuleSlug[];

export const defaultSettings: AppSettings = {
  marcheNom: "Marché Éphémère SAEG - Libreville",
  date: new Date().toISOString().slice(0, 10),
  lieu: "Esplanade SAEG, Libreville",
  marketId: "nzeng-ayong",
  theme: "systeme",
  activeModules: Object.fromEntries(baseModules.map((slug) => [slug, true])) as AppSettings["activeModules"]
};

export const qhseSectionsTemplateBase: ChecklistSection[] = [
  {
    id: "hygiene-stands",
    title: "A) Hygiène des stands",
    icon: "Hand",
    items: [
      { id: "surface-propre", label: "Surface propre avant ouverture", severity: "critique", checked: false, enabled: true },
      { id: "materiel-propre", label: "Ustensiles nettoyés", severity: "normal", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "chaine-froid-viande",
    title: "B) Chaîne du froid / viande",
    icon: "Thermometer",
    warning: "Blocage vente produits frais si température non conforme.",
    items: [
      { id: "thermo-ok", label: "Thermomètre fonctionnel", severity: "bloquant", checked: false, enabled: true },
      { id: "produits-frais", label: "Produits frais < 4°C", severity: "bloquant", checked: false, enabled: true },
      { id: "glaciere-ok", label: "Glacière fermée / saine", severity: "critique", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "dechets",
    title: "C) Gestion déchets",
    icon: "Recycle",
    items: [
      { id: "poubelles-id", label: "Poubelles identifiées", severity: "normal", checked: false, enabled: true },
      { id: "sacs", label: "Sacs de rechange disponibles", severity: "normal", checked: false, enabled: true },
      { id: "dechets-sol", label: "Aucun déchet organique au sol", severity: "critique", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "eau-lavage-mains",
    title: "D) Eau / lavage mains",
    icon: "Droplets",
    items: [
      { id: "gel-dispo", label: "Gel hydroalcoolique disponible", severity: "critique", checked: false, enabled: true },
      { id: "point-eau", label: "Point d’eau disponible", severity: "normal", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "controle-vendeurs",
    title: "E) Contrôle vendeurs (badges, charte)",
    icon: "BadgeCheck",
    items: [
      { id: "badges-visibles", label: "Badges vendeurs visibles", severity: "critique", checked: false, enabled: true },
      { id: "charte-signee", label: "Charte vendeurs acceptée", severity: "normal", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "zone-preparation",
    title: "F) Zone préparation / découpe",
    icon: "UtensilsCrossed",
    items: [
      { id: "planche-propre", label: "Surface de découpe propre", severity: "critique", checked: false, enabled: true },
      { id: "separation-cru-cuit", label: "Séparation cru / cuit", severity: "bloquant", checked: false, enabled: true }
    ],
    observation: ""
  },
  {
    id: "securite-alimentaire",
    title: "G) Sécurité alimentaire (températures, stockage)",
    icon: "ShieldCheck",
    items: [
      { id: "stockage-hauteur", label: "Stockage hors sol", severity: "critique", checked: false, enabled: true },
      { id: "emballage-intact", label: "Emballages intacts", severity: "normal", checked: false, enabled: true }
    ],
    observation: ""
  }
];

export const defaultQhseSections: ChecklistSection[] = qhseSectionsTemplateBase.map((section) => ({
  ...section,
  items: section.items.map((item) => ({ ...item }))
}));

export const defaultQhseTemplates: QhseTemplate[] = [
  {
    id: "nzeng-ayong",
    marketId: "nzeng-ayong",
    name: "Template Nzeng-Ayong",
    updatedAt: Date.now(),
    sections: defaultQhseSections.map((section) => ({
      ...section,
      items: section.items.map((item) => ({ ...item }))
    }))
  },
  {
    id: "akanda",
    marketId: "akanda",
    name: "Template Akanda",
    updatedAt: Date.now(),
    sections: defaultQhseSections.map((section) => ({
      ...section,
      items: section.items.map((item) => ({ ...item, enabled: item.id !== "point-eau" }))
    }))
  },
  {
    id: "owendo",
    marketId: "owendo",
    name: "Template Owendo",
    updatedAt: Date.now(),
    sections: defaultQhseSections.map((section) => ({
      ...section,
      items: section.items.map((item) => ({ ...item }))
    }))
  }
];

export const defaultLogisticsSteps: LogisticsStep[] = [
  { id: "arrivee-camions", title: "Arrivée camions", time: "05:30", status: "en_attente" },
  { id: "installation-stands", title: "Installation stands", time: "06:30", status: "en_attente" },
  { id: "zone-public", title: "Zone interdite public", time: "07:15", status: "en_attente" },
  { id: "validation-superviseur", title: "Validation superviseur", time: "08:00", status: "en_attente" }
];

export const planningSteps = [
  { id: "brief", label: "Brief équipes", time: "05:15", active: true },
  { id: "signaletique", label: "Pose signalétique", time: "05:45", active: true },
  { id: "controle-elec", label: "Contrôle alimentation électrique", time: "06:00", active: true },
  { id: "stands", label: "Montage stands", time: "06:30", active: true },
  { id: "debut-accueil", label: "Ouverture public", time: "08:00", active: true },
  { id: "checkpoint-midi", label: "Checkpoint midi", time: "12:30", active: false },
  { id: "fermeture", label: "Fermeture marché", time: "18:00", active: true }
];

export const emergencyContacts = [
  { id: "pompiers", label: "Pompiers", phone: "+24101180000", note: "Urgence incendie" },
  { id: "samu", label: "SAMU", phone: "+24101180001", note: "Urgence médicale" },
  { id: "police", label: "Police", phone: "+24101180002", note: "Sécurité publique" },
  { id: "coordo-saeg", label: "Coordination SAEG", phone: "+24107440000", note: "Superviseur terrain" }
];

export const reportChartMock = [
  { name: "Lun", visiteurs: 220, ventes: 320000 },
  { name: "Mar", visiteurs: 300, ventes: 410000 },
  { name: "Mer", visiteurs: 270, ventes: 380000 },
  { name: "Jeu", visiteurs: 340, ventes: 530000 },
  { name: "Ven", visiteurs: 420, ventes: 690000 }
];
