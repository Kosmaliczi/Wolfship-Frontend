import { Activity, CheckCircle2, RefreshCw, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { adminService } from '../services/apiClient';

interface Task {
  id: string;
  shipmentId: string;
  trackingNumber: string;
  taskType: string;
  taskStatus: string;
  sourceHubId: string;
  targetHubId: string;
  sequenceOrder: number | null;
  courier: {
    id: string;
    userId: string;
    courierType: string;
    active: boolean;
  } | null;
}

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30';

const STATUS_COLOR: Record<string, string> = {
  PENDING: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  IN_PROGRESS: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  COMPLETED: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  FAILED: 'border-red-500/30 bg-red-500/15 text-red-300',
};

const COURIER_TYPES = ['LOCAL', 'INTERCITY', 'INTERNATIONAL'] as const;

export function OperationsView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [assignModal, setAssignModal] = useState<Task | null>(null);
  const [userId, setUserId] = useState('');
  const [courierType, setCourierType] = useState<'LOCAL' | 'INTERCITY' | 'INTERNATIONAL'>('LOCAL');
  const [zoneId, setZoneId] = useState('');
  const [sourceHubId, setSourceHubId] = useState('');
  const [targetHubId, setTargetHubId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [courierDetail, setCourierDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setMsg('');
    const data = await adminService.getUnassignedTasks();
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
          courier: t.courier ?? null,
        })),
      );
    } else {
      setMsg('Nie udało się pobrać zadań z backendu.');
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const openAssign = (task: Task) => {
    setUserId('');
    setCourierType('LOCAL');
    setZoneId('');
    setSourceHubId('');
    setTargetHubId('');
    setCourierDetail(null);
    setAssignModal(task);
  };

  const handleAssign = async () => {
    if (!userId.trim() || !assignModal) return;
    setAssigning(true);
    setMsg('');
    const result = await adminService.assignCourier({
      userId: userId.trim(),
      courierType,
      zoneId: zoneId.trim() || undefined,
      sourceHubId: sourceHubId.trim() || undefined,
      targetHubId: targetHubId.trim() || undefined,
    });
    setAssigning(false);
    if (result) {
      setMsg(`Kurier przypisany do zadania ${assignModal.trackingNumber}. Courier ID: ${result.id}`);
      setAssignModal(null);
      await load();
    } else {
      setMsg('Nie udało się przypisać kuriera — sprawdź User ID i czy użytkownik istnieje.');
    }
  };

  const handleGetCourier = async (courierId: string) => {
    setDetailLoading(true);
    setCourierDetail(null);
    const data = await adminService.getCourier(courierId);
    setDetailLoading(false);
    if (data) setCourierDetail(data);
    else setMsg(`Nie znaleziono profilu kuriera ${courierId}.`);
  };

  return (
    <>
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#080808] p-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Przypisz kuriera</h3>
              <button onClick={() => setAssignModal(null)} className="text-white/40 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
              <p className="text-xs uppercase tracking-[0.25em] text-white/35">Zadanie</p>
              <p className="mt-1 font-mono text-white/70">{assignModal.trackingNumber}</p>
              <p className="mt-1 text-xs text-white/40">{assignModal.taskType} · {assignModal.taskStatus}</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
                  User ID kuriera (UUID) *
                </label>
                <input
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className={inputCls}
                />
                <p className="mt-1 text-xs text-white/30">UUID użytkownika z rolą ROLE_COURIER</p>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
                  Typ kuriera
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {COURIER_TYPES.map((ct) => (
                    <button
                      key={ct}
                      onClick={() => setCourierType(ct)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                        courierType === ct
                          ? 'border-white bg-white text-black'
                          : 'border-white/10 bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
                  Zone ID (rejon) — opcjonalnie
                </label>
                <input
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  placeholder="np. zone-warszawa-mokotow"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
                  Hub źródłowy — opcjonalnie
                </label>
                <input
                  value={sourceHubId}
                  onChange={(e) => setSourceHubId(e.target.value)}
                  placeholder="UUID hubu"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">
                  Hub docelowy — opcjonalnie
                </label>
                <input
                  value={targetHubId}
                  onChange={(e) => setTargetHubId(e.target.value)}
                  placeholder="UUID hubu"
                  className={inputCls}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setAssignModal(null)} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
                  Anuluj
                </button>
                <button
                  onClick={() => void handleAssign()}
                  disabled={assigning || !userId.trim()}
                  className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-40"
                >
                  {assigning ? 'Przypisuję…' : 'Przypisz'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Admin</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Operacje</h1>
              <p className="mt-3 text-sm text-white/60">
                Nieprzydzielone zadania dostawy — przypisz kuriera do każdego zadania.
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

        {/* Courier detail panel */}
        {(courierDetail || detailLoading) && (
          <section className="mt-6 rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl sm:p-8">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Profil kuriera</p>
              <button onClick={() => setCourierDetail(null)} className="text-white/40 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            {detailLoading ? (
              <p className="mt-4 text-sm text-white/40">Ładowanie…</p>
            ) : courierDetail ? (
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                {[
                  ['Courier ID', courierDetail.id],
                  ['User ID', courierDetail.userId],
                  ['Typ', courierDetail.courierType],
                  ['Zone ID', courierDetail.zoneId ?? '—'],
                  ['Hub źródłowy', courierDetail.sourceHubId ?? '—'],
                  ['Hub docelowy', courierDetail.targetHubId ?? '—'],
                  ['Status', courierDetail.active ? 'Aktywny' : 'Nieaktywny'],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-white/35">{label}</p>
                    <p className="mt-1 break-all font-mono text-xs text-white/70">{val}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        )}

        <section className="mt-6">
          {loading ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center text-sm text-white/45">
              Ładowanie zadań z backendu…
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center">
              <Activity className="mx-auto mb-4 h-10 w-10 text-white/20" />
              <p className="text-sm text-white/45">Brak nieprzydzielonych zadań.</p>
              <p className="mt-1 text-xs text-white/30">Zadania są tworzone automatycznie po obliczeniu trasy dla przesyłki.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((t) => (
                <div key={t.id} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-white/60">
                          {t.taskType.replace(/_/g, ' ')}
                        </span>
                        {t.sequenceOrder != null && (
                          <span className="text-xs text-white/35">Stop #{t.sequenceOrder}</span>
                        )}
                      </div>
                      <p className="mt-2 font-mono text-sm text-white/60">{t.trackingNumber || t.id}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${STATUS_COLOR[t.taskStatus] ?? STATUS_COLOR.PENDING}`}>
                      {t.taskStatus}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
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
                  </div>

                  {t.courier ? (
                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Kurier przypisany · {t.courier.courierType}
                      </div>
                      <button
                        onClick={() => void handleGetCourier(t.courier!.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
                      >
                        Szczegóły kuriera
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <button
                        onClick={() => openAssign(t)}
                        className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                      >
                        <UserPlus className="h-4 w-4" />
                        Przypisz kuriera
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
