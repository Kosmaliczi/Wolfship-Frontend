import { memo, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { BtnPrimary, BtnGhost, BtnDanger } from "@/components/common/Button";
import { TextInput, FieldLabel } from "@/components/common/FormControls";
import { ROLE_OPTIONS } from "@/utils/constants";

const EMPTY_FORM = { email: "", firstName: "", lastName: "", roles: ["ROLE_USER"] };

export const UsersView = memo(function UsersView({ users, onRefresh, onCreate, onUpdate, onDelete, onGetById, busy }) {
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [details, setDetails] = useState(null);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal("create"); };
  const openEdit = (u) => { setEditing(u); setForm({ email: u.email, firstName: u.firstName, lastName: u.lastName, roles: u.roles ?? ["ROLE_USER"] }); setModal("edit"); };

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
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center gap-2">
        <BtnPrimary onClick={openCreate}><Icon n="plus" s={14} />Nowy użytkownik</BtnPrimary>
        <BtnGhost onClick={onRefresh} disabled={busy}>Odśwież</BtnGhost>
      </div>

      {details && (
        <div className="rounded-2xl border border-stone-500/40 bg-slate-900/50 p-4">
          <p className="mb-2 text-xs uppercase tracking-[0.08em] text-slate-400">Szczegóły użytkownika (GET /users/{'{id}'})</p>
          <pre className="overflow-x-auto rounded-xl border border-stone-500/35 bg-slate-950/70 p-3 text-xs text-slate-200">{JSON.stringify(details, null, 2)}</pre>
        </div>
      )}

      <div className="bg-slate-900/50 border border-stone-500/40 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1.6fr_1fr_1fr_1.2fr_160px] px-5 py-3 bg-slate-950/80 border-b border-stone-500/35 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
          <span>Email</span><span>Imię</span><span>Nazwisko</span><span>Role</span><span>Akcje</span>
        </div>
        {users.map((u) => (
          <div key={u.id} className="grid grid-cols-[1.6fr_1fr_1fr_1.2fr_160px] items-center px-5 py-3 border-b border-stone-500/25 last:border-0 hover:bg-stone-500/10 text-[13px]">
            <span className="text-slate-200 truncate pr-2">{u.email}</span>
            <span className="text-slate-300">{u.firstName}</span>
            <span className="text-slate-300">{u.lastName}</span>
            <span className="text-slate-400 text-[12px] truncate">{u.roles?.join(", ") || "-"}</span>
            <div className="flex gap-1.5">
              <BtnGhost small disabled={busy} onClick={() => loadDetails(u.id)}><Icon n="search" s={13} /></BtnGhost>
              <BtnGhost small disabled={busy} onClick={() => openEdit(u)}><Icon n="edit" s={13} /></BtnGhost>
              <BtnDanger disabled={busy} onClick={() => onDelete(u.id)}><Icon n="trash" s={13} /></BtnDanger>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-5" onClick={() => setModal(null)}>
          <div className="bg-slate-900 border border-stone-500/40 rounded-2xl w-full max-w-lg p-6 animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl text-slate-100 mb-4">{modal === "create" ? "NOWY UŻYTKOWNIK" : "EDYCJA UŻYTKOWNIKA"}</h2>
            <div className="space-y-3">
              <div><FieldLabel>Email</FieldLabel><TextInput value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><FieldLabel>Imię</FieldLabel><TextInput value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} /></div>
                <div><FieldLabel>Nazwisko</FieldLabel><TextInput value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} /></div>
              </div>
              <div>
                <FieldLabel>Role</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {ROLE_OPTIONS.map((role) => (
                    <button key={role} onClick={() => toggleRole(role)} className={`px-3 py-1.5 rounded-lg text-xs border ${form.roles.includes(role) ? "bg-stone-500/20 border-stone-500/50 text-slate-200" : "bg-slate-900 border-slate-700 text-slate-400"}`}>
                      {role}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-stone-500/35 flex justify-end gap-2">
                <BtnGhost onClick={() => setModal(null)}>Anuluj</BtnGhost>
                <BtnPrimary disabled={busy || !form.roles.length} onClick={save}><Icon n="check" s={14} />Zapisz</BtnPrimary>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
