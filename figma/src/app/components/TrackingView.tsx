import { CheckCircle, MapPin, Package, Search, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SectionId } from '../data';
import { shipmentService, trackingService } from '../services/apiClient';

interface TrackingViewProps {
  isPublic?: boolean;
  onNavigate: (view: SectionId) => void;
  initialTrackingNumber?: string;
}

interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  description: string;
}

interface TrackingResult {
  trackingNumber: string;
  status: string;
  senderName: string;
  senderCity: string;
  receiverName: string;
  receiverCity: string;
  createdAt: string;
  deliveredAt: string | null;
  events: TrackingEvent[];
}

const STATUS_COLOR: Record<string, string> = {
  CREATED: 'border-white/10 bg-white/10 text-white/60',
  IN_TRANSIT: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  AT_HUB: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  OUT_FOR_DELIVERY: 'border-yellow-500/30 bg-yellow-500/15 text-yellow-300',
  PICKED_UP: 'border-white/10 bg-white/10 text-white/60',
  DELIVERED: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  CANCELLED: 'border-red-500/30 bg-red-500/15 text-red-300',
  FAILED: 'border-red-500/30 bg-red-500/15 text-red-300',
};

const fmt = (v?: string | null) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
};

export function TrackingView({ isPublic = true, onNavigate, initialTrackingNumber = '' }: TrackingViewProps) {
  const [input, setInput] = useState(initialTrackingNumber);
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (initialTrackingNumber) {
      setInput(initialTrackingNumber);
      void doSearch(initialTrackingNumber);
    }
  }, [initialTrackingNumber]);

  const doSearch = async (number: string) => {
    const n = number.trim();
    if (!n) return;

    setLoading(true);
    setResult(null);
    setMsg('');

    const [shipment, history] = await Promise.all([
      shipmentService.getShipmentTracking(n),
      trackingService.getTrackingHistory(n),
    ]);

    setLoading(false);

    if (!shipment) {
      setMsg(`Nie znaleziono przesyłki o numerze „${n}".`);
      return;
    }

    setResult({
      trackingNumber: shipment.trackingNumber ?? n,
      status: shipment.status ?? 'CREATED',
      senderName: shipment.senderAddress?.fullName ?? '—',
      senderCity: shipment.senderAddress?.city ?? '—',
      receiverName: shipment.receiverAddress?.fullName ?? '—',
      receiverCity: shipment.receiverAddress?.city ?? '—',
      createdAt: fmt(shipment.createdAt),
      deliveredAt: shipment.deliveredAt ? fmt(shipment.deliveredAt) : null,
      events: Array.isArray(history)
        ? history.map((e: any) => ({
            status: e.status ?? '',
            location: e.location ?? '',
            timestamp: fmt(e.createdAt ?? e.timestamp),
            description: e.description ?? e.status ?? '',
          }))
        : [],
    });
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      {/* Search */}
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Śledzenie</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Śledź przesyłkę</h1>
            <p className="mt-3 text-sm text-white/60">
              Podaj numer śledzenia, aby sprawdzić status i historię dostawy.
            </p>
          </div>
          <Search className="h-8 w-8 text-white/20" />
        </div>

        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void doSearch(input)}
            placeholder="WS-2026-XXXXXX"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 font-mono text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30"
          />
          <button
            onClick={() => void doSearch(input)}
            disabled={loading || !input.trim()}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black disabled:opacity-40"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Szukam…' : 'Szukaj'}
          </button>
        </div>

        {msg && <p className="mt-4 text-sm text-amber-300">{msg}</p>}
      </section>

      {/* Results */}
      {result && (
        <section className="mt-6 space-y-4">
          {/* Shipment card */}
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-sm text-white/50">{result.trackingNumber}</p>
                <p className="mt-1 text-3xl font-semibold">{result.status.replace(/_/g, ' ')}</p>
              </div>
              <span className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] ${STATUS_COLOR[result.status] ?? STATUS_COLOR.CREATED}`}>
                {result.status}
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Nadawca', value: result.senderName },
                { label: 'Miasto nadania', value: result.senderCity },
                { label: 'Odbiorca', value: result.receiverName },
                { label: 'Miasto docelowe', value: result.receiverCity },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-black/25 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-white/35">{label}</p>
                  <p className="mt-1 text-sm font-medium text-white/80">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/35">
              <span>Utworzono: {result.createdAt}</span>
              {result.deliveredAt && <span>Dostarczono: {result.deliveredAt}</span>}
            </div>
          </div>

          {/* History */}
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
            <div className="mb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-white/30" />
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Historia przesyłki</p>
            </div>

            {result.events.length === 0 ? (
              <p className="text-sm text-white/35">Brak zdarzeń dla tej przesyłki.</p>
            ) : (
              <div className="space-y-3">
                {[...result.events].reverse().map((event, i) => (
                  <div key={i} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5">
                      {event.status === 'DELIVERED'
                        ? <CheckCircle className="h-4 w-4 text-emerald-300" />
                        : event.status === 'AT_HUB' || event.status.includes('HUB')
                          ? <Package className="h-4 w-4 text-amber-300" />
                          : <Truck className="h-4 w-4 text-sky-300" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{event.description || event.status.replace(/_/g, ' ')}</p>
                      {event.location && <p className="mt-0.5 text-sm text-white/45">{event.location}</p>}
                    </div>
                    <span className="shrink-0 text-xs text-white/35">{event.timestamp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Login CTA — only for public visitors */}
          {isPublic && (
            <div className="rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl text-center">
              <p className="mb-3 text-sm text-white/55">
                Zaloguj się, aby tworzyć przesyłki, pobierać etykiety i zarządzać dostawami.
              </p>
              <button
                onClick={() => onNavigate('login')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
              >
                Zaloguj się
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
