export function ProgressBar({ pct }) {
  const pctSafe = `${Math.min(100, Math.max(0, pct || 0))}%`;
  return (
    <div className="progress-track">
      <div className="progress-fill" style={{ width: pctSafe }} />
    </div>
  );
}