import { memo, useDeferredValue, useMemo, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge } from "@/components/common/Badge";
import { BtnPrimary, BtnGhost, BtnDanger } from "@/components/common/Button";
import { TextInput, FieldLabel, SelectInput } from "@/components/common/FormControls";

const EMPTY_FORM = {
  senderName: "", senderEmail: "", senderPhone: "", senderStreet: "", senderHouse: "", senderCity: "", senderZip: "",
  receiverName: "", receiverEmail: "", receiverPhone: "", receiverStreet: "", receiverHouse: "", receiverCity: "", receiverZip: "",
  size: "M",
};

export const PackagesView = memo(function PackagesView({ packages, onRefresh, onCreate, onCancel, busy, trackingRequest }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const deferredSearch = useDeferredValue(search);

  const handleDownloadLabel = async (labelDownloadUrl, trackingNumber) => {
    try {
      const normalizedPath = (() => {
        if (!labelDownloadUrl) return null;

        const apiPrefix = "/api/v1";
        const absolute = labelDownloadUrl.startsWith("http://") || labelDownloadUrl.startsWith("https://");
        const rawPath = absolute
          ? (() => {
              const parsed = new URL(labelDownloadUrl);
              return `${parsed.pathname}${parsed.search}${parsed.hash}`;
            })()
          : labelDownloadUrl;

        return rawPath.startsWith(apiPrefix)
          ? rawPath.slice(apiPrefix.length)
          : rawPath;
      })();

      if (!normalizedPath) {
        throw new Error("Brak URL etykiety");
      }

      const response = await trackingRequest(normalizedPath, {
        method: "GET",
        responseType: "blob"
      });
      
      // Tworzenie link do pobrania
      const url = window.URL.createObjectURL(response);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${trackingNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Błąd podczas pobierania etykiety:", error);
    }
  };

  const filtered = useMemo(() => {
    const q = deferredSearch.toLowerCase();
    return packages.filter((p) => {
      const okSearch = !q || [p.tracking, p.sender, p.recipient, p.origin, p.destination].some((v) => String(v).toLowerCase().includes(q));
      const okFilter = filter === "all" || p.status === filter;
      return okSearch && okFilter;
    });
  }, [packages, deferredSearch, filter]);

  const handleCreate = async () => {
    const payload = {
      senderAddress: {
        fullName: form.senderName, email: form.senderEmail, phoneNumber: form.senderPhone,
        street: form.senderStreet, houseNumber: form.senderHouse, apartmentNumber: "",
        country: "PL", city: form.senderCity, zipCode: form.senderZip,
      },
      receiverAddress: {
        fullName: form.receiverName, email: form.receiverEmail, phoneNumber: form.receiverPhone,
        street: form.receiverStreet, houseNumber: form.receiverHouse, apartmentNumber: "",
        country: "PL", city: form.receiverCity, zipCode: form.receiverZip,
      },
      size: form.size,
    };
    const ok = await onCreate(payload);
    if (ok) { setModal(false); setForm(EMPTY_FORM); }
  };

  const f = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Icon n="search" s={14} cls="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input className="bg-slate-900 border border-slate-800 text-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-slate-600 focus:outline-none focus:border-stone-500/60 w-72 transition-all" placeholder="Szukaj tracking / nadawca / odbiorca" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <SelectInput value={filter} onChange={(e) => setFilter(e.target.value)} className="w-48">
          <option value="all">Wszystkie</option>
          <option value="pending">Utworzone</option>
          <option value="warehouse">W hubie</option>
          <option value="transit">W transporcie</option>
          <option value="delivered">Dostarczone</option>
          <option value="cancelled">Anulowane</option>
        </SelectInput>
        <BtnGhost onClick={onRefresh} disabled={busy}>Odśwież</BtnGhost>
        <div className="ml-auto">
          <BtnPrimary onClick={() => setModal(true)}><Icon n="plus" s={14} />Nowa przesyłka</BtnPrimary>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1.3fr_1.2fr_1.2fr_1fr_1fr_1fr_120px] px-5 py-3 bg-slate-950/80 border-b border-stone-500/35 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
          <span>Tracking</span><span>Nadawca</span><span>Odbiorca</span><span>Trasa</span><span>Rozmiar</span><span>Status</span><span>Akcje</span>
        </div>
        {filtered.map((pkg) => (
          <div key={pkg.id} className="grid grid-cols-[1.3fr_1.2fr_1.2fr_1fr_1fr_1fr_120px] items-center px-5 py-3 border-b border-stone-500/25 last:border-0 hover:bg-stone-500/10 text-[13px]">
            <span className="font-mono text-[11px] text-slate-300">{pkg.tracking}</span>
            <span className="text-slate-200 truncate pr-2">{pkg.sender}</span>
            <span className="text-slate-400 truncate pr-2">{pkg.recipient}</span>
            <span className="text-slate-400 text-[12px] truncate">{pkg.origin} → {pkg.destination}</span>
            <span className="font-mono text-slate-300">{pkg.size}</span>
            <Badge status={pkg.status} />
            <div className="flex gap-1.5">
              <BtnDanger disabled={busy || pkg.status === "cancelled" || pkg.status === "delivered"} onClick={() => onCancel(pkg.tracking)}>
                <Icon n="trash" s={13} />
              </BtnDanger>
              {pkg.raw.labelDownloadUrl && (
                <button 
                  onClick={() => handleDownloadLabel(pkg.raw.labelDownloadUrl, pkg.tracking)}
                  className="inline-flex items-center gap-2 px-2 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-slate-100 hover:border-stone-500 transition-colors"
                  title="Pobierz etykietę"
                >
                  <Icon n="download" s={13} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-5" onClick={() => setModal(false)}>
          <div className="bg-slate-900 border border-stone-500/40 rounded-2xl w-full max-w-5xl p-7 animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl text-slate-100 tracking-wide">NOWA PRZESYŁKA</h2>
              <BtnGhost onClick={() => setModal(false)} small><Icon n="x" s={14} /></BtnGhost>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {["sender", "receiver"].map((side) => (
                <div key={side} className="space-y-3">
                  <p className="text-sm text-slate-300 font-semibold">{side === "sender" ? "Nadawca" : "Odbiorca"}</p>
                  <div><FieldLabel>Imię i nazwisko</FieldLabel><TextInput value={form[`${side}Name`]} onChange={f(`${side}Name`)} /></div>
                  <div><FieldLabel>Email</FieldLabel><TextInput value={form[`${side}Email`]} onChange={f(`${side}Email`)} /></div>
                  <div><FieldLabel>Telefon</FieldLabel><TextInput value={form[`${side}Phone`]} onChange={f(`${side}Phone`)} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><FieldLabel>Ulica</FieldLabel><TextInput value={form[`${side}Street`]} onChange={f(`${side}Street`)} /></div>
                    <div><FieldLabel>Nr domu</FieldLabel><TextInput value={form[`${side}House`]} onChange={f(`${side}House`)} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><FieldLabel>Miasto</FieldLabel><TextInput value={form[`${side}City`]} onChange={f(`${side}City`)} /></div>
                    <div><FieldLabel>Kod pocztowy</FieldLabel><TextInput value={form[`${side}Zip`]} onChange={f(`${side}Zip`)} /></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-3 border-t border-stone-500/35 pt-4">
              <FieldLabel>Rozmiar</FieldLabel>
              <SelectInput value={form.size} onChange={f("size")} className="w-28">
                {["S", "M", "L", "XL"].map((s) => <option key={s} value={s}>{s}</option>)}
              </SelectInput>
              <div className="ml-auto flex gap-2">
                <BtnGhost onClick={() => setModal(false)}>Anuluj</BtnGhost>
                <BtnPrimary disabled={busy} onClick={handleCreate}><Icon n="check" s={14} />Wyślij</BtnPrimary>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
