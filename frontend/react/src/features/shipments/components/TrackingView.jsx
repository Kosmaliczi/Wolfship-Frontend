import { memo, useCallback, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge } from "@/components/common/Badge";
import { BtnPrimary } from "@/components/common/Button";
import { TextInput } from "@/components/common/FormControls";
import { mapShipmentToUi } from "@/features/shipments/utils/shipmentMapper";

export const TrackingView = memo(function TrackingView({ request }) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [route, setRoute] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const downloadLabel = useCallback(async () => {
    if (!result?.tracking) return;
    try {
      const blob = await request(`/shipments/${result.tracking}/label`, {
        method: "GET",
        responseType: "blob",
      });
      const fileUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `${result.tracking}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileUrl);
    } catch {
      setError("Nie udało się pobrać etykiety");
    }
  }, [request, result]);

  const doTrack = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true); setError(""); setResult(null); setRoute(null); setHistory([]);
    try {
      const shipment = await request(`/shipments/${query.trim()}`);
      setResult(mapShipmentToUi(shipment));
      try {
        const routeRes = await request(`/routing/shipments/${shipment.id}/route`);
        setRoute(routeRes);
      } catch { /* brak routingu */ }
      try {
        const historyRes = await request(`/tracking/${query.trim()}/history`);
        setHistory(Array.isArray(historyRes) ? historyRes : []);
      } catch {
        setHistory([]);
      }
    } catch (e) {
      setError(e.message || "Nie znaleziono przesyłki");
    } finally {
      setLoading(false);
    }
  }, [query, request]);

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-up">
      <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl p-6">
        <h2 className="font-display text-3xl text-slate-100 mb-1">Śledzenie przesyłki</h2>
        <p className="text-[12px] text-slate-400 mb-4">Wpisz tracking number z backendu.</p>
        <div className="flex gap-3">
          <TextInput value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doTrack()} placeholder="Np. WLF-20260331-6B155CD9" />
          <BtnPrimary onClick={doTrack}>{loading ? "..." : <><Icon n="search" s={14} />Śledź</>}</BtnPrimary>
        </div>
        {error && <p className="mt-3 text-red-400 text-[13px] font-medium">{error}</p>}
      </div>

      {result && (
        <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl overflow-hidden animate-fade-up">
          <div className="bg-slate-950/80 border-b border-stone-500/35 px-6 py-4 flex items-start justify-between">
            <div>
              <p className="font-mono text-[11px] text-slate-400 mb-1">{result.tracking}</p>
              <p className="font-display text-3xl text-slate-100">{result.id}</p>
            </div>
            <Badge status={result.status} />
          </div>
          <div className="grid grid-cols-2 gap-3 p-6">
            {[
              { label: "Nadawca",  value: result.sender },
              { label: "Odbiorca", value: result.recipient },
              { label: "Trasa",    value: `${result.origin} → ${result.destination}` },
              { label: "Rozmiar",  value: result.size },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-800/30 rounded-xl px-4 py-3 border border-stone-500/35">
                <p className="text-[10px] text-slate-400 uppercase">{label}</p>
                <p className="text-slate-100 text-sm">{value}</p>
              </div>
            ))}
          </div>
          <div className="px-6 pb-6 -mt-2">
            <BtnPrimary onClick={downloadLabel}><Icon n="download" s={14} />Pobierz etykietę</BtnPrimary>
          </div>
          {route && (
            <div className="px-6 pb-6">
              <div className="bg-slate-800/30 rounded-xl px-4 py-3 border border-stone-500/35">
                <p className="text-[10px] text-slate-400 uppercase mb-1">Routing</p>
                <p className="text-slate-100 text-sm">
                  Status: {route.status} | Huby: {Array.isArray(route.hubSequence) ? route.hubSequence.length : 0}
                </p>
              </div>
            </div>
          )}
          <div className="px-6 pb-6">
            <div className="bg-slate-800/30 rounded-xl px-4 py-3 border border-stone-500/35">
              <p className="text-[10px] text-slate-400 uppercase mb-2">Historia śledzenia</p>
              {history.length ? (
                <div className="space-y-1 text-sm text-slate-200">
                  {history.map((event) => (
                    <p key={event.id}>{event.status} | {event.location || "-"} | {event.createdAt ? new Date(event.createdAt).toLocaleString() : "-"}</p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">Brak historii dla tej przesyłki</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
