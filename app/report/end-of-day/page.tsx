import { MobileShell } from "@/components/layout/mobile-shell";
import { EndOfDayReportScreen } from "@/components/modules/end-of-day-report-screen";

export default function EndOfDayPage() {
  return (
    <MobileShell
      title="Rapport Fin de Journée"
      subtitle="KPI, formulaire, historique et PDF"
      backHref="/dashboard"
      backgroundImage="/images/stitch/end-of-day.png"
    >
      <EndOfDayReportScreen />
    </MobileShell>
  );
}
