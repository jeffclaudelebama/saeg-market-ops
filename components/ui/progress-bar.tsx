export function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="w-full rounded-full bg-white/15 p-1">
      <div className="h-2 rounded-full bg-gradient-to-r from-lime-300 to-saeg-green transition-all" style={{ width: `${safe}%` }} />
    </div>
  );
}
