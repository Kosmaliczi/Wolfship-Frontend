import { memo, useState } from "react";
import { ROLE_OPTIONS } from "@/utils/constants";

const EMPTY_FORM = { email: "", firstName: "", lastName: "", roles: ["ROLE_USER"] };
const COLS = "2fr 1fr 1fr 1.4fr 160px";

export const UsersView = memo(function UsersView({ users, onRefresh, onCreate, onUpdate, onDelete, onGetById, busy }) {
  const [modal,   setModal]   = useState(null);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [details, setDetails] = useState(null);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal("create"); };
  const openEdit   = (u) => {
    setEditing(u);
    setForm({ email: u.email, firstName: u.firstName, lastName: u.lastName, roles: u.roles ?? ["ROLE_USER"] });
    setModal("edit");
  };

  const toggleRole = (role) =>
    setForm((p) => ({ ...p, roles: p.roles.includes(role) ? p.roles.filter((r) => r !== role) : [...p.roles, role] }));

  const save = async () => {
    const ok = modal === "create" ? await onCreate(form) : editing ? await onUpdate(editing.id, form) : false;
    if (ok) setModal(null);
  };

  const loadDetails = async (id) => {
    if (!id) return;
    const row = await onGetById(id);
    if (row) setDetails(row);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* ── Toolbar ── */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={openCreate}>
          + Nowy użytkownik
        </button>
        <button className="btn btn-ghost" onClick={onRefresh} disabled={busy}>
          Odśwież
        </button>
      </div>

      {/* ── Details panel ── */}
      {details && (
        <div style={{
          padding: "16px 20px",
          border: "1px solid var(--wf-w08)",
          background: "var(--wf-surface)",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--wf-w35)" }}>
              Szczegóły użytkownika
            </p>
            <button
              className="btn btn-ghost btn-small"
              onClick={() => setDetails(null)}
              style={{ fontSize: 10 }}
            >
              ✕ Zamknij
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 1, background: "var(--wf-w08)" }}>
            {[
              { label: "ID",      value: details.id },
              { label: "Email",   value: details.email },
              { label: "Imię",    value: details.firstName },
              { label: "Nazwisko",value: details.lastName },
              { label: "Role",    value: (details.roles ?? []).join(", ") || "—" },
            ].map(({ label, value }) => (
              <div key={label} style={{ padding: "12px 16px", background: "var(--wf-bg)" }}>
                <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)", marginBottom: 4 }}>
                  {label}
                </p>
                <p style={{ fontFamily: label === "ID" ? "var(--f-mono)" : "inherit", fontSize: 13, color: "var(--wf-w80)", wordBreak: "break-all" }}>
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div className="data-table-wrap">
        <div className="data-table-head" style={{ gridTemplateColumns: COLS }}>
          <span>Email</span>
          <span>Imię</span>
          <span>Nazwisko</span>
          <span>Role</span>
          <span style={{ textAlign: "right" }}>Akcje</span>
        </div>

        {users.length === 0 ? (
          <div style={{ padding: "40px 24px", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--f-display)", fontSize: 28, letterSpacing: "0.06em", color: "var(--wf-w35)", marginBottom: 8 }}>
              BRAK UŻYTKOWNIKÓW
            </p>
            <p style={{ fontSize: 13, color: "var(--wf-w35)" }}>Utwórz pierwszego użytkownika</p>
          </div>
        ) : (
          users.map((u) => (
            <div key={u.id} className="data-table-row" style={{ gridTemplateColumns: COLS }}>
              <span style={{ fontSize: 13, color: "var(--wf-w90)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {u.email}
              </span>
              <span style={{ fontSize: 13, color: "var(--wf-w70)" }}>{u.firstName}</span>
              <span style={{ fontSize: 13, color: "var(--wf-w70)" }}>{u.lastName}</span>
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                {(u.roles ?? []).map((r) => (
                  <span key={r} style={{
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    padding: "2px 7px",
                    background: r.includes("ADMIN") ? "rgba(244,199,77,0.12)" : "rgba(255,255,255,0.06)",
                    border: `1px solid ${r.includes("ADMIN") ? "rgba(244,199,77,0.28)" : "var(--wf-w08)"}`,
                    color: r.includes("ADMIN") ? "#fde68a" : "var(--wf-w60)",
                  }}>
                    {r.replace("ROLE_", "")}
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <button
                  className="btn btn-ghost btn-small"
                  disabled={busy}
                  onClick={() => loadDetails(u.id)}
                  title="Szczegóły"
                >
                  ⊙
                </button>
                <button
                  className="btn btn-ghost btn-small"
                  disabled={busy}
                  onClick={() => openEdit(u)}
                  title="Edytuj"
                >
                  ✎
                </button>
                <button
                  className="btn btn-danger btn-small"
                  disabled={busy}
                  onClick={() => onDelete(u.id)}
                  title="Usuń"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-box" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {modal === "create" ? "Nowy użytkownik" : "Edycja użytkownika"}
            </h2>
            <div style={{ display: "grid", gap: 14 }}>
              <div>
                <label className="form-label">Email</label>
                <input
                  className="input"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  type="email"
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label className="form-label">Imię</label>
                  <input className="input" value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} />
                </div>
                <div>
                  <label className="form-label">Nazwisko</label>
                  <input className="input" value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ marginBottom: 10 }}>Role</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {ROLE_OPTIONS.map((role) => {
                    const active = form.roles.includes(role);
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => toggleRole(role)}
                        style={{
                          padding: "7px 14px",
                          border: `1px solid ${active ? "var(--wf-accent)" : "var(--wf-w25)"}`,
                          background: active ? "rgba(244,199,77,0.1)" : "transparent",
                          color: active ? "var(--wf-accent)" : "var(--wf-w60)",
                          cursor: "pointer",
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          transition: "all 0.18s ease",
                        }}
                      >
                        {role.replace("ROLE_", "")}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: "1px solid var(--wf-w08)" }}>
                <button className="btn btn-ghost" onClick={() => setModal(null)}>Anuluj</button>
                <button className="btn btn-primary" disabled={busy || !form.roles.length} onClick={save}>
                  {busy ? "Zapisuję..." : "✓ Zapisz"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
