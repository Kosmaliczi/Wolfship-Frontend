import { CheckCircle2, ClipboardList, QrCode, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { operationsService } from '../services/apiClient';

interface Task {
  id: string;
  shipmentId: string;
  trackingNumber: string;
  taskType: string;
  taskStatus: string;
  sourceHubId: string;
  targetHubId: string;
  sequenceOrder: number | null;
  createdAt: string;
}

const STATUS_COLOR: Record<string, string> = {
  PENDING: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  IN_PROGRESS: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  COMPLETED: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  FAILED: 'border-red-500/30 bg-red-500/15 text-red-300',
};

const TYPE_COLOR: Record<string, string> = {
  PICKUP: 'border-white/10 bg-white/10 text-white/70',
  DELIVERY: 'border-sky-500/20 bg-sky-500/10 text-sky-300',
  HUB_TRANSFER: 'border-purple-500/20 bg-purple-500/10 text-purple-300',
};

const fmt = (v?: string | null) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
};

export function TasksView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [scanning, setScanning] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  const load = async () => {
    setLoading(true);
    setMsg('');
    const data = await operationsService.getMyTasks();
    if (Array.isArray(data)) {
      setTasks(
        data.map((t: any) => ({
          id: t.id,
          shipmentId: t.shipmentId ?? '',
          trackingNumber: t.trackingNumber ?? '',
          taskType: t.taskType ?? 'UNKNOWN',
          taskStatus: t.taskStatus ?? 'PENDING',
          sourceHubId: t.sourceHubId ?? '—',
          targetHubId: t.targetHubId ?? '—',
          sequenceOrder: t.sequenceOrder ?? null,
          createdAt: fmt(t.createdAt),
        })),
      );
    } else {
      setMsg('Nie udało się pobrać zadań z backendu.');
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const handleScan = async (task: Task) => {
    setScanning(task.id);
    setMsg('');
    const result = await operationsService.scan({
      shipmentId: task.shipmentId || undefined,
      trackingNumber: task.trackingNumber || undefined,
    });
    setScanning(null);
    if (result !== null) {
      setDone((prev) => new Set(prev).add(task.id));
      setMsg(`Skan zarejestrowany dla ${task.trackingNumber}.`);
    } else {
      setMsg('Skan nie powiódł się — sprawdź uprawnienia lub dane zadania.');
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Kurier</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Moje zadania</h1>
            <p className="mt-3 text-sm text-white/60">
              Zadania przypisane do Twojego konta kuriera — pobierane z backendu.
            </p>
            {msg && <p className="mt-2 text-xs text-amber-300">{msg}</p>}
          </div>
          <button
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
          >
            <RefreshCw className="h-4 w-4" />
            Odśwież
          </button>
        </div>
      </section>

      <section className="mt-6">
        {loading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center text-sm text-white/45">
            Ładowanie zadań z backendu…
          </div>
        ) : tasks.length === 0 ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center">
            <ClipboardList className="mx-auto mb-4 h-10 w-10 text-white/20" />
            <p className="text-sm text-white/45">Brak przypisanych zadań.</p>
            <p className="mt-1 text-xs text-white/30">Zadania są generowane po utworzeniu przesyłki i obliczeniu trasy.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t) => {
              const isScanned = done.has(t.id);
              return (
                <div
                  key={t.id}
                  className={`rounded-[2rem] border p-6 backdrop-blur-xl transition-colors ${
                    isScanned ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${TYPE_COLOR[t.taskType] ?? TYPE_COLOR.PICKUP}`}>
                          {t.taskType.replace(/_/g, ' ')}
                        </span>
                        {t.sequenceOrder != null && (
                          <span className="text-xs text-white/35">Stop #{t.sequenceOrder}</span>
                        )}
                      </div>
                      <p className="mt-2 font-mono text-sm text-white/60">{t.trackingNumber}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${
                      isScanned ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : (STATUS_COLOR[t.taskStatus] ?? STATUS_COLOR.PENDING)
                    }`}>
                      {isScanned ? 'ZESKANOWANE' : t.taskStatus}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-white/35">Shipment ID</p>
                      <p className="mt-1 font-mono text-xs text-white/60 break-all">{t.shipmentId || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-white/35">Hub źródłowy</p>
                      <p className="mt-1 font-mono text-xs text-white/60 break-all">{t.sourceHubId}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-white/35">Hub docelowy</p>
                      <p className="mt-1 font-mono text-xs text-white/60 break-all">{t.targetHubId}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-white/35">Utworzono</p>
                      <p className="mt-1 text-xs text-white/60">{t.createdAt}</p>
                    </div>
                  </div>

                  {!isScanned && t.taskStatus !== 'COMPLETED' && (
                    <div className="mt-4 flex gap-3">
                      <button
                        onClick={() => void handleScan(t)}
                        disabled={scanning === t.id}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
                      >
                        <QrCode className="h-4 w-4" />
                        {scanning === t.id ? 'Skanuję…' : 'Zarejestruj skan'}
                      </button>
                    </div>
                  )}

                  {(isScanned || t.taskStatus === 'COMPLETED') && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Zadanie zrealizowane
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
