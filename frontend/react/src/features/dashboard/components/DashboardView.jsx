import { memo, useMemo } from "react";
import { ProgressBar } from "@/components/common/ProgressBar";

export const DashboardView = memo(function DashboardView({ packages }) {
  const { rate, stats, breakdown } = useMemo(() => {
    let deliveredCount = 0;
    let transitCount = 0;
    let pendingCount = 0;
    let cancelledCount = 0;

    for (const pkg of packages) {
      if (pkg.status === "delivered") deliveredCount += 1;
      else if (pkg.status === "transit") transitCount += 1;
      else if (pkg.status === "pending") pendingCount += 1;
      else if (pkg.status === "cancelled") cancelledCount += 1;
    }

    const totalCount = packages.length;
    const deliveryRate = totalCount ? Math.round((deliveredCount / totalCount) * 100) : 0;

    return {
      total: totalCount,
      delivered: deliveredCount,
      transit: transitCount,
      pending: pendingCount,
      cancelled: cancelledCount,
      rate: deliveryRate,
      stats: [
        { l: "Wszystkie",     v: totalCount },
        { l: "Dostarczone",   v: deliveredCount },
        { l: "W transporcie", v: transitCount },
        { l: "Anulowane",     v: cancelledCount },
      ],
      breakdown: [
        { label: "Dostarczone",   count: deliveredCount, pct: totalCount ? (deliveredCount / totalCount) * 100 : 0, bar: "bg-emerald-500" },
        { label: "W transporcie", count: transitCount,   pct: totalCount ? (transitCount / totalCount) * 100 : 0,   bar: "bg-stone-500" },
        { label: "Utworzone",     count: pendingCount,   pct: totalCount ? (pendingCount / totalCount) * 100 : 0,   bar: "bg-stone-500" },
        { label: "Anulowane",     count: cancelledCount, pct: totalCount ? (cancelledCount / totalCount) * 100 : 0, bar: "bg-red-500" },
      ],
    };
  }, [packages]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.l} className="bg-slate-900/50 border border-stone-500/40 rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-[0.08em] text-slate-400">{s.l}</p>
            <p className="font-display text-4xl text-slate-100">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">Wskaźnik dostarczenia</span>
          <span className="font-display text-3xl text-emerald-400">{rate}%</span>
        </div>
        <ProgressBar pct={rate} colorClass="bg-gradient-to-r from-emerald-600 to-emerald-400" />
      </div>

      <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl p-5 space-y-3">
        {breakdown.map((b) => (
          <div key={b.label}>
            <div className="flex justify-between text-[12px] mb-1.5">
              <span className="text-slate-300">{b.label}</span>
              <span className="font-mono text-slate-200">{b.count}</span>
            </div>
            <ProgressBar pct={b.pct} colorClass={b.bar} />
          </div>
        ))}
      </div>
    </div>
  );
});
