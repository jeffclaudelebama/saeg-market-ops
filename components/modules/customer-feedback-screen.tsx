"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { addCustomerFeedback, getCustomerFeedbackRecords } from "@/lib/repositories";
import { useUiStore } from "@/lib/stores/ui-store";
import { CustomerFeedbackPayload, UnifiedRecord } from "@/lib/types";
import { formatDateFr } from "@/lib/utils";

export function CustomerFeedbackScreen() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [payload, setPayload] = useState<Omit<CustomerFeedbackPayload, "submittedAt">>({
    note: 5,
    aime: "",
    ameliorer: "",
    produitRecherche: "",
    consentementContact: false,
    telephone: ""
  });
  const [sent, setSent] = useState(false);
  const [history, setHistory] = useState<Array<UnifiedRecord<CustomerFeedbackPayload> & { pk?: string }>>([]);

  const load = async () => setHistory((await getCustomerFeedbackRecords()) as Array<UnifiedRecord<CustomerFeedbackPayload> & { pk?: string }>);

  useEffect(() => {
    void load();
  }, []);

  const submit = async () => {
    if (!payload.aime.trim() && !payload.ameliorer.trim()) {
      pushToast("Merci de saisir au moins un commentaire", "error");
      return;
    }
    if (payload.consentementContact && !payload.telephone?.trim()) {
      pushToast("Téléphone requis si consentement activé", "error");
      return;
    }
    await addCustomerFeedback({
      ...payload,
      submittedAt: Date.now(),
      produitRecherche: payload.produitRecherche || undefined,
      telephone: payload.consentementContact ? payload.telephone || undefined : undefined
    } as CustomerFeedbackPayload);
    setSent(true);
    setPayload({
      note: 5,
      aime: "",
      ameliorer: "",
      produitRecherche: "",
      consentementContact: false,
      telephone: ""
    });
    pushToast("Avis envoyé (soumis localement)", "success");
    await load();
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-bold text-white">Avis visiteur (module staff)</h3>
        <p className="text-xs text-white/70">Offline-first · envoi local puis sync automatique au login/bouton sync</p>
      </Card>

      <Card>
        <div className="space-y-3">
          <Field label="Note (1–5 étoiles)">
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPayload((p) => ({ ...p, note: n as CustomerFeedbackPayload["note"] }))}
                  className={`touch-target flex items-center justify-center rounded-2xl border p-2 ${payload.note >= n ? "border-yellow-300/30 bg-yellow-400/20" : "border-white/10 bg-black/20"}`}
                >
                  <Star className={`h-5 w-5 ${payload.note >= n ? "fill-yellow-300 text-yellow-300" : "text-white/50"}`} />
                </button>
              ))}
            </div>
          </Field>
          <Field label="Ce que vous avez aimé">
            <Textarea value={payload.aime} onChange={(e) => setPayload((p) => ({ ...p, aime: e.target.value }))} />
          </Field>
          <Field label="Ce qu’on doit améliorer">
            <Textarea value={payload.ameliorer} onChange={(e) => setPayload((p) => ({ ...p, ameliorer: e.target.value }))} />
          </Field>
          <Field label="Produit recherché (optionnel)">
            <Input value={payload.produitRecherche} onChange={(e) => setPayload((p) => ({ ...p, produitRecherche: e.target.value }))} />
          </Field>
          <Toggle
            checked={payload.consentementContact}
            onChange={(checked) => setPayload((p) => ({ ...p, consentementContact: checked }))}
            label="Consentement contact"
          />
          {payload.consentementContact ? (
            <Field label="Téléphone">
              <Input inputMode="tel" value={payload.telephone} onChange={(e) => setPayload((p) => ({ ...p, telephone: e.target.value }))} />
            </Field>
          ) : null}
          <Button fullWidth onClick={submit}>Envoyer</Button>
        </div>
      </Card>

      {sent ? (
        <Card className="border border-lime-300/20 bg-lime-500/10">
          <p className="text-sm font-semibold text-lime-100">Merci pour votre avis</p>
          <p className="mt-1 text-xs text-lime-50/90">Votre retour a été enregistré et sera synchronisé dès que possible.</p>
        </Card>
      ) : null}

      <Card>
        <h3 className="mb-3 text-sm font-bold text-white">Derniers avis (lecture seule)</h3>
        <div className="space-y-2">
          {history.length === 0 ? (
            <p className="text-xs text-white/70">Aucun avis pour le moment.</p>
          ) : (
            history.map((row) => (
              <div key={`${row.id}:${row.version}`} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{"★".repeat((row.payload as CustomerFeedbackPayload).note)}</p>
                  <span className="text-[11px] text-white/60">{formatDateFr((row.payload as CustomerFeedbackPayload).submittedAt)}</span>
                </div>
                <p className="mt-1 text-xs text-white/80">{(row.payload as CustomerFeedbackPayload).aime || "—"}</p>
                <p className="mt-1 text-xs text-white/70">{(row.payload as CustomerFeedbackPayload).ameliorer || "—"}</p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

