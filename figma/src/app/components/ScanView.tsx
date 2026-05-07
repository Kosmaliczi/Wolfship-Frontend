import { CheckCircle2, QrCode, XCircle } from 'lucide-react';
import { useState } from 'react';
import { operationsService } from '../services/apiClient';

type ScanResult = 'ok' | 'error' | null;

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-colors font-mono placeholder:text-white/25 focus:border-white/30';

export function ScanView() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shipmentId, setShipmentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult>(null);
  const [resultMsg, setResultMsg] = useState('');
  const [history, setHistory] = useState<Array<{ tracking: string; ts: string; ok: boolean }>>([]);

  const handleScan = async () => {
    const tn = trackingNumber.trim();
    const sid = shipmentId.trim();
    if (!tn && !sid) return;

    setLoading(true);
    setResult(null);
    setResultMsg('');

    const res = await operationsService.scan({
      trackingNumber: tn || undefined,
      shipmentId: sid || undefined,
    });

    const ok = res !== null;
    const ts = new Date().toLocaleTimeString('pl-PL');

    setResult(ok ? 'ok' : 'error');
    setResultMsg(
      ok
        ? `Skan zarejestrowany pomyślnie o ${ts}.`
        : 'Skan nie powiódł się. Sprawdź numer przesyłki lub uprawnienia konta.',
    );

    if (ok) {
      setHistory((prev) => [{ tracking: tn || sid, ts, ok }, ...prev.slice(0, 9)]);
      setTrackingNumber('');
      setShipmentId('');
    }

    setLoading(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') void handleScan();
  };

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Kurier</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Skan przesyłki</h1>
            <p className="mt-3 text-sm text-white/60">
              Zarejestruj skan kurierski — wymagany jest numer śledzenia lub ID przesyłki.
            </p>
          </div>
          <QrCode className="h-10 w-10 text-white/20" />
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
              Numer śledzenia
            </label>
            <input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              onKeyDown={handleKey}
              placeholder="WS-2026-XXXXXX"
              className={inputCls}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-white/30">lub</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
              Shipment ID (UUID)
            </label>
            <input
              value={shipmentId}
              onChange={(e) => setShipmentId(e.target.value)}
              onKeyDown={handleKey}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className={inputCls}
            />
          </div>

          <button
            onClick={() => void handleScan()}
            disabled={loading || (!trackingNumber.trim() && !shipmentId.trim())}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <QrCode className="h-4 w-4" />
            {loading ? 'Rejestruję skan…' : 'Zarejestruj skan'}
          </button>
        </div>

        {result && (
          <div className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 ${
            result === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10'
              : 'border-red-500/30 bg-red-500/10'
          }`}>
            {result === 'ok'
              ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />}
            <p className={`text-sm ${result === 'ok' ? 'text-emerald-200' : 'text-red-200'}`}>
              {resultMsg}
            </p>
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="mt-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
          <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Historia tej sesji</p>
          <div className="space-y-2">
            {history.map((h, i) => (
              <div key={i} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/25 px-4 py-3">
                {h.ok
                  ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  : <XCircle className="h-4 w-4 shrink-0 text-red-400" />}
                <span className="flex-1 font-mono text-sm text-white/80">{h.tracking}</span>
                <span className="text-xs text-white/35">{h.ts}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
