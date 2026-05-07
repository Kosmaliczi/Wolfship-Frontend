import { MapPin, Plus, RefreshCw, Trash2, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Role, SectionId } from '../data';
import { adminService } from '../services/apiClient';

interface AdminViewProps {
  role: Role;
  onNavigate: (view: SectionId) => void;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  active: boolean;
  roles: string[];
  createdAt: string;
}

type ModalType = 'add' | 'edit' | 'delete' | 'courier' | null;

const ROLE_OPTIONS = [
  { value: 'ROLE_USER', label: 'User' },
  { value: 'ROLE_COURIER', label: 'Courier' },
  { value: 'ROLE_ADMIN', label: 'Admin' },
];

const COURIER_TYPES = ['LOCAL', 'INTERCITY', 'INTERNATIONAL'] as const;
type CourierType = typeof COURIER_TYPES[number];

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30';

const fmt = (v?: string | null) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleDateString('pl-PL');
};

export function AdminView({ role: _role, onNavigate: _onNavigate }: AdminViewProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const [modal, setModal] = useState<ModalType>(null);
  const [target, setTarget] = useState<User | null>(null);
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', role: 'ROLE_USER' });
  const [courierForm, setCourierForm] = useState<{
    courierType: CourierType;
    zoneId: string;
    sourceHubId: string;
    targetHubId: string;
  }>({ courierType: 'LOCAL', zoneId: '', sourceHubId: '', targetHubId: '' });
  const [saving, setSaving] = useState(false);

  const sf =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((p) => ({ ...p, [key]: e.target.value }));

  const load = async () => {
    setLoading(true);
    setMsg('');
    const data = await adminService.getAllUsers();
    if (Array.isArray(data)) {
      setUsers(
        data.map((u: any) => ({
          id: u.id,
          email: u.email,
          firstName: u.firstName ?? '',
          lastName: u.lastName ?? '',
          active: u.active ?? true,
          roles: Array.isArray(u.roles) ? u.roles : [],
          createdAt: fmt(u.createdAt),
        })),
      );
    } else {
      setMsg('Nie udało się pobrać użytkowników z backendu.');
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const openAdd = () => {
    setForm({ email: '', firstName: '', lastName: '', role: 'ROLE_USER' });
    setTarget(null);
    setModal('add');
  };

  const openEdit = (u: User) => {
    setForm({ email: u.email, firstName: u.firstName, lastName: u.lastName, role: u.roles[0] ?? 'ROLE_USER' });
    setTarget(u);
    setModal('edit');
  };

  const openDelete = (u: User) => {
    setTarget(u);
    setModal('delete');
  };

  const openCourier = (u: User) => {
    setCourierForm({ courierType: 'LOCAL', zoneId: '', sourceHubId: '', targetHubId: '' });
    setTarget(u);
    setModal('courier');
  };

  const closeModal = () => {
    setModal(null);
    setTarget(null);
    setSaving(false);
  };

  const handleAdd = async () => {
    if (!form.email || !form.firstName || !form.lastName) return;
    setSaving(true);
    const result = await adminService.createUser({
      email: form.email, firstName: form.firstName, lastName: form.lastName, roles: [form.role],
    });
    setSaving(false);
    if (result) {
      setMsg(`Użytkownik ${form.email} utworzony.`);
      closeModal();
      await load();
    } else {
      setMsg('Nie udało się utworzyć użytkownika.');
    }
  };

  const handleEdit = async () => {
    if (!target || !form.firstName || !form.lastName) return;
    setSaving(true);
    const result = await adminService.updateUser(target.id, {
      email: target.email, firstName: form.firstName, lastName: form.lastName, roles: [form.role],
    });
    setSaving(false);
    if (result) {
      setMsg(`Zaktualizowano ${target.email}.`);
      closeModal();
      await load();
    } else {
      setMsg('Nie udało się zaktualizować użytkownika.');
    }
  };

  const handleDelete = async () => {
    if (!target) return;
    setSaving(true);
    await adminService.deleteUser(target.id);
    setSaving(false);
    setMsg(`Dezaktywowano użytkownika ${target.email}.`);
    closeModal();
    await load();
  };

  const handleAssignCourier = async () => {
    if (!target) return;
    setSaving(true);
    const result = await adminService.assignCourier({
      userId: target.id,
      courierType: courierForm.courierType,
      zoneId: courierForm.zoneId.trim() || undefined,
      sourceHubId: courierForm.sourceHubId.trim() || undefined,
      targetHubId: courierForm.targetHubId.trim() || undefined,
    });
    setSaving(false);
    if (result) {
      setMsg(
        `Profil kuriera dla ${target.email} skonfigurowany.${courierForm.zoneId ? ` Rejon: ${courierForm.zoneId}` : ''}`
      );
      closeModal();
    } else {
      setMsg('Nie udało się skonfigurować profilu kuriera. Upewnij się, że użytkownik ma rolę ROLE_COURIER.');
    }
  };

  const roleLabel = (roles: string[]) =>
    roles.map((r) => r.replace('ROLE_', '')).join(', ') || 'USER';

  return (
    <>
      {/* ── Modal ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#080808] p-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold">
                {modal === 'add'
                  ? 'Nowy użytkownik'
                  : modal === 'edit'
                  ? 'Edytuj użytkownika'
                  : modal === 'courier'
                  ? 'Przypisz rejon kuriera'
                  : 'Usuń użytkownika'}
              </h3>
              <button onClick={closeModal} className="text-white/40 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modal === 'delete' ? (
              <>
                <p className="text-sm leading-6 text-white/65">
                  Dezaktywujesz konto <span className="font-semibold text-white">{target?.email}</span>.
                  Operacja soft-delete — dane zostają w bazie.
                </p>
                <div className="mt-6 flex gap-3">
                  <button onClick={closeModal} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
                    Anuluj
                  </button>
                  <button
                    onClick={() => void handleDelete()}
                    disabled={saving}
                    className="flex-1 rounded-2xl bg-red-500/90 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                  >
                    {saving ? 'Usuwam…' : 'Dezaktywuj'}
                  </button>
                </div>
              </>
            ) : modal === 'courier' ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
                  <p className="text-xs uppercase tracking-[0.25em] text-white/35">Kurier</p>
                  <p className="mt-1 font-semibold">{target?.firstName} {target?.lastName}</p>
                  <p className="mt-0.5 font-mono text-xs text-white/40 break-all">{target?.id}</p>
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.25em] text-white/40">Typ kuriera</label>
                  <div className="grid grid-cols-3 gap-2">
                    {COURIER_TYPES.map((ct) => (
                      <button
                        key={ct}
                        onClick={() => setCourierForm((p) => ({ ...p, courierType: ct }))}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                          courierForm.courierType === ct
                            ? 'border-white bg-white text-black'
                            : 'border-white/10 bg-white/5 text-white hover:bg-white/10'
                        }`}
                      >
                        {ct}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-white/30">LOCAL — kurier lokalny · INTERCITY — między miastami · INTERNATIONAL — zagraniczny</p>
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Zone ID (rejon) — opcjonalnie</label>
                  <input
                    value={courierForm.zoneId}
                    onChange={(e) => setCourierForm((p) => ({ ...p, zoneId: e.target.value }))}
                    placeholder="np. zone-warszawa-mokotow"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Hub źródłowy — opcjonalnie</label>
                  <input
                    value={courierForm.sourceHubId}
                    onChange={(e) => setCourierForm((p) => ({ ...p, sourceHubId: e.target.value }))}
                    placeholder="UUID hubu"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Hub docelowy — opcjonalnie</label>
                  <input
                    value={courierForm.targetHubId}
                    onChange={(e) => setCourierForm((p) => ({ ...p, targetHubId: e.target.value }))}
                    placeholder="UUID hubu"
                    className={inputCls}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={closeModal} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
                    Anuluj
                  </button>
                  <button
                    onClick={() => void handleAssignCourier()}
                    disabled={saving}
                    className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
                  >
                    {saving ? 'Zapisuję…' : 'Przypisz rejon'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {modal === 'add' && (
                  <div>
                    <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Email *</label>
                    <input type="email" value={form.email} onChange={sf('email')} placeholder="jan@wolfship.pl" className={inputCls} />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Imię *</label>
                    <input value={form.firstName} onChange={sf('firstName')} placeholder="Jan" className={inputCls} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Nazwisko *</label>
                    <input value={form.lastName} onChange={sf('lastName')} placeholder="Kowalski" className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.25em] text-white/40">Rola</label>
                  <select value={form.role} onChange={sf('role')} className={inputCls}>
                    {ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value} className="bg-black">{o.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={closeModal} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
                    Anuluj
                  </button>
                  <button
                    onClick={() => void (modal === 'add' ? handleAdd() : handleEdit())}
                    disabled={saving || !form.firstName || !form.lastName || (modal === 'add' && !form.email)}
                    className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
                  >
                    {saving ? 'Zapisuję…' : modal === 'add' ? 'Utwórz' : 'Zapisz'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Main ── */}
      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Admin</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Użytkownicy</h1>
              <p className="mt-3 text-sm text-white/60">
                Wszyscy użytkownicy systemu — dodawaj, edytuj i dezaktywuj konta.
              </p>
              {msg && <p className="mt-2 text-xs text-amber-300">{msg}</p>}
            </div>
            <div className="flex gap-3">
              <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:bg-white/10">
                <RefreshCw className="h-4 w-4" />
                Odśwież
              </button>
              <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">
                <Plus className="h-4 w-4" />
                Nowy użytkownik
              </button>
            </div>
          </div>
        </section>

        <section className="mt-6">
          {loading ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center text-sm text-white/45">
              Ładowanie użytkowników…
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center">
              <Users className="mx-auto mb-4 h-10 w-10 text-white/20" />
              <p className="text-sm text-white/45">Brak użytkowników w bazie danych.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div key={u.id} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold">{u.firstName} {u.lastName}</p>
                      <p className="mt-0.5 text-sm text-white/55">{u.email}</p>
                      <p className="mt-1 font-mono text-xs text-white/30">{u.id}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {u.roles.map((r) => (
                        <span
                          key={r}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${
                            r.includes('ADMIN')
                              ? 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                              : r.includes('COURIER')
                              ? 'border-sky-500/30 bg-sky-500/15 text-sky-300'
                              : 'border-white/10 bg-white/10 text-white/55'
                          }`}
                        >
                          {r.replace('ROLE_', '')}
                        </span>
                      ))}
                      <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                        u.active ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300' : 'border-red-500/30 bg-red-500/15 text-red-300'
                      }`}>
                        {u.active ? 'Aktywny' : 'Nieaktywny'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs text-white/30">
                    <span>Zarejestrowany: {u.createdAt}</span>
                    {!u.active && <span className="text-red-400/60">· Konto dezaktywowane</span>}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => openEdit(u)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
                    >
                      <Plus className="h-4 w-4" />
                      Edytuj
                    </button>
                    {u.roles.some((r) => r.includes('COURIER')) && (
                      <button
                        onClick={() => openCourier(u)}
                        className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-300 hover:bg-sky-500/20"
                      >
                        <MapPin className="h-4 w-4" />
                        Przypisz rejon
                      </button>
                    )}
                    <button
                      onClick={() => openDelete(u)}
                      className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                      Dezaktywuj
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
