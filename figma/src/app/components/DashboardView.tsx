import { Activity, ArrowRight, ClipboardList, QrCode, RefreshCw, Route, Truck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Role, SectionId } from '../data';
import { adminService, operationsService } from '../services/apiClient';

interface DashboardViewProps {
  role: Role;
  onNavigate: (view: SectionId) => void;
}

const fmt = (v?: string | null) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleDateString('pl-PL');
};

export function DashboardView({ role, onNavigate }: DashboardViewProps) {
  const isAdmin = role === 'admin';
  const isCourier = role === 'courier';

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // courier state
  const [taskCount, setTaskCount] = useState<number | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);

  // admin state
  const [userCount, setUserCount] = useState<number | null>(null);
  const [unassignedCount, setUnassignedCount] = useState<number | null>(null);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  const load = async () => {
    setLoading(true);
    setMsg('');

    if (isCourier) {
      const tasks = await operationsService.getMyTasks();
      if (Array.isArray(tasks)) {
        setTaskCount(tasks.length);
        setPendingCount(tasks.filter((t: any) => t.taskStatus === 'PENDING').length);
        setRecentTasks(tasks.slice(0, 5));
      } else {
        setMsg('Nie udało się pobrać danych z backendu.');
      }
    }

    if (isAdmin) {
      const [users, tasks] = await Promise.all([
        adminService.getAllUsers(),
        adminService.getUnassignedTasks(),
      ]);
      if (Array.isArray(users)) {
        setUserCount(users.length);
        setRecentUsers(users.slice(0, 5));
      }
      if (Array.isArray(tasks)) {
        setUnassignedCount(tasks.length);
      }
      if (!Array.isArray(users) && !Array.isArray(tasks)) {
        setMsg('Nie udało się pobrać danych z backendu.');
      }
    }

    setLoading(false);
  };

  useEffect(() => { void load(); }, [role]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-28 text-sm text-white/40">
        Ładowanie danych z backendu…
      </div>
    );
  }

  // ── Courier dashboard ──
  if (isCourier) {
    return (
      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Kurier</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Panel kuriera</h1>
              <p className="mt-3 text-sm text-white/60">Przegląd Twoich zadań i aktywności.</p>
              {msg && <p className="mt-2 text-xs text-amber-300">{msg}</p>}
            </div>
            <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10">
              <RefreshCw className="h-4 w-4" />
              Odśwież
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: ClipboardList, label: 'Wszystkie zadania', value: taskCount },
            { icon: Truck, label: 'Oczekujące', value: pendingCount },
            { icon: Activity, label: 'W trakcie', value: taskCount != null && pendingCount != null ? taskCount - pendingCount : null },
            { icon: QrCode, label: 'Gotowe do skanu', value: pendingCount },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-[1.5rem] border border-white/10 bg-black/40 p-5 backdrop-blur-xl">
              <Icon className="mb-4 h-6 w-6 text-white/60" />
              <p className="text-3xl font-semibold">{value ?? '—'}</p>
              <p className="mt-2 text-sm text-white/50">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Ostatnie zadania</p>
            {recentTasks.length === 0 ? (
              <p className="text-sm text-white/35">Brak zadań.</p>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((t: any) => (
                  <div key={t.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                    <div>
                      <p className="font-mono text-sm text-white/70">{t.trackingNumber ?? t.id}</p>
                      <p className="mt-0.5 text-xs text-white/40">{t.taskType} · Stop {t.sequenceOrder ?? '—'}</p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.15em] text-white/50">
                      {t.taskStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl sm:p-8">
            <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Szybkie akcje</p>
            <div className="space-y-3">
              {[
                { label: 'Moje zadania', desc: 'Pełna lista przypisanych zadań', view: 'tasks' as SectionId, icon: ClipboardList },
                { label: 'Skan przesyłki', desc: 'Zarejestruj checkpoint dostawy', view: 'scan' as SectionId, icon: QrCode },
                { label: 'Śledzenie', desc: 'Sprawdź status przesyłki', view: 'tracking' as SectionId, icon: Activity },
              ].map(({ label, desc, view, icon: Icon }) => (
                <button
                  key={view}
                  onClick={() => onNavigate(view)}
                  className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-colors hover:bg-white/10"
                >
                  <Icon className="h-5 w-5 shrink-0 text-white/50" />
                  <div className="flex-1">
                    <p className="font-semibold">{label}</p>
                    <p className="mt-0.5 text-xs text-white/40">{desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-white/25" />
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ── Admin dashboard ──
  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/45">Admin</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Panel admina</h1>
            <p className="mt-3 text-sm text-white/60">Przegląd systemu — użytkownicy i zadania operacyjne.</p>
            {msg && <p className="mt-2 text-xs text-amber-300">{msg}</p>}
          </div>
          <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10">
            <RefreshCw className="h-4 w-4" />
            Odśwież
          </button>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Users, label: 'Użytkownicy w bazie', value: userCount },
          { icon: Activity, label: 'Nieprzydzielone zadania', value: unassignedCount },
          { icon: Route, label: 'Moduł routingu', value: 'Aktywny' },
          { icon: ClipboardList, label: 'Operacje', value: 'Dostępne' },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-[1.5rem] border border-white/10 bg-black/40 p-5 backdrop-blur-xl">
            <Icon className="mb-4 h-6 w-6 text-white/60" />
            <p className="text-3xl font-semibold">{value ?? '—'}</p>
            <p className="mt-2 text-sm text-white/50">{label}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
          <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Ostatni użytkownicy</p>
          {recentUsers.length === 0 ? (
            <p className="text-sm text-white/35">Brak danych.</p>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((u: any) => (
                <div key={u.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                  <div>
                    <p className="font-semibold">{u.firstName} {u.lastName}</p>
                    <p className="mt-0.5 text-sm text-white/50">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                      u.active ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : 'border-red-500/30 bg-red-500/15 text-red-300'
                    }`}>
                      {u.active ? 'Aktywny' : 'Nieaktywny'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-black/40 p-6 backdrop-blur-xl sm:p-8">
          <p className="mb-4 text-xs uppercase tracking-[0.35em] text-white/45">Nawigacja admina</p>
          <div className="space-y-3">
            {[
              { label: 'Użytkownicy', desc: 'Zarządzaj kontami i rolami', view: 'users' as SectionId, icon: Users },
              { label: 'Operacje', desc: 'Nieprzydzielone zadania i kurierzy', view: 'operations' as SectionId, icon: Activity },
              { label: 'Routing', desc: 'Trasy przesyłek', view: 'routing' as SectionId, icon: Route },
            ].map(({ label, desc, view, icon: Icon }) => (
              <button
                key={view}
                onClick={() => onNavigate(view)}
                className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition-colors hover:bg-white/10"
              >
                <Icon className="h-5 w-5 shrink-0 text-white/50" />
                <div className="flex-1">
                  <p className="font-semibold">{label}</p>
                  <p className="mt-0.5 text-xs text-white/40">{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-white/25" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
