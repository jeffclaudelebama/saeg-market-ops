import { notFound } from "next/navigation";
import { MobileShell } from "@/components/layout/mobile-shell";
import { ModuleContent } from "@/components/modules/module-content";
import { MODULES_BY_SLUG } from "@/lib/data/modules";
import { ModuleSlug } from "@/lib/types";

const backgrounds: Partial<Record<ModuleSlug, string>> = {
  installation: "/images/stitch/market-installation.png",
  qhse: "/images/stitch/qhse.png",
  logistique: "/images/stitch/logistics.png",
  "charte-vendeurs": "/images/stitch/vendor-charter.png",
  "securite-incidents": "/images/stitch/security.png",
  "parcours-client": "/images/stitch/customer-journey.png",
  "avis-client": "/images/stitch/customer-journey.png",
  "rapport-fin-journee": "/images/stitch/end-of-day.png"
};

export default async function ModulePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(slug in MODULES_BY_SLUG)) {
    notFound();
  }

  const module = MODULES_BY_SLUG[slug as ModuleSlug];

  return (
    <MobileShell
      title={module.titre}
      subtitle={module.description}
      backHref="/dashboard"
      backgroundImage={backgrounds[module.slug] || "/images/stitch/guide-terrain-cover.png"}
    >
      <ModuleContent slug={module.slug} />
    </MobileShell>
  );
}
