import Link from "next/link";
import { BackgroundSurface } from "@/components/ui/background-surface";
import { Card } from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <BackgroundSurface>
      <main className="flex min-h-dvh items-center px-4">
        <div className="mx-auto w-full max-w-md space-y-4">
          <Card className="text-center">
            <h1 className="text-xl font-black text-white">Écran introuvable</h1>
            <p className="mt-2 text-sm text-white/70">La route demandée n’existe pas dans la PWA SAEG.</p>
          </Card>
          <Link href="/dashboard" className="block">
            <span className="touch-target flex w-full items-center justify-center rounded-2xl bg-saeg-green px-4 py-3 text-sm font-semibold text-white shadow-card">
              Retour dashboard
            </span>
          </Link>
        </div>
      </main>
    </BackgroundSurface>
  );
}
