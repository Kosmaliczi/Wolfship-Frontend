import { memo, useMemo } from "react";

const BAR_COLORS = {
  delivered: { bg: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.3)", fill: "#22c55e" },
  transit:   { bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.3)", fill: "#3b82f6" },
  pending:   { bg: "rgba(244,199,77,0.12)", border: "rgba(244,199,77,0.3)", fill: "var(--wf-accent)" },
  cancelled: { bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.3)",  fill: "#ef4444" },
};

export const DashboardView = memo(function DashboardView({ packages }) {
  const { rate, stats, breakdown, warehouseCount } = useMemo(() => {
    let delivered = 0, transit = 0, pending = 0, cancelled = 0, warehouse = 0;

    for (const p of packages) {
      if (p.status === "delivered")  delivered++;
      else if (p.status === "transit")  transit++;
      else if (p.status === "pending")  pending++;
      else if (p.status === "cancelled") cancelled++;
      else if (p.status === "warehouse") warehouse++;
    }

    const total = packages.length;
    const rate  = total ? Math.round((delivered / total) * 100) : 0;

    return {
      rate,
      warehouseCount: warehouse,
      stats: [
        { label: "Wszystkie",     value: total,     color: "var(--wf-w100)" },
        { label: "Dostarczone",   value: delivered, color: "#86efac" },
        { label: "W transporcie", value: transit,   color: "#93c5fd" },
        { label: "Anulowane",     value: cancelled, color: "#fca5a5" },
      ],
      breakdown: [
        { label: "Dostarczone",   count: delivered, pct: total ? (delivered / total) * 100 : 0, ...BAR_COLORS.delivered },
        { label: "W transporcie", count: transit,   pct: total ? (transit / total)   * 100 : 0, ...BAR_COLORS.transit   },
        { label: "Utworzone",     count: pending,   pct: total ? (pending / total)   * 100 : 0, ...BAR_COLORS.pending   },
        { label: "W hubie",       count: warehouse, pct: total ? (warehouse / total) * 100 : 0, ...BAR_COLORS.pending   },
        { label: "Anulowane",     count: cancelled, pct: total ? (cancelled / total) * 100 : 0, ...BAR_COLORS.cancelled },
      ],
    };
  }, [packages]);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* ── Stat cards ── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 1,
        background: "var(--wf-w08)",
        border: "1px solid var(--wf-w08)",
      }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card" style={{ background: "var(--wf-bg)" }}>
            <p className="stat-label">{s.label}</p>
            <p className="stat-number" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Delivery rate ── */}
      <div style={{
        padding: "24px 28px",
        border: "1px solid var(--wf-w08)",
        background: "var(--wf-surface)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--wf-w60)", marginBottom: 4 }}>
              Wskaźnik dostarczenia
            </p>
            <p style={{ fontSize: 11, color: "var(--wf-w35)" }}>
              {stats[1]?.value ?? 0} z {stats[0]?.value ?? 0} przesyłek dostarczonych
            </p>
          </div>
          <div style={{
            fontFamily: "var(--f-display)",
            fontSize: 64,
            lineHeight: 1,
            letterSpacing: "0.02em",
            color: rate >= 80 ? "#86efac" : rate >= 50 ? "var(--wf-accent)" : "#fca5a5",
          }}>
            {rate}%
          </div>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${rate}%`,
              background: rate >= 80
                ? "linear-gradient(90deg, #22c55e, #86efac)"
                : rate >= 50
                ? "linear-gradient(90deg, var(--wf-accent), var(--wf-accent-light))"
                : "linear-gradient(90deg, #ef4444, #fca5a5)",
            }}
          />
        </div>
      </div>

      {/* ── Breakdown ── */}
      <div style={{
        padding: "24px 28px",
        border: "1px solid var(--wf-w08)",
        background: "var(--wf-surface)",
      }}>
        <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--wf-w60)", marginBottom: 20 }}>
          Rozkład statusów
        </p>
        <div style={{ display: "grid", gap: 14 }}>
          {breakdown.map((b) => (
            <div key={b.label}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: b.fill, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: "var(--wf-w70)", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
                    {b.label}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <span style={{ fontSize: 11, color: "var(--wf-w35)", fontFamily: "var(--f-mono)" }}>
                    {Math.round(b.pct)}%
                  </span>
                  <span style={{
                    fontFamily: "var(--f-display)",
                    fontSize: 22,
                    lineHeight: 1,
                    color: "var(--wf-w100)",
                    minWidth: 28,
                    textAlign: "right",
                  }}>
                    {b.count}
                  </span>
                </div>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${b.pct}%`, background: b.fill }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Quick info ── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 12,
      }}>
        {[
          { label: "W magazynie (hub)", value: warehouseCount, icon: "●" },
          { label: "Wskaźnik dostawy", value: `${rate}%`, icon: "◆" },
          { label: "Łącznie przesyłek", value: packages.length, icon: "▲" },
        ].map((item) => (
          <div key={item.label} style={{
            padding: "16px 20px",
            border: "1px solid var(--wf-w08)",
            background: "var(--wf-surface)",
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}>
            <span style={{ fontSize: 18, color: "var(--wf-accent)", lineHeight: 1 }}>{item.icon}</span>
            <div>
              <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)", marginBottom: 4 }}>
                {item.label}
              </p>
              <p style={{ fontFamily: "var(--f-display)", fontSize: 28, lineHeight: 1, color: "var(--wf-w100)" }}>
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
