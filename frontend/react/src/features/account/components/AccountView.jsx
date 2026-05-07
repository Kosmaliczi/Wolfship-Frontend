import { useState } from "react";

export function AccountView({ me, onChangePassword, busy }) {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const email = me?.email || "";
  const roles = me?.roles ?? [];

  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 560 }}>
      {/* Profile info */}
      <div style={{
        border: "1px solid var(--wf-w08)",
        background: "var(--wf-surface)",
        padding: "24px",
      }}>
        <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--wf-accent)", marginBottom: 16 }}>
          Twoje konto
        </p>
        <div style={{ display: "grid", gap: 1, background: "var(--wf-w08)" }}>
          <div style={{ padding: "12px 16px", background: "var(--wf-bg)" }}>
            <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)", marginBottom: 4 }}>
              Email
            </p>
            <p style={{ fontSize: 14, color: "var(--wf-w90)" }}>{email || "—"}</p>
          </div>
          <div style={{ padding: "12px 16px", background: "var(--wf-bg)" }}>
            <p style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)", marginBottom: 6 }}>
              Role
            </p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {roles.length ? roles.map((r) => (
                <span key={r} style={{
                  fontSize: 9, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em",
                  padding: "3px 10px",
                  background: r.includes("ADMIN") ? "rgba(244,199,77,0.12)" : "rgba(255,255,255,0.06)",
                  border: `1px solid ${r.includes("ADMIN") ? "rgba(244,199,77,0.28)" : "var(--wf-w08)"}`,
                  color: r.includes("ADMIN") ? "#fde68a" : "var(--wf-w60)",
                }}>
                  {r.replace("ROLE_", "")}
                </span>
              )) : <span style={{ fontSize: 13, color: "var(--wf-w35)" }}>Brak</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div style={{
        border: "1px solid var(--wf-w08)",
        background: "var(--wf-surface)",
        padding: "24px",
      }}>
        <p style={{
          fontFamily: "var(--f-display)",
          fontSize: 26, letterSpacing: "0.06em", textTransform: "uppercase",
          color: "var(--wf-w100)", marginBottom: 20,
        }}>
          Zmiana hasła
        </p>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label className="form-label">Obecne hasło</label>
            <input
              className="input"
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
            />
          </div>
          <div>
            <label className="form-label">Nowe hasło (min. 8 znaków)</label>
            <input
              className="input"
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
          </div>
          <div>
            <button
              className="btn btn-primary"
              disabled={busy || !form.currentPassword || form.newPassword.length < 8}
              onClick={() => onChangePassword({ ...form, email })}
            >
              {busy ? "Zmieniam..." : "✓ Zmień hasło"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
