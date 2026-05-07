import { memo, useDeferredValue, useMemo, useState } from "react";
import { Badge } from "@/components/common/Badge";

const EMPTY_FORM = {
  senderName: "", senderEmail: "", senderPhone: "", senderStreet: "", senderHouse: "", senderCity: "", senderZip: "",
  receiverName: "", receiverEmail: "", receiverPhone: "", receiverStreet: "", receiverHouse: "", receiverCity: "", receiverZip: "",
  size: "M",
};

const COLS = "1.6fr 1.3fr 1.3fr 1fr 80px 110px 100px";

const SizeInfo = { S: "0.5 kg", M: "2 kg", L: "6 kg", XL: "12 kg" };

export const PackagesView = memo(function PackagesView({ packages, onRefresh, onCreate, onCancel, busy, trackingRequest }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState(EMPTY_FORM);
  const deferred            = useDeferredValue(search);

  const downloadLabel = async (labelDownloadUrl, trackingNumber) => {
    try {
      const rawPath = (() => {
        if (!labelDownloadUrl) return null;
        const apiPrefix = "/api/v1";
        if (labelDownloadUrl.startsWith("http://") || labelDownloadUrl.startsWith("https://")) {
          const parsed = new URL(labelDownloadUrl);
          const p = `${parsed.pathname}${parsed.search}${parsed.hash}`;
          return p.startsWith(apiPrefix) ? p.slice(apiPrefix.length) : p;
        }
        return labelDownloadUrl.startsWith(apiPrefix)
          ? labelDownloadUrl.slice(apiPrefix.length)
          : labelDownloadUrl;
      })();
      if (!rawPath) throw new Error("Brak URL");
      const blob = await trackingRequest(rawPath, { method: "GET", responseType: "blob" });
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `${trackingNumber}.pdf`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Label download error:", err);
    }
  };

  const filtered = useMemo(() => {
    const q = deferred.toLowerCase();
    return packages.filter((p) => {
      const okSearch = !q || [p.tracking, p.sender, p.recipient, p.origin, p.destination].some((v) => String(v ?? "").toLowerCase().includes(q));
      const okFilter = filter === "all" || p.status === filter;
      return okSearch && okFilter;
    });
  }, [packages, deferred, filter]);

  const f = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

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

  return (
    <>
      {/* ── Toolbar ── */}
      <div style={{
        display: "flex",
        gap: 10,
        alignItems: "center",
        flexWrap: "wrap",
        marginBottom: 16,
        padding: "14px 18px",
        border: "1px solid var(--wf-w08)",
        background: "var(--wf-surface)",
      }}>
        <input
          className="input"
          placeholder="Szukaj: tracking / nadawca / odbiorca..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <div style={{ position: "relative", display: "inline-flex", minWidth: 180 }}>
          <select
            className="select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ paddingRight: 32 }}
          >
            <option value="all">Wszystkie statusy</option>
            <option value="pending">Utworzone</option>
            <option value="warehouse">W hubie</option>
            <option value="transit">W transporcie</option>
            <option value="delivered">Dostarczone</option>
            <option value="cancelled">Anulowane</option>
          </select>
          <svg style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--wf-w60)" }} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="6 9 12 15 18 9" /></svg>
        </div>
        <button className="btn btn-ghost" onClick={onRefresh} disabled={busy} style={{ flexShrink: 0 }}>
          Odśwież
        </button>
        <button className="btn btn-primary" onClick={() => setModal(true)} style={{ flexShrink: 0 }}>
          + Nowa przesyłka
        </button>
      </div>

      {/* ── Table ── */}
      <div className="data-table-wrap">
        {/* Header */}
        <div
          className="data-table-head"
          style={{ gridTemplateColumns: COLS }}
        >
          <span>Tracking</span>
          <span>Nadawca</span>
          <span>Odbiorca</span>
          <span>Trasa</span>
          <span>Rozmiar</span>
          <span>Status</span>
          <span style={{ textAlign: "right" }}>Akcje</span>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <p style={{
              fontFamily: "var(--f-display)",
              fontSize: 32,
              letterSpacing: "0.06em",
              color: "var(--wf-w35)",
              marginBottom: 8,
            }}>BRAK WYNIKÓW</p>
            <p style={{ fontSize: 13, color: "var(--wf-w35)" }}>
              {search || filter !== "all" ? "Zmień kryteria wyszukiwania" : "Brak przesyłek — utwórz pierwszą"}
            </p>
          </div>
        ) : (
          filtered.map((pkg) => (
            <div key={pkg.id} className="data-table-row" style={{ gridTemplateColumns: COLS }}>
              <span style={{ fontFamily: "var(--f-mono)", fontSize: 12, color: "var(--wf-accent)" }}>
                {pkg.tracking}
              </span>
              <span style={{ fontSize: 13, color: "var(--wf-w80)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {pkg.sender}
              </span>
              <span style={{ fontSize: 13, color: "var(--wf-w60)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {pkg.recipient}
              </span>
              <span style={{ fontSize: 12, color: "var(--wf-w60)" }}>
                {pkg.origin} → {pkg.destination}
              </span>
              <span style={{ fontFamily: "var(--f-mono)", fontSize: 12, color: "var(--wf-w60)" }}>
                {pkg.size}
              </span>
              <Badge status={pkg.status} />
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <button
                  className="btn btn-danger btn-small"
                  disabled={busy || pkg.status === "cancelled" || pkg.status === "delivered"}
                  onClick={() => onCancel(pkg.tracking)}
                  title="Anuluj"
                >
                  ✕
                </button>
                {pkg.raw.labelDownloadUrl && (
                  <button
                    className="btn btn-ghost btn-small"
                    onClick={() => downloadLabel(pkg.raw.labelDownloadUrl, pkg.tracking)}
                    title="Pobierz etykietę PDF"
                  >
                    ↓
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Create modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div
            className="modal-box"
            style={{ maxWidth: 900 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="modal-title">Nowa przesyłka</h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
              {(["sender", "receiver"]).map((side) => (
                <div key={side}>
                  <p style={{
                    fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.18em", color: "var(--wf-accent)",
                    marginBottom: 16, paddingBottom: 10,
                    borderBottom: "1px solid var(--wf-w08)",
                  }}>
                    {side === "sender" ? "Nadawca" : "Odbiorca"}
                  </p>
                  <div style={{ display: "grid", gap: 12 }}>
                    {[
                      { key: `${side}Name`,   label: "Imię i nazwisko" },
                      { key: `${side}Email`,  label: "Email" },
                      { key: `${side}Phone`,  label: "Telefon" },
                    ].map(({ key, label }) => (
                      <div key={key}>
                        <label className="form-label">{label}</label>
                        <input className="input" value={form[key]} onChange={f(key)} />
                      </div>
                    ))}
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
                      <div>
                        <label className="form-label">Ulica</label>
                        <input className="input" value={form[`${side}Street`]} onChange={f(`${side}Street`)} />
                      </div>
                      <div>
                        <label className="form-label">Nr domu</label>
                        <input className="input" value={form[`${side}House`]} onChange={f(`${side}House`)} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
                      <div>
                        <label className="form-label">Miasto</label>
                        <input className="input" value={form[`${side}City`]} onChange={f(`${side}City`)} />
                      </div>
                      <div>
                        <label className="form-label">Kod pocztowy</label>
                        <input className="input" value={form[`${side}Zip`]} onChange={f(`${side}Zip`)} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Size selector */}
            <div style={{
              marginTop: 28, paddingTop: 24,
              borderTop: "1px solid var(--wf-w08)",
              display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap",
            }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Rozmiar paczki</label>
              <div style={{ display: "flex", gap: 8 }}>
                {["S", "M", "L", "XL"].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, size: sz }))}
                    style={{
                      padding: "8px 18px",
                      border: `1px solid ${form.size === sz ? "var(--wf-accent)" : "var(--wf-w25)"}`,
                      background: form.size === sz ? "rgba(244,199,77,0.12)" : "transparent",
                      color: form.size === sz ? "var(--wf-accent)" : "var(--wf-w70)",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {sz}
                    <span style={{ display: "block", fontSize: 9, fontWeight: 400, color: "inherit", opacity: 0.7 }}>
                      {SizeInfo[sz]}
                    </span>
                  </button>
                ))}
              </div>

              <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
                <button className="btn btn-ghost" onClick={() => setModal(false)}>
                  Anuluj
                </button>
                <button className="btn btn-primary" disabled={busy} onClick={handleCreate}>
                  {busy ? "Tworzę..." : "✓ Utwórz przesyłkę"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
