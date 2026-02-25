"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { jsPDF } from "jspdf";
import { CloudUpload, FileDown, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MarketKpiChart } from "@/components/charts/market-kpi-chart";
import { WorkflowPanel } from "@/components/modules/workflow-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import {
  createNewVersionFromLatest,
  getLatestReportRecord,
  getReports,
  lockReportRecord,
  saveReportDraft,
  submitReportRecord
} from "@/lib/repositories";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useUiStore } from "@/lib/stores/ui-store";
import { EndOfDayPayload, EndOfDayReport, UnifiedRecord } from "@/lib/types";
import { currencyFcfa, formatDateFr } from "@/lib/utils";

const reportSchema = z.object({
  visiteurs: z.coerce.number().min(0, "Nombre requis").max(100000, "Valeur trop élevée"),
  ventes: z.coerce.number().min(0, "Montant requis").max(999_999_999, "Valeur trop élevée"),
  estimationVentes: z.coerce.number().min(0, "Montant requis").max(999_999_999, "Valeur trop élevée").optional(),
  observations: z.string().min(4, "Merci d'ajouter une observation"),
  photoName: z.string().optional()
});

type ReportForm = z.infer<typeof reportSchema>;

export function EndOfDayReportScreen() {
  const pushToast = useUiStore((s) => s.pushToast);
  const marcheNom = useSettingsStore((s) => s.marcheNom);
  const [history, setHistory] = useState<EndOfDayReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<(UnifiedRecord<EndOfDayPayload> & { pk: string }) | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ReportForm>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      visiteurs: 0,
      ventes: 0,
      estimationVentes: 0,
      observations: "",
      photoName: ""
    }
  });

  const load = async () => {
    setLoading(true);
    const [reports, latest] = await Promise.all([getReports(), getLatestReportRecord()]);
    setHistory(reports);
    setRecord(latest as (UnifiedRecord<EndOfDayPayload> & { pk: string }) | null);
    if (latest) {
      reset({
        visiteurs: latest.payload.visiteurs ?? 0,
        ventes: latest.payload.ventes ?? latest.payload.estimationVentes ?? 0,
        estimationVentes: latest.payload.estimationVentes ?? latest.payload.ventes ?? 0,
        observations: latest.payload.observations ?? "",
        photoName: latest.payload.photoName ?? ""
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const totals = useMemo(
    () =>
      history.reduce(
        (acc, item) => ({
          visiteurs: acc.visiteurs + item.visiteurs,
          ventes: acc.ventes + item.ventesEstimees
        }),
        { visiteurs: 0, ventes: 0 }
      ),
    [history]
  );

  const onSubmit = async (values: ReportForm) => {
    const payload: EndOfDayPayload = {
      visiteurs: values.visiteurs,
      ventes: values.ventes,
      estimationVentes: values.estimationVentes ?? values.ventes,
      observations: values.observations,
      photoName: values.photoName || undefined
    };
    const saved = await saveReportDraft(payload);
    setRecord(saved as UnifiedRecord<EndOfDayPayload> & { pk: string });
    pushToast("Rapport enregistré en brouillon (offline)", "success");
    await load();
  };

  const exportPdf = (latest?: EndOfDayReport) => {
    const doc = new jsPDF();
    const item = latest ?? history[0];
    doc.setFontSize(18);
    doc.text("SAEG - Rapport Fin de Journée", 14, 20);
    doc.setFontSize(11);
    doc.text(`Marché: ${marcheNom}`, 14, 32);
    doc.text(`Date export: ${formatDateFr(new Date())}`, 14, 39);
    if (item) {
      doc.text(`Visiteurs: ${item.visiteurs}`, 14, 52);
      doc.text(`Ventes (source manuelle): ${currencyFcfa(item.ventesEstimees)}`, 14, 59);
      doc.text(`Synchro: ${item.synced ? "Envoyé" : "Local"}`, 14, 66);
      doc.text("Observations:", 14, 78);
      doc.text(doc.splitTextToSize(item.observations || "-", 180), 14, 86);
    } else {
      doc.text("Aucun rapport enregistré.", 14, 52);
    }
    doc.save("saeg-rapport-fin-journee.pdf");
    pushToast("PDF généré", "success");
  };

  const readOnly = !!record && record.status !== "DRAFT";

  const saveCurrentDraft = async () => {
    const values = getValues();
    await onSubmit(values);
  };

  const submitWorkflow = async () => {
    await saveCurrentDraft();
    await submitReportRecord();
    pushToast("Rapport soumis", "success");
    await load();
  };

  const lockWorkflow = async () => {
    await lockReportRecord();
    pushToast("Rapport verrouillé", "success");
    await load();
  };

  const newVersion = async () => {
    if (!record) {
      const values = getValues();
      await onSubmit(values);
      await load();
      return;
    }
    await createNewVersionFromLatest({ latest: record, serviceRole: "VENTES" });
    pushToast("Nouvelle version du rapport créée", "success");
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <p className="text-xs text-white/70">Total visiteurs (historique local)</p>
          <p className="mt-2 text-xl font-bold text-white">{totals.visiteurs}</p>
        </Card>
        <Card>
          <p className="text-xs text-white/70">Total ventes estimées</p>
          <p className="mt-2 text-xl font-bold text-white">{currencyFcfa(totals.ventes)}</p>
        </Card>
      </div>

      <MarketKpiChart />

      <WorkflowPanel
        module="rapport"
        record={record}
        onSaveDraft={saveCurrentDraft}
        onSubmit={submitWorkflow}
        onLock={lockWorkflow}
        onNewVersion={newVersion}
      />

      <Card>
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white">Rapport fin de journée</h3>
          <p className="text-xs text-white/70">Sauvegarde offline + export PDF</p>
        </div>
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <Field label="Nombre visiteurs" error={errors.visiteurs?.message}>
            <Input disabled={readOnly} type="number" inputMode="numeric" {...register("visiteurs")} />
          </Field>
          <Field label="Ventes (FCFA) - saisie manuelle" error={errors.ventes?.message}>
            <Input disabled={readOnly} type="number" inputMode="numeric" {...register("ventes")} />
          </Field>
          <p className="text-xs text-white/70">Formaté: {currencyFcfa(Number(getValues("ventes") || 0))}</p>
          <Field label="Estimation ventes (optionnel)" error={errors.estimationVentes?.message}>
            <Input disabled={readOnly} type="number" inputMode="numeric" {...register("estimationVentes")} />
          </Field>
          <Field label="Observations terrain" error={errors.observations?.message}>
            <Textarea disabled={readOnly} placeholder="Ex: Forte affluence entre 11h et 14h..." {...register("observations")} />
          </Field>
          <Field label="Photos (placeholder)" hint="Nom de fichier local">
            <Input
              disabled={readOnly}
              type="file"
              accept="image/*"
              onChange={(e) => setValue("photoName", e.target.files?.[0]?.name ?? "")}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Button type="submit" disabled={isSubmitting || readOnly}>
              <Save className="h-4 w-4" />
              Enregistrer brouillon
            </Button>
            <Button type="button" variant="secondary" onClick={() => exportPdf()}>
              <FileDown className="h-4 w-4" />
              Exporter PDF
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Historique des rapports</h3>
            <p className="text-xs text-white/70">{history.length} rapport(s) local(aux)</p>
          </div>
          <Button
            variant="secondary"
            className="px-3 py-2 text-xs"
            onClick={async () => {
              pushToast("Utilisez le bouton Synchroniser (header/dashboard) pour la sync backend", "info");
              await load();
            }}
          >
            <CloudUpload className="h-4 w-4" />
            Synchroniser
          </Button>
        </div>
        <div className="space-y-2">
          {loading ? (
            <p className="text-xs text-white/70">Chargement...</p>
          ) : history.length === 0 ? (
            <p className="text-xs text-white/70">Aucun rapport enregistré pour le moment.</p>
          ) : (
            history.map((item) => (
              <div key={item.id ?? item.createdAt} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{formatDateFr(item.createdAt)}</p>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${item.synced ? "bg-lime-500/20 text-lime-100" : "bg-amber-500/20 text-amber-100"}`}>
                    {item.synced ? "Envoyé" : "Local"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-white/70">
                  {item.visiteurs} visiteurs · {currencyFcfa(item.ventesEstimees)}
                </p>
                <p className="mt-2 text-xs text-white/85 line-clamp-2">{item.observations}</p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
