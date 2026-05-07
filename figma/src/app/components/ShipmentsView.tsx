import { FileText, Package, Plus, RefreshCw, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SectionId } from '../data';
import { shipmentService } from '../services/apiClient';

interface ShipmentsViewProps {
  onNavigate: (view: SectionId) => void;
  onTrack: (trackingNumber: string) => void;
}

interface Shipment {
  id: string;
  trackingNumber: string;
  status: string;
  size: string;
  price: string;
  currency: string;
  senderCity: string;
  receiverName: string;
  receiverCity: string;
  createdAt: string;
  labelReady: boolean;
}

type AddrForm = {
  fullName: string;
  email: string;
  phoneNumber: string;
  street: string;
  houseNumber: string;
  city: string;
  zipCode: string;
};

const emptyAddr = (): AddrForm => ({
  fullName: '', email: '', phoneNumber: '',
  street: '', houseNumber: '', city: '', zipCode: '',
});

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30';

const sf =
  (set: React.Dispatch<React.SetStateAction<AddrForm>>, key: keyof AddrForm) =>
  (e: React.ChangeEvent<HTMLInputElement>) =>
    set((p) => ({ ...p, [key]: e.target.value }));

function AddrBlock({
  title, addr, setAddr,
}: { title: string; addr: AddrForm; setAddr: React.Dispatch<React.SetStateAction<AddrForm>> }) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/45">{title}</p>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-white/40">Imię i nazwisko *</label>
            <input value={addr.fullName} onChange={sf(setAddr, 'fullName')} placeholder="Jan Kowalski" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/40">Email *</label>
            <input type="email" value={addr.email} onChange={sf(setAddr, 'email')} placeholder="jan@example.com" className={inputCls} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-white/40">Telefon * (np. +48500123456)</label>
          <input value={addr.phoneNumber} onChange={sf(setAddr, 'phoneNumber')} placeholder="+48500123456" className={inputCls} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="mb-1 block text-xs text-white/40">Ulica *</label>
            <input value={addr.street} onChange={sf(setAddr, 'street')} placeholder="ul. Marszałkowska" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/40">Nr domu *</label>
            <input value={addr.houseNumber} onChange={sf(setAddr, 'houseNumber')} placeholder="12A" className={inputCls} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-white/40">Miasto *</label>
            <input value={addr.city} onChange={sf(setAddr, 'city')} placeholder="Warszawa" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/40">Kod pocztowy *</label>
            <input value={addr.zipCode} onChange={sf(setAddr, 'zipCode')} placeholder="00-001" className={inputCls} />
          </div>
        </div>
      </div>
    </div>
  );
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
  return isNaN(d.getTime()) ? v : d.toLocaleDateString('pl-PL');
};

export function ShipmentsView({ onNavigate, onTrack }: ShipmentsViewProps) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sender, setSender] = useState<AddrForm>(emptyAddr());
  const [receiver, setReceiver] = useState<AddrForm>(emptyAddr());
  const [size, setSize] = useState<'S' | 'M' | 'L' | 'XL'>('M');

  const load = async () => {
    setLoading(true);
    setMsg('');
    const data = await shipmentService.getMyShipments();
    if (Array.isArray(data)) {
      setShipments(
        data.map((s: any) => ({
          id: s.id,
          trackingNumber: s.trackingNumber,
          status: s.status ?? 'CREATED',
          size: s.size ?? '—',
          price: s.price != null ? `${s.price} ${s.currency ?? 'PLN'}` : '—',
          currency: s.currency ?? 'PLN',
          senderCity: s.senderAddress?.city ?? '—',
          receiverName: s.receiverAddress?.fullName ?? '—',
          receiverCity: s.receiverAddress?.city ?? '—',
          createdAt: fmt(s.createdAt),
          labelReady: !!s.labelDownloadUrl,
        })),
      );
    } else {
      setMsg('Nie udało się pobrać przesyłek z backendu.');
    }
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const handleLabel = async (tracking: string) => {
    setMsg('');
    const blob = await shipmentService.getLabel(tracking);
    if (blob) {
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setMsg(`Nie udało się pobrać etykiety dla ${tracking}.`);
    }
  };

  const handleCancel = async (tracking: string) => {
    if (!confirm(`Anulować przesyłkę ${tracking}?`)) return;
    setMsg('');
    const ok = await shipmentService.cancelShipment(tracking);
    if (ok) {
      setMsg(`Przesyłka ${tracking} anulowana.`);
      await load();
    } else {
      setMsg('Anulowanie nie powiodło się.');
    }
  };

  const handleCreate = async () => {
    const required: (keyof AddrForm)[] = ['fullName', 'email', 'phoneNumber', 'street', 'houseNumber', 'city', 'zipCode'];
    if (required.some((k) => !sender[k] || !receiver[k])) {
      setMsg('Uzupełnij wszystkie wymagane pola adresu.');
      return;
    }
    setCreating(true);
    setMsg('');
    const result = await shipmentService.createShipment({
      senderAddress: { ...sender, country: 'PL' },
      receiverAddress: { ...receiver, country: 'PL' },
      size,
    });
    setCreating(false);
    if (result) {
      const tn = (result as any).trackingNumber;
      setMsg(`Przesyłka ${tn} utworzona pomyślnie.`);
      setShowCreate(false);
      setSender(emptyAddr());
      setReceiver(emptyAddr());
      setSize('M');
      await load();
    } else {
      setMsg('Nie udało się utworzyć przesyłki — sprawdź dane adresowe.');
    }
  };

  return (
    <>
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <div className="my-8 w-full max-w-2xl rounded-[2rem] border border-white/10 bg-[#080808] p-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Nowa przesyłka</h3>
              <button onClick={() => setShowCreate(false)} className="text-white/40 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-8">
              <AddrBlock title="Adres nadawcy" addr={sender} setAddr={setSender} />
              <div className="border-t border-white/10" />
              <AddrBlock title="Adres odbiorcy" addr={receiver} setAddr={setReceiver} />
              <div className="border-t border-white/10" />
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/45">Rozmiar paczki</p>
                <div className="grid grid-cols-4 gap-3">
                  {(['S', 'M', 'L', 'XL'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors ${
                        size === s ? 'border-white bg-white text-black' : 'border-white/10 bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-white/35">S = 15 PLN · M = 20 PLN · L = 30 PLN · XL = 50 PLN</p>
              </div>
              {msg && <p className="text-xs text-amber-300">{msg}</p>}
              <div className="flex gap-3">
                <button onClick={() => setShowCreate(false)} className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white">
                  Anuluj
                </button>
                <button
                  onClick={() => void handleCreate()}
                  disabled={creating}
                  className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-50"
                >
                  {creating ? 'Tworzę…' : 'Utwórz przesyłkę'}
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
              <p className="text-xs uppercase tracking-[0.35em] text-white/45">Moje przesyłki</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Przesyłki</h1>
              <p className="mt-3 text-sm text-white/60">
                Twoje przesyłki z bazy danych — pobierz etykietę PDF lub anuluj.
              </p>
              {msg && <p className="mt-2 text-xs text-amber-300">{msg}</p>}
            </div>
            <div className="flex gap-3">
              <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:bg-white/10">
                <RefreshCw className="h-4 w-4" />
                Odśwież
              </button>
              <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5">
                <Plus className="h-4 w-4" />
                Nowa przesyłka
              </button>
            </div>
          </div>
        </section>

        <section className="mt-6">
          {loading ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center text-sm text-white/45">
              Ładowanie przesyłek z backendu…
            </div>
          ) : shipments.length === 0 ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-12 text-center">
              <Package className="mx-auto mb-4 h-10 w-10 text-white/20" />
              <p className="text-sm text-white/45">Nie masz jeszcze żadnych przesyłek.</p>
              <button onClick={() => setShowCreate(true)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black">
                <Plus className="h-4 w-4" />
                Utwórz pierwszą przesyłkę
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {shipments.map((s) => (
                <div key={s.id} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-sm text-white/50">{s.trackingNumber}</p>
                      <p className="mt-1 text-lg font-semibold">{s.receiverName} — {s.receiverCity}</p>
                      <p className="mt-0.5 text-sm text-white/50">Nadawca: {s.senderCity} · Rozmiar: {s.size} · Cena: {s.price}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${STATUS_COLOR[s.status] ?? STATUS_COLOR.CREATED}`}>
                        {s.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-white/35">{s.createdAt}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => void handleLabel(s.trackingNumber)}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                    >
                      <FileText className="h-4 w-4" />
                      Etykieta PDF
                    </button>
                    <button
                      onClick={() => onTrack(s.trackingNumber)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
                    >
                      <Search className="h-4 w-4" />
                      Śledź
                    </button>
                    {s.status !== 'DELIVERED' && s.status !== 'CANCELLED' && (
                      <button
                        onClick={() => void handleCancel(s.trackingNumber)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-500/25 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20"
                      >
                        <X className="h-4 w-4" />
                        Anuluj
                      </button>
                    )}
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
