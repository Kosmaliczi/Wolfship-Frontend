import { ArrowRight, Route, Search } from 'lucide-react';
import { useState } from 'react';
import { adminService, shipmentService } from '../services/apiClient';

interface RouteData {
  id: string;
  shipmentId: string;
  status: string;
  sourceZone: { id: string; name: string; terytCode: string; hub: { id: string; name: string; code: string } | null } | null;
  targetZone: { id: string; name: string; terytCode: string; hub: { id: string; name: string; code: string } | null } | null;
  hubSequence: string[];
  createdAt: string;
}

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none font-mono transition-colors placeholder:text-white/25 focus:border-white/30';

const fmt = (v?: string | null) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
};

const STATUS_COLOR: Record<string, string> = {
  CALCULATED: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  PENDING: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  FAILED: 'border-red-500/30 bg-red-500/15 text-red-300',
};

export function RoutingView() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState<RouteData | null>(null);
  const [msg, setMsg] = useState('');

  const handleSearch = async () => {
    const val = input.trim();
    if (!val) return;

    setLoading(true);
    setRoute(null);
    setMsg('');

    let shipmentId = val;

    // If it looks like a tracking number (not a UUID), resolve it first
    if (!val.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      const shipment = await shipmentService.getShipmentTracking(val);
      if (!shipment || !(shipment as any).id) {
        setMsg(`Nie znaleziono przesyłki o numerze „${val}".`);
        setLoading(false);
        return;
      }
      shipmentId = (shipment as any).id;
    }

    const data = await adminService.getRoute(shipmentId);
    setLoading(false);

    if (!data) {
      setMsg('Backend nie zwrócił trasy dla tej przesyłki. Trasa jest obliczana asynchronicznie — spróbuj za chwilę.');
      return;
    }

    setRoute({
      id: data.id,
      shipmentId: data.shipmentId,
      status: data.status ?? 'UNKNOWN',
      sourceZone: data.sourceZone ?? null,
      targetZone: data.targetZone ?? null,
      hubSequence: data.hubSequence ?? [],
      createdAt: fmt(data.createdAt),
    });
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Admin</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Routing</h1>
            <p className="mt-3 text-sm text-white/60">
              Pobierz obliczoną trasę dla przesyłki. Podaj numer śledzenia lub UUID przesyłki.
            </p>
          </div>
          <Route className="h-10 w-10 text-white/20" />
        </div>

        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
            placeholder="WS-2026-XXXXXX  lub  UUID przesyłki"
            className={inputCls}
          />
          <button
            onClick={() => void handleSearch()}
            disabled={loading || !input.trim()}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black disabled:opacity-40"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Szukam…' : 'Pobierz trasę'}
          </button>
        </div>

        {msg && <p className="mt-4 text-sm text-amber-300">{msg}</p>}
      </section>

      {route && (
        <section className="mt-6 space-y-4">
          {/* Header */}
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/45">Trasa ID</p>
                <p className="mt-1 font-mono text-sm text-white/60">{route.id}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.35em] text-white/45">Shipment ID</p>
                <p className="mt-1 font-mono text-sm text-white/60">{route.shipmentId}</p>
              </div>
              <div className="text-right">
                <span className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${STATUS_COLOR[route.status] ?? 'border-white/10 bg-white/10 text-white/60'}`}>
                  {route.status}
                </span>
                <p className="mt-3 text-xs text-white/35">Obliczono: {route.createdAt}</p>
              </div>
            </div>
          </div>

          {/* Zones */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: 'Strefa źródłowa', zone: route.sourceZone },
              { label: 'Strefa docelowa', zone: route.targetZone },
            ].map(({ label, zone }) => (
              <div key={label} className="rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-[0.35em] text-white/45">{label}</p>
                {zone ? (
                  <>
                    <p className="mt-2 text-xl font-semibold">{zone.name}</p>
                    <p className="mt-1 text-sm text-white/50">TERYT: {zone.terytCode}</p>
                    {zone.hub && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                        <p className="text-xs uppercase tracking-[0.25em] text-white/35">Hub</p>
                        <p className="mt-1 font-semibold">{zone.hub.name}</p>
                        <p className="text-xs text-white/40">{zone.hub.code}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-sm text-white/35">Brak danych strefy.</p>
                )}
              </div>
            ))}
          </div>

          {/* Hub sequence */}
          {route.hubSequence.length > 0 && (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
              <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Sekwencja hubów ({route.hubSequence.length})</p>
              <div className="flex flex-wrap items-center gap-2">
                {route.hubSequence.map((hubId, i) => (
                  <div key={hubId} className="flex items-center gap-2">
                    <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                      <p className="text-xs uppercase tracking-[0.25em] text-white/35">Hop {i + 1}</p>
                      <p className="mt-1 font-mono text-xs text-white/70 break-all">{hubId}</p>
                    </div>
                    {i < route.hubSequence.length - 1 && (
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/25" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
