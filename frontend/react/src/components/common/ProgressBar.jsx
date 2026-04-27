export function ProgressBar({ pct, colorClass = "bg-linear-to-r from-slate-700 to-slate-300" }) {
  return (
    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${colorClass}`} style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  );
}