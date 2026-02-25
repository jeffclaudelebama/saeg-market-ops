import { RequireAccess } from "@/components/auth/require-access";
import { MobileShell } from "@/components/layout/mobile-shell";
import { SettingsPanel } from "@/components/modules/settings-panel";

export default function SettingsPage() {
  return (
    <RequireAccess
      action="manageSettings"
      fallback={
        <MobileShell title="Paramètres" subtitle="Accès admin requis" backHref="/dashboard">
          <div className="glass rounded-3xl p-4">
            <p className="text-sm text-white">Accès réservé à l’Admin.</p>
          </div>
        </MobileShell>
      }
    >
      <MobileShell
        title="Paramètres"
        subtitle="Personnalisation locale du marché"
        backHref="/dashboard"
        backgroundImage="/images/stitch/guide-terrain-cover.png"
      >
        <SettingsPanel />
      </MobileShell>
    </RequireAccess>
  );
}
