"use client";

import { jsPDF } from "jspdf";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  MapPinned,
  PhoneCall,
  ShieldAlert,
  Siren,
  TriangleAlert
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checklist } from "@/components/ui/checklist";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Timeline } from "@/components/ui/timeline";
import { Toggle } from "@/components/ui/toggle";
import { defaultLogisticsSteps, defaultQhseSections, emergencyContacts, planningSteps } from "@/lib/data/mock";
import { addIncident, getIncidents, loadLogisticsSteps, loadPlanning, loadQhseChecklist, saveLogisticsSteps, savePlanning, saveQhseChecklist } from "@/lib/repositories";
import { useUiStore } from "@/lib/stores/ui-store";
import { IncidentRecord, LogisticsStep, ModuleSlug, type ChecklistSection } from "@/lib/types";
import { formatDateFr } from "@/lib/utils";
import { CustomerFeedbackScreen } from "@/components/modules/customer-feedback-screen";
import { EndOfDayReportScreen } from "@/components/modules/end-of-day-report-screen";
import { IncidentsWorkflowScreen } from "@/components/modules/incidents-workflow-screen";
import { LogisticsWorkflowScreen } from "@/components/modules/logistics-workflow-screen";
import { PlanningWorkflowScreen } from "@/components/modules/planning-workflow-screen";
import { QhseWorkflowScreen } from "@/components/modules/qhse-workflow-screen";
import { SettingsPanel } from "@/components/modules/settings-panel";

function InstallationScreen() {
  const [showPlan, setShowPlan] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden p-0">
        <div className="relative h-48">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/stitch/market-installation.png" alt="Plan installation marché" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-4">
            <p className="text-sm font-semibold text-white">Plan terrain et zones opérationnelles</p>
            <p className="text-xs text-white/75">Logistique, flux piétons, DJ, stands, points sécurité</p>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-white">Zones</h3>
        <div className="space-y-2">
          {[
            ["Zone logistique", "Camions, stock temporaire", "Bleu"],
            ["Flux piétons", "Entrée, circulation, sortie", "Vert"],
            ["Zone DJ / Animation", "Scène et câblage", "Orange"],
            ["Stand accueil", "Information & caisse", "Vert SAEG"]
          ].map(([title, desc, badge]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-white/70">{desc}</p>
                </div>
                <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold">{badge}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button variant="secondary" onClick={() => setShowPlan(true)}>
            <Eye className="h-4 w-4" />
            Voir plan
          </Button>
          <Button variant="secondary" onClick={() => setShowChecklist(true)}>
            <ClipboardCheck className="h-4 w-4" />
            Checklist installation
          </Button>
          <Button onClick={() => pushToast("Zone validée localement", "success")}>
            <CheckCircle2 className="h-4 w-4" />
            Valider zone
          </Button>
        </div>
      </Card>

      <Modal open={showPlan} onClose={() => setShowPlan(false)}>
        <div className="space-y-3">
          <h3 className="text-sm font-bold">Aperçu du plan</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/stitch/market-installation.png" alt="Plan" className="w-full rounded-2xl object-cover" />
          <Button fullWidth onClick={() => setShowPlan(false)}>
            Fermer
          </Button>
        </div>
      </Modal>

      <BottomSheet open={showChecklist} onClose={() => setShowChecklist(false)}>
        <div className="space-y-3 text-[color:var(--text)]">
          <h3 className="text-base font-bold">Checklist Installation</h3>
          <div className="space-y-2">
            {["Barrières en place", "Câblage sécurisé", "Signalétique entrée/sortie", "Extincteur visible"].map((item) => (
              <div key={item} className="rounded-2xl border border-black/10 bg-white p-3 text-sm">
                {item}
              </div>
            ))}
          </div>
          <Button fullWidth onClick={() => setShowChecklist(false)}>
            Fermer la checklist
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

function QhseScreen() {
  const [sections, setSections] = useState<ChecklistSection[]>(defaultQhseSections);
  const [loading, setLoading] = useState(true);
  const [finalValidated, setFinalValidated] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    void (async () => {
      setSections(await loadQhseChecklist());
      setLoading(false);
    })();
  }, []);

  const criticalPending = sections
    .flatMap((section) => section.items)
    .filter((item) => (item.severity === "critique" || item.severity === "bloquant") && !item.checked).length;

  const toggleItem = async (sectionId: string, itemId: string) => {
    const updated = sections.map((section) =>
      section.id !== sectionId
        ? section
        : {
            ...section,
            items: section.items.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item
            )
          }
    );
    setSections(updated);
    await saveQhseChecklist(updated);
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Protocoles QHSE interactifs</h3>
        <p className="mt-1 text-xs text-white/70">
          Sauvegarde hors ligne active. Les points critiques bloquent la validation finale.
        </p>
        <div className="mt-3 rounded-2xl border border-amber-300/20 bg-amber-500/10 p-3 text-xs text-amber-100">
          {criticalPending > 0 ? (
            <>
              <p className="font-semibold uppercase tracking-wide">Alerte</p>
              <p>{criticalPending} point(s) critique(s) non validé(s).</p>
            </>
          ) : (
            <p>Tous les points critiques sont validés.</p>
          )}
        </div>
      </Card>

      {loading ? <Card><p className="text-sm text-white/70">Chargement checklist...</p></Card> : <Checklist sections={sections} onToggle={toggleItem} />}

      <Button
        fullWidth
        disabled={criticalPending > 0 || finalValidated}
        onClick={async () => {
          setFinalValidated(true);
          await saveQhseChecklist(sections);
          pushToast("Validation finale QHSE enregistrée", "success");
        }}
      >
        {finalValidated ? "Validation finale effectuée" : "Validation finale"}
      </Button>
    </div>
  );
}

function LogistiqueScreen() {
  const [steps, setSteps] = useState<LogisticsStep[]>(defaultLogisticsSteps);
  const [loading, setLoading] = useState(true);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    void (async () => {
      setSteps(await loadLogisticsSteps());
      setLoading(false);
    })();
  }, []);

  const updateStatus = async (id: string, status: LogisticsStep["status"]) => {
    const updated = steps.map((step) => (step.id === id ? { ...step, status } : step));
    setSteps(updated);
    await saveLogisticsSteps(updated);
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Timeline opérationnelle</h3>
        <p className="text-xs text-white/70">Étapes terrain sauvegardées offline</p>
      </Card>
      {loading ? <Card><p className="text-sm text-white/70">Chargement timeline...</p></Card> : <Timeline steps={steps} />}
      <div className="space-y-2">
        {steps.map((step) => (
          <Card key={`${step.id}-actions`} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">{step.title}</p>
              <span className="text-xs text-white/70">{step.time}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                disabled={step.status === "en_cours"}
                onClick={() => void updateStatus(step.id, "en_cours")}
              >
                Démarrer étape
              </Button>
              <Button
                disabled={step.status === "valide"}
                onClick={async () => {
                  await updateStatus(step.id, "valide");
                  pushToast(`Étape validée: ${step.title}`, "success");
                }}
              >
                Marquer validé
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function VendorCharterScreen() {
  const [accepted, setAccepted] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    const raw = localStorage.getItem("saeg-charte-accepted");
    setAccepted(raw === "true");
  }, []);

  const setAcceptedPersisted = (value: boolean) => {
    setAccepted(value);
    localStorage.setItem("saeg-charte-accepted", String(value));
  };

  const exportResume = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("SAEG - Résumé Charte Vendeurs", 14, 20);
    doc.setFontSize(11);
    doc.text("Obligations: badge, prix affichés, hygiène, horaires, produits conformes.", 14, 34);
    doc.text("Sanctions: avertissement, amende, exclusion en cas de récidive.", 14, 42);
    doc.text(`Statut lecture/acceptation: ${accepted ? "Acceptée" : "Non acceptée"}`, 14, 56);
    doc.save("saeg-charte-vendeurs-resume.pdf");
    pushToast("Résumé charte exporté (PDF)", "success");
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Obligations vendeurs</h3>
        <p className="text-xs text-white/70">Présentation claire, hygiène, conformité et accueil client.</p>
      </Card>
      <div className="space-y-2">
        {[
          ["Badge obligatoire", "Badge visible pendant toute la durée du marché."],
          ["Prix affichés", "Chaque produit doit être clairement étiqueté."],
          ["Produits conformes", "Produits validés par le comité SAEG uniquement."],
          ["Respect horaires", "Installation terminée avant ouverture."],
          ["Attitude professionnelle", "Courtoisie et hygiène irréprochables."]
        ].map(([title, desc]) => (
          <Card key={title}>
            <h4 className="text-sm font-semibold text-white">{title}</h4>
            <p className="mt-1 text-xs text-white/70">{desc}</p>
          </Card>
        ))}
      </div>
      <Card className="border border-rose-300/20 bg-rose-500/10">
        <div className="mb-2 flex items-center gap-2 text-rose-100">
          <ShieldAlert className="h-4 w-4" />
          <p className="text-sm font-bold">Sanctions</p>
        </div>
        <ul className="space-y-1 text-xs text-rose-50/90">
          <li>1. Avertissement verbal</li>
          <li>2. Amende 10.000 FCFA</li>
          <li>3. Exclusion du marché</li>
        </ul>
      </Card>
      <Card>
        <Toggle checked={accepted} onChange={setAcceptedPersisted} label="J’ai lu / accepté la charte (signature mock)" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button fullWidth onClick={() => pushToast(accepted ? "Charte déjà acceptée" : "Merci de cocher l’acceptation", accepted ? "success" : "info")}>
            Valider
          </Button>
          <Button variant="secondary" fullWidth onClick={exportResume}>
            Export résumé charte
          </Button>
        </div>
      </Card>
    </div>
  );
}

function SecurityIncidentsScreen() {
  const [type, setType] = useState("Sécurité");
  const [description, setDescription] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [history, setHistory] = useState<IncidentRecord[]>([]);
  const pushToast = useUiStore((s) => s.pushToast);

  const load = async () => setHistory(await getIncidents());

  useEffect(() => {
    void load();
  }, []);

  const submitIncident = async () => {
    if (!description.trim()) {
      pushToast("Description requise pour notifier", "error");
      return;
    }
    const record: IncidentRecord = {
      createdAt: new Date().toISOString(),
      type,
      description: description.trim(),
      photoName: photoName || undefined,
      notified: true,
      synced: false
    };
    await addIncident(record);
    setDescription("");
    setPhotoName("");
    pushToast("Incident notifié (simulation) et ajouté à l’historique", "success");
    await load();
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-2 flex items-center gap-2">
          <Siren className="h-4 w-4 text-rose-200" />
          <h3 className="text-sm font-bold text-white">Déclarer un incident</h3>
        </div>
        <div className="space-y-3">
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option>Sécurité</option>
              <option>Médical</option>
              <option>QHSE</option>
              <option>Technique</option>
              <option>Flux client</option>
            </Select>
          </Field>
          <Field label="Photo (placeholder)">
            <Input type="file" accept="image/*" onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "")} />
          </Field>
          <Field label="Description">
            <Textarea
              placeholder="Décrivez l’incident, la zone, les actions immédiates..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Button fullWidth onClick={submitIncident}>
            Notifier
          </Button>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <PhoneCall className="h-4 w-4 text-lime-200" />
          <h3 className="text-sm font-bold text-white">Contacts d’urgence (1 clic)</h3>
        </div>
        <div className="space-y-2">
          {emergencyContacts.map((contact) => (
            <a
              key={contact.id}
              href={`tel:${contact.phone}`}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 p-3"
            >
              <div>
                <p className="text-sm font-semibold">{contact.label}</p>
                <p className="text-xs text-white/70">{contact.note}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-white/70" />
            </a>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-white">Historique incidents</h3>
        <div className="space-y-2">
          {history.length === 0 ? (
            <p className="text-xs text-white/70">Aucun incident enregistré.</p>
          ) : (
            history.map((item) => (
              <div key={item.id ?? item.createdAt} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{item.type}</span>
                  <span className={`rounded-full px-2 py-1 text-[10px] ${item.synced ? "bg-lime-500/20 text-lime-100" : "bg-amber-500/20 text-amber-100"}`}>
                    {item.synced ? "Envoyé" : "Local"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/80">{item.description}</p>
                <p className="mt-1 text-[11px] text-white/60">{formatDateFr(item.createdAt)}</p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

function CustomerJourneyScreen() {
  const [open, setOpen] = useState(false);
  const steps = [
    "Entrée",
    "Point info",
    "Zone stands produits",
    "Caisse / Paiement",
    "Espace animation",
    "Sortie"
  ];
  const signaletique = [
    "Totem entrée principale",
    "Fléchage stands alimentaires",
    "Panneau caisse",
    "Pictogrammes sanitaires",
    "Sortie et zone de tri déchets"
  ];

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden p-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/stitch/customer-journey.png" alt="Référence parcours client" className="h-40 w-full object-cover" />
      </Card>
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <MapPinned className="h-4 w-4 text-lime-200" />
          <h3 className="text-sm font-bold text-white">Parcours client</h3>
        </div>
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
                {i + 1}
              </span>
              <span className="text-sm">{step}</span>
            </div>
          ))}
        </div>
        <Button className="mt-4" fullWidth onClick={() => setOpen(true)}>
          Afficher parcours
        </Button>
        <Link
          href="/modules/avis-client"
          className="touch-target mt-2 flex w-full items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
        >
          Accéder au formulaire Avis client
        </Link>
      </Card>
      <Card>
        <h3 className="mb-3 text-sm font-bold text-white">Points de signalétique</h3>
        <ul className="space-y-2 text-sm">
          {signaletique.map((item) => (
            <li key={item} className="rounded-2xl border border-white/10 bg-black/20 p-3">
              {item}
            </li>
          ))}
        </ul>
      </Card>
      <BottomSheet open={open} onClose={() => setOpen(false)}>
        <div className="space-y-3 text-[color:var(--text)]">
          <h3 className="text-base font-bold">Affichage du parcours</h3>
          <p className="text-sm text-slate-600">
            Vue mobile simplifiée du flux client. Utilisez la liste des étapes et la signalétique pour le déploiement terrain.
          </p>
          <div className="space-y-2">
            {steps.map((step, i) => (
              <div key={step} className="rounded-2xl border border-black/10 bg-white p-3 text-sm">
                {i + 1}. {step}
              </div>
            ))}
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

function ContactsUrgenceScreen() {
  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Contacts d’urgence</h3>
        <p className="text-xs text-white/70">Accès direct par lien téléphonique</p>
      </Card>
      <div className="space-y-2">
        {emergencyContacts.map((contact) => (
          <a
            key={contact.id}
            href={`tel:${contact.phone}`}
            className="glass block rounded-3xl p-4 shadow-soft"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-white">{contact.label}</p>
                <p className="text-xs text-white/70">{contact.note}</p>
                <p className="mt-1 text-xs text-lime-200">{contact.phone}</p>
              </div>
              <PhoneCall className="h-5 w-5 text-white/80" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function PlanningScreen() {
  const [items, setItems] = useState(planningSteps);
  const [loading, setLoading] = useState(true);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    void (async () => {
      setItems(await loadPlanning());
      setLoading(false);
    })();
  }, []);

  const toggle = async (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, active: !item.active } : item));
    setItems(updated);
    await savePlanning(updated);
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Planning opérationnel</h3>
        <p className="text-xs text-white/70">Activation/désactivation d’étapes (persisté localement)</p>
      </Card>
      {loading ? (
        <Card><p className="text-sm text-white/70">Chargement planning...</p></Card>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-white/70">{item.time}</p>
                </div>
                <Toggle compact checked={item.active} onChange={() => void toggle(item.id)} />
              </div>
            </Card>
          ))}
        </div>
      )}
      <Button fullWidth onClick={() => pushToast("Planning enregistré localement", "success")}>
        Enregistrer planning
      </Button>
    </div>
  );
}

function SecurityPlaceholder() {
  return (
    <Card>
      <div className="flex items-center gap-2 text-amber-100">
        <TriangleAlert className="h-4 w-4" />
        <p className="text-sm font-semibold">Module en cours de mapping</p>
      </div>
    </Card>
  );
}

export function ModuleContent({ slug }: { slug: ModuleSlug }) {
  const content = useMemo(() => {
    switch (slug) {
      case "installation":
        return <InstallationScreen />;
      case "qhse":
        return <QhseWorkflowScreen />;
      case "logistique":
        return <LogisticsWorkflowScreen />;
      case "charte-vendeurs":
        return <VendorCharterScreen />;
      case "securite-incidents":
        return <IncidentsWorkflowScreen />;
      case "parcours-client":
        return <CustomerJourneyScreen />;
      case "avis-client":
        return <CustomerFeedbackScreen />;
      case "rapport-fin-journee":
        return <EndOfDayReportScreen />;
      case "contacts-urgence":
        return <ContactsUrgenceScreen />;
      case "planning":
        return <PlanningWorkflowScreen />;
      case "parametres":
        return <SettingsPanel />;
      default:
        return <SecurityPlaceholder />;
    }
  }, [slug]);

  return <>{content}</>;
}
