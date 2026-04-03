import { useEffect, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { BtnPrimary } from "@/components/common/Button";
import { TextInput, FieldLabel } from "@/components/common/FormControls";

export function AccountView({ me, onChangePassword, busy }) {
  const [form, setForm] = useState({ email: me?.email || "", currentPassword: "", newPassword: "" });

  useEffect(() => {
    setForm((p) => ({ ...p, email: me?.email || "" }));
  }, [me?.email]);

  return (
    <div className="max-w-xl animate-fade-up bg-slate-900/50 border border-stone-500/40 rounded-2xl p-6">
      <h3 className="font-display text-2xl text-slate-200 mb-4">Zmiana hasła</h3>
      <div className="space-y-3">
        <div><FieldLabel>Email</FieldLabel><TextInput value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></div>
        <div><FieldLabel>Obecne hasło</FieldLabel><TextInput type="password" value={form.currentPassword} onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))} /></div>
        <div><FieldLabel>Nowe hasło (min 8)</FieldLabel><TextInput type="password" value={form.newPassword} onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))} /></div>
        <BtnPrimary disabled={busy} onClick={() => onChangePassword(form)}>
          <Icon n="lock" s={14} />Zmień hasło
        </BtnPrimary>
      </div>
    </div>
  );
}