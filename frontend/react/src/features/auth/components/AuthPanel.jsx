import { useState } from "react";

export function AuthPanel({ mode, setMode, onLogin, onRegister, loading, error }) {
  const [loginEmail,    setLoginEmail]    = useState("admin@wolfship.com");
  const [loginPassword, setLoginPassword] = useState("admin");
  const [reg, setReg] = useState({ email: "", password: "", firstName: "", lastName: "" });

  const rf = (key) => (e) => setReg((p) => ({ ...p, [key]: e.target.value }));

  return (
    <div style={{
      maxWidth: 480,
      margin: "60px auto 0",
      border: "1px solid var(--wf-w15)",
      background: "rgba(10,10,10,0.9)",
      padding: "40px 40px 36px",
    }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <p style={{
          fontSize: 9, fontWeight: 700, textTransform: "uppercase",
          letterSpacing: "0.2em", color: "var(--wf-accent)", marginBottom: 8,
        }}>
          — Wolfship Platform
        </p>
        <h1 style={{
          fontFamily: "var(--f-display)",
          fontSize: 40,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--wf-w100)",
          lineHeight: 0.95,
          marginBottom: 4,
        }}>
          {mode === "login" ? "Logowanie" : "Rejestracja"}
        </h1>
        <p style={{ fontSize: 13, color: "var(--wf-w60)" }}>
          {mode === "login"
            ? "Wpisz dane konta aby uzyskać dostęp"
            : "Utwórz nowe konto w systemie"}
        </p>
      </div>

      {/* Mode toggle */}
      <div style={{
        display: "flex",
        gap: 0,
        marginBottom: 28,
        borderBottom: "1px solid var(--wf-w08)",
      }}>
        {(["login", "register"]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            style={{
              padding: "8px 20px 10px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: mode === m ? "var(--wf-accent)" : "var(--wf-w35)",
              borderBottom: `2px solid ${mode === m ? "var(--wf-accent)" : "transparent"}`,
              marginBottom: "-1px",
              transition: "color 0.18s ease, border-color 0.18s ease",
            }}
          >
            {m === "login" ? "Logowanie" : "Rejestracja"}
          </button>
        ))}
      </div>

      {/* Login form */}
      {mode === "login" ? (
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label className="form-label">Email</label>
            <input
              className="input"
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onLogin(loginEmail, loginPassword)}
            />
          </div>
          <div>
            <label className="form-label">Hasło</label>
            <input
              className="input"
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onLogin(loginEmail, loginPassword)}
            />
          </div>
          {error && (
            <p style={{ fontSize: 13, color: "var(--wf-err)", fontWeight: 600 }}>✕ {error}</p>
          )}
          <button
            className="btn btn-primary"
            disabled={loading}
            onClick={() => onLogin(loginEmail, loginPassword)}
            style={{ marginTop: 4, width: "100%", padding: "13px 24px" }}
          >
            {loading ? "Logowanie..." : "Zaloguj się →"}
          </button>
          <p style={{ fontSize: 11, color: "var(--wf-w35)", textAlign: "center" }}>
            Demo: admin@wolfship.com / admin
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label className="form-label">Imię</label>
              <input className="input" value={reg.firstName} onChange={rf("firstName")} />
            </div>
            <div>
              <label className="form-label">Nazwisko</label>
              <input className="input" value={reg.lastName} onChange={rf("lastName")} />
            </div>
          </div>
          <div>
            <label className="form-label">Email</label>
            <input className="input" type="email" value={reg.email} onChange={rf("email")} />
          </div>
          <div>
            <label className="form-label">Hasło (min. 8 znaków)</label>
            <input className="input" type="password" value={reg.password} onChange={rf("password")} />
          </div>
          {error && (
            <p style={{ fontSize: 13, color: "var(--wf-err)", fontWeight: 600 }}>✕ {error}</p>
          )}
          <button
            className="btn btn-primary"
            disabled={loading}
            onClick={() => onRegister(reg)}
            style={{ marginTop: 4, width: "100%", padding: "13px 24px" }}
          >
            {loading ? "Rejestrowanie..." : "Zarejestruj się →"}
          </button>
        </div>
      )}
    </div>
  );
}
