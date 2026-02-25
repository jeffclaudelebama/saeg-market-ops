"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { MODULES } from "@/lib/data/modules";
import { can } from "@/lib/rbac";
import { loadQhseTemplates, saveQhseTemplate } from "@/lib/repositories";
import { useSessionStore } from "@/lib/stores/session-store";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { useUiStore } from "@/lib/stores/ui-store";
import { QhseTemplate } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";

export function SettingsPanel() {
  const settings = useSettingsStore();
  const user = useSessionStore((s) => s.user);
  const pushToast = useUiStore((s) => s.pushToast);
  const [template, setTemplate] = useState<QhseTemplate | null>(null);
  const isAdmin = can({ role: user?.role, action: "manageSettings" });

  useEffect(() => {
    void (async () => {
      const templates = await loadQhseTemplates(settings.marketId);
      setTemplate(templates[0] ?? null);
    })();
  }, [settings.marketId]);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <Field label="Nom du marché">
          <Input
            value={settings.marcheNom}
            onChange={(e) => settings.setField("marcheNom", e.target.value)}
            placeholder="Ex: Marché Éphémère SAEG - Libreville"
          />
        </Field>
        <Field label="Date">
          <Input type="date" value={settings.date} onChange={(e) => settings.setField("date", e.target.value)} />
        </Field>
        <Field label="Lieu">
          <Input value={settings.lieu} onChange={(e) => settings.setField("lieu", e.target.value)} />
        </Field>
        <Field label="Site / marketId">
          <Select value={settings.marketId} onChange={(e) => settings.setField("marketId", e.target.value)}>
            <option value="nzeng-ayong">Nzeng-Ayong</option>
            <option value="akanda">Akanda</option>
            <option value="owendo">Owendo</option>
          </Select>
        </Field>
        <Field label="Thème">
          <Select value={settings.theme} onChange={(e) => settings.setField("theme", e.target.value as typeof settings.theme)}>
            <option value="systeme">Système</option>
            <option value="clair">Clair</option>
            <option value="sombre">Sombre</option>
          </Select>
        </Field>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Modules actifs</h3>
            <p className="text-xs text-white/70">Personnalisation locale (persistée)</p>
          </div>
        </div>
        <div className="space-y-2">
          {MODULES.map((module) => (
            <Toggle
              key={module.slug}
              checked={settings.activeModules[module.slug]}
              onChange={() => settings.toggleModule(module.slug)}
              label={module.titre}
            />
          ))}
        </div>
      </Card>

      {isAdmin && template ? (
        <Card>
          <div className="mb-3">
            <h3 className="text-sm font-bold text-white">Template QHSE ({template.name})</h3>
            <p className="text-xs text-white/70">Admin: activer/désactiver items par site (stocké localement + sync)</p>
          </div>
          <div className="space-y-3">
            {template.sections.map((section) => (
              <div key={section.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/80">{section.title}</p>
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <Toggle
                      key={item.id}
                      checked={item.enabled !== false}
                      onChange={async (checked) => {
                        const next: QhseTemplate = {
                          ...template,
                          updatedAt: Date.now(),
                          sections: template.sections.map((s) =>
                            s.id !== section.id
                              ? s
                              : {
                                  ...s,
                                  items: s.items.map((i) =>
                                    i.id === item.id ? { ...i, enabled: checked } : i
                                  )
                                }
                          )
                        };
                        setTemplate(next);
                        await saveQhseTemplate(next);
                      }}
                      label={`${item.label} (${item.severity ?? "normal"})`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="flex gap-2">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => {
            settings.resetSettings();
            pushToast("Paramètres réinitialisés", "success");
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Réinitialiser
        </Button>
        <Button fullWidth onClick={() => pushToast("Paramètres enregistrés localement", "success")}>
          Enregistrer
        </Button>
      </div>
    </div>
  );
}
