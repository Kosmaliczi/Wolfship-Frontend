import { memo, useCallback, useState } from "react";
import { Badge } from "@/components/common/Badge";
import { mapShipmentToUi } from "@/features/shipments/utils/shipmentMapper";

const STATUS_DOT = {
  DELIVERED: "is-delivered",
  CREATED:   "",
  PICKED_UP: "is-active",
  IN_TRANSIT: "is-active",
  AT_HUB:    "is-active",
  OUT_FOR_DELIVERY: "is-active",
  FAILED:    "is-cancelled",
  CANCELLED: "is-cancelled",
};

const STATUS_LABEL = {
  CREATED:          "Utworzono przesyłkę",
  PICKED_UP:        "Paczka odebrana",
  IN_TRANSIT:       "W trasie",
  AT_HUB:           "W centrum logistycznym",
  OUT_FOR_DELIVERY: "W trakcie dostawy",
  DELIVERED:        "Dostarczona",
  FAILED:           "Nieudana próba dostawy",
  CANCELLED:        "Anulowana",
};

export const TrackingView = memo(function TrackingView({ request }) {
  const [query, setQuery]     = useState("");
  const [result, setResult]   = useState(null);
  const [route, setRoute]     = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const downloadLabel = useCallback(async () => {
    if (!result?.tracking) return;
    try {
      const blob = await request(`/shipments/${result.tracking}/label`, { method: "GET", responseType: "blob" });
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `${result.tracking}.pdf`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Nie udało się pobrać etykiety");
    }
  }, [request, result]);

  const doTrack = useCallback(async () => {
    const q = query.trim();
    if (!q) return;
    setLoading(true); setError(""); setResult(null); setRoute(null); setHistory([]);
    try {
      const shipment = await request(`/shipments/${q}`);
      setResult(mapShipmentToUi(shipment));
      try { setRoute(await request(`/routing/shipments/${shipment.id}/route`)); } catch { /* no route */ }
      try {
        const h = await request(`/tracking/${q}/history`);
        setHistory(Array.isArray(h) ? h : []);
      } catch { setHistory([]); }
    } catch (e) {
      setError(e.message || "Nie znaleziono przesyłki");
    } finally {
      setLoading(false);
    }
  }, [query, request]);

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", display: "grid", gap: 20 }}>
      {/* ── Search ── */}
      <div style={{
        padding: "28px 32px",
        border: "1px solid var(--wf-w15)",
        background: "var(--wf-surface-md)",
      }}>
        <h2 style={{
          fontFamily: "var(--f-display)",
          fontSize: 36,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--wf-w100)",
          marginBottom: 6,
        }}>
          Śledź przesyłkę
        </h2>
        <p style={{ fontSize: 13, color: "var(--wf-w60)", marginBottom: 20 }}>
          Wpisz numer przesyłki (np. WLF-20260331-6B155CD9)
        </p>

        <div style={{ display: "flex", gap: 10 }}>
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && doTrack()}
            placeholder="WLF-YYYYMMDD-XXXXXXXX"
            style={{ flex: 1, fontFamily: "var(--f-mono)", fontSize: 14 }}
          />
          <button
            className="btn btn-primary"
            onClick={doTrack}
            disabled={loading || !query.trim()}
            style={{ flexShrink: 0 }}
          >
            {loading ? "Szukam..." : "Śledź →"}
          </button>
        </div>
        {error && (
          <p style={{ marginTop: 14, fontSize: 13, color: "var(--wf-err)", fontWeight: 600 }}>
            ✕ {error}
          </p>
        )}
      </div>

      {/* ── Result ── */}
      {result && (
        <>
          {/* Shipment info card */}
          <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)" }}>
            {/* Header */}
            <div style={{
              padding: "16px 24px",
              borderBottom: "1px solid var(--wf-w08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}>
              <div>
                <p style={{ fontFamily: "var(--f-mono)", fontSize: 10, color: "var(--wf-w35)", marginBottom: 4 }}>
                  Numer przesyłki
                </p>
                <p style={{ fontFamily: "var(--f-mono)", fontSize: 16, color: "var(--wf-accent)", fontWeight: 700 }}>
                  {result.tracking}
                </p>
              </div>
              <Badge status={result.status} />
            </div>

            {/* Details grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 1,
              background: "var(--wf-w08)",
              margin: "0 0 1px",
            }}>
              {[
                { label: "Nadawca",  value: result.sender },
                { label: "Odbiorca", value: result.recipient },
                { label: "Trasa",    value: `${result.origin} → ${result.destination}` },
                { label: "Rozmiar",  value: result.size },
              ].map(({ label, value }) => (
                <div key={label} style={{
                  padding: "14px 20px",
                  background: "var(--wf-bg)",
                }}>
                  <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)", marginBottom: 6 }}>
                    {label}
                  </p>
                  <p style={{ fontSize: 14, color: "var(--wf-w90)" }}>{value || "—"}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ padding: "16px 24px", display: "flex", gap: 10, borderTop: "1px solid var(--wf-w08)" }}>
              <button className="btn btn-primary" onClick={downloadLabel} style={{ fontSize: 11 }}>
                ↓ Pobierz etykietę PDF
              </button>
              {route && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "0 16px",
                  border: "1px solid var(--wf-w08)",
                  fontSize: 12,
                  color: "var(--wf-w60)",
                  flexWrap: "wrap",
                }}>
                  <span style={{ fontFamily: "var(--f-mono)", color: "var(--wf-accent)", fontWeight: 700 }}>
                    {route.status}
                  </span>
                  <span>{Array.isArray(route.hubSequence) ? route.hubSequence.length : 0} hubów w trasie</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Tracking Timeline — InPost style ── */}
          <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", overflow: "hidden" }}>
            <div style={{
              padding: "14px 24px",
              borderBottom: "1px solid var(--wf-w08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
              <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--wf-w60)" }}>
                Historia śledzenia
              </p>
              {history.length > 0 && (
                <span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: "var(--wf-w35)" }}>
                  {history.length} zdarzeń
                </span>
              )}
            </div>

            <div style={{ padding: "24px 28px" }}>
              {history.length ? (
                <div className="tracking-timeline">
                  {history.map((event, idx) => {
                    const dotCls = STATUS_DOT[event.status] || (idx === 0 ? "is-active" : "");
                    const label  = STATUS_LABEL[event.status] || event.status;
                    const date   = event.createdAt
                      ? new Date(event.createdAt).toLocaleString("pl-PL", {
                          day: "2-digit", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })
                      : "—";
                    return (
                      <div key={event.id ?? idx} className="timeline-item">
                        <div className={`timeline-dot ${dotCls}`} />
                        <p className="timeline-status">{label}</p>
                        {event.description && (
                          <p className="timeline-desc">{event.description}</p>
                        )}
                        <p className="timeline-meta">
                          {event.location && <>{event.location} · </>}
                          {date}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "32px 0", color: "var(--wf-w35)" }}>
                  <p style={{ fontFamily: "var(--f-display)", fontSize: 28, letterSpacing: "0.06em", marginBottom: 8 }}>
                    BRAK HISTORII
                  </p>
                  <p style={{ fontSize: 13 }}>Brak zdarzeń dla tej przesyłki</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
});
