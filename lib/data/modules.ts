import { ModuleDefinition } from "@/lib/types";

export const MODULES: ModuleDefinition[] = [
  {
    slug: "installation",
    titre: "Installation",
    description: "Montage du marché et plan zones",
    icon: "Hammer",
    departmentColor: "var(--dept-logistics)",
    badgeText: "4 zones",
    writeRoles: ["LOGISTIQUE", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "qhse",
    titre: "QHSE",
    description: "Protocoles et conformité",
    icon: "ShieldCheck",
    departmentColor: "var(--dept-qhse)",
    badgeText: "Critiques",
    recordModule: "qhse",
    writeRoles: ["QHSE", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "logistique",
    titre: "Logistique",
    description: "Timeline terrain",
    icon: "Truck",
    departmentColor: "var(--dept-logistics)",
    badgeText: "3 étapes",
    recordModule: "logistique",
    writeRoles: ["LOGISTIQUE", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "charte-vendeurs",
    titre: "Charte Vendeurs",
    description: "Règles et sanctions",
    icon: "ScrollText",
    departmentColor: "var(--dept-admin)",
    badgeText: "À signer"
  },
  {
    slug: "securite-incidents",
    titre: "Sécurité & Incidents",
    description: "Déclaration et historique",
    icon: "ShieldAlert",
    departmentColor: "var(--dept-security)",
    badgeText: "Urgent",
    recordModule: "incidents",
    writeRoles: ["SECURITE", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "parcours-client",
    titre: "Parcours Client",
    description: "Flux et signalétique",
    icon: "Route",
    departmentColor: "var(--dept-admin)",
    badgeText: "6 points"
  },
  {
    slug: "avis-client",
    titre: "Avis Client",
    description: "Satisfaction visiteurs",
    icon: "MessageCircleHeart",
    departmentColor: "var(--dept-admin)",
    badgeText: "Staff",
    recordModule: "avis",
    writeRoles: ["STAFF", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "rapport-fin-journee",
    titre: "Rapport Fin de Journée",
    description: "KPI + export PDF",
    icon: "FileBarChart2",
    departmentColor: "var(--dept-admin)",
    badgeText: "Rapport",
    recordModule: "rapport",
    writeRoles: ["VENTES", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "contacts-urgence",
    titre: "Contacts d'Urgence",
    description: "Appels rapides",
    icon: "PhoneCall",
    departmentColor: "var(--dept-security)",
    badgeText: "1 clic"
  },
  {
    slug: "planning",
    titre: "Planning",
    description: "Étapes et horaires",
    icon: "CalendarClock",
    departmentColor: "var(--dept-logistics)",
    badgeText: "12 tâches",
    recordModule: "planning",
    writeRoles: ["LOGISTIQUE", "ADMIN", "SUPERVISEUR"]
  },
  {
    slug: "parametres",
    titre: "Paramètres",
    description: "Marché, modules et thème",
    icon: "Settings",
    departmentColor: "var(--dept-admin)",
    badgeText: "Local"
  }
];

export const MODULES_BY_SLUG = Object.fromEntries(
  MODULES.map((module) => [module.slug, module])
) as Record<(typeof MODULES)[number]["slug"], ModuleDefinition>;
