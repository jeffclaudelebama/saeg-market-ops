export function Loader({ label = "Chargement..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6">
      <div className="relative h-10 w-10">
        <span className="absolute inset-0 animate-ping rounded-full bg-lime-300/40" />
        <span className="absolute inset-1 rounded-full bg-saeg-green shadow-glow" />
      </div>
      <p className="text-sm text-white/90">{label}</p>
    </div>
  );
}
