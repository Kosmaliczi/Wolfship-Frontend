import { useState } from "react";
import { BtnPrimary, BtnGhost } from "@/components/common/Button";
import { TextInput, FieldLabel } from "@/components/common/FormControls";

export function AuthPanel({ mode, setMode, onLogin, onRegister, loading, error }) {
  const [loginEmail, setLoginEmail] = useState("admin@wolfship.com");
  const [loginPassword, setLoginPassword] = useState("admin");
  const [registerForm, setRegisterForm] = useState({ email: "", password: "", firstName: "", lastName: "" });

  return (
    <div className="max-w-md mx-auto mt-16 bg-slate-900/60 border border-stone-500/40 rounded-2xl p-6">
      <h2 className="font-display text-3xl text-slate-200 mb-1">WOLFSHIP AUTH</h2>
      <div className="flex gap-2 mb-4">
        <BtnGhost small onClick={() => setMode("login")} disabled={mode === "login"}>Login</BtnGhost>
        <BtnGhost small onClick={() => setMode("register")} disabled={mode === "register"}>Register</BtnGhost>
      </div>

      {mode === "login" ? (
        <div className="space-y-3">
          <div><FieldLabel>Email</FieldLabel><TextInput value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} /></div>
          <div><FieldLabel>Hasło</FieldLabel><TextInput type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <BtnPrimary disabled={loading} onClick={() => onLogin(loginEmail, loginPassword)}>
            {loading ? "Logowanie..." : "Zaloguj"}
          </BtnPrimary>
        </div>
      ) : (
        <div className="space-y-3">
          <div><FieldLabel>Imię</FieldLabel><TextInput value={registerForm.firstName} onChange={(e) => setRegisterForm((p) => ({ ...p, firstName: e.target.value }))} /></div>
          <div><FieldLabel>Nazwisko</FieldLabel><TextInput value={registerForm.lastName} onChange={(e) => setRegisterForm((p) => ({ ...p, lastName: e.target.value }))} /></div>
          <div><FieldLabel>Email</FieldLabel><TextInput value={registerForm.email} onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))} /></div>
          <div><FieldLabel>Hasło</FieldLabel><TextInput type="password" value={registerForm.password} onChange={(e) => setRegisterForm((p) => ({ ...p, password: e.target.value }))} /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <BtnPrimary disabled={loading} onClick={() => onRegister(registerForm)}>
            {loading ? "Rejestrowanie..." : "Zarejestruj"}
          </BtnPrimary>
        </div>
      )}
    </div>
  );
}
