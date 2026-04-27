import { memo, useState } from "react";
import { BtnGhost, BtnPrimary } from "@/components/common/Button";
import { FieldLabel, SelectInput, TextInput } from "@/components/common/FormControls";
import { Icon } from "@/components/common/Icon";

const EMPTY_ASSIGN = {
  userId: "",
  courierType: "ZONE_COURIER",
  zoneId: "",
  sourceHubId: "",
  targetHubId: "",
};

export const OperationsView = memo(function OperationsView({
  isAdmin,
  isCourier,
  busy,
  myTasks,
  unassignedTasks,
  courier,
  onLoadMyTasks,
  onLoadUnassignedTasks,
  onScanShipment,
  onAssignCourier,
  onGetCourierById,
}) {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [courierIdLookup, setCourierIdLookup] = useState("");
  const [assignForm, setAssignForm] = useState(EMPTY_ASSIGN);

  const submitScan = async () => {
    await onScanShipment({
      trackingNumber: trackingNumber.trim() || undefined,
      shipmentId: shipmentId.trim() || undefined,
    });
  };

  const submitAssign = async () => {
    await onAssignCourier({
      userId: assignForm.userId.trim(),
      courierType: assignForm.courierType,
      zoneId: assignForm.zoneId.trim() || undefined,
      sourceHubId: assignForm.sourceHubId.trim() || undefined,
      targetHubId: assignForm.targetHubId.trim() || undefined,
    });
  };

  const submitCourierLookup = async () => {
    if (!courierIdLookup.trim()) return;
    await onGetCourierById(courierIdLookup.trim());
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-stone-500/40 bg-slate-900/50 p-5">
          <h3 className="font-display text-xl text-slate-100">Skanowanie przesyłki</h3>
          <div>
            <FieldLabel>Tracking number</FieldLabel>
            <TextInput value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="np. WLF-20260331-XXXX" />
          </div>
          <div>
            <FieldLabel>ID przesyłki (opcjonalnie)</FieldLabel>
            <TextInput value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} placeholder="UUID przesyłki" />
          </div>
          <div className="flex gap-2">
            <BtnPrimary disabled={busy || (!trackingNumber.trim() && !shipmentId.trim())} onClick={submitScan}>
              <Icon n="check" s={14} />Skanuj
            </BtnPrimary>
            {isCourier && (
              <BtnGhost disabled={busy} onClick={onLoadMyTasks}>Moje zadania</BtnGhost>
            )}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-stone-500/40 bg-slate-900/50 p-5">
          <h3 className="font-display text-xl text-slate-100">Pobieranie kuriera</h3>
          <div>
            <FieldLabel>ID kuriera</FieldLabel>
            <TextInput value={courierIdLookup} onChange={(e) => setCourierIdLookup(e.target.value)} placeholder="UUID kuriera" />
          </div>
          <div className="flex gap-2">
            <BtnPrimary disabled={busy || !courierIdLookup.trim()} onClick={submitCourierLookup}>
              <Icon n="search" s={14} />Pobierz kuriera
            </BtnPrimary>
            {isAdmin && (
              <BtnGhost disabled={busy} onClick={onLoadUnassignedTasks}>Nieprzypisane zadania</BtnGhost>
            )}
          </div>
          {courier && (
            <pre className="overflow-x-auto rounded-xl border border-stone-500/35 bg-slate-950/70 p-3 text-xs text-slate-200">
              {JSON.stringify(courier, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="space-y-3 rounded-2xl border border-stone-500/40 bg-slate-900/50 p-5">
          <h3 className="font-display text-xl text-slate-100">Przypisanie kuriera</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <FieldLabel>User ID</FieldLabel>
              <TextInput value={assignForm.userId} onChange={(e) => setAssignForm((p) => ({ ...p, userId: e.target.value }))} placeholder="UUID użytkownika" />
            </div>
            <div>
              <FieldLabel>Typ kuriera</FieldLabel>
              <SelectInput value={assignForm.courierType} onChange={(e) => setAssignForm((p) => ({ ...p, courierType: e.target.value }))} className="w-full">
                <option value="ZONE_COURIER">ZONE_COURIER</option>
                <option value="LINE_HAUL_COURIER">LINE_HAUL_COURIER</option>
              </SelectInput>
            </div>
            <div>
              <FieldLabel>Zone ID</FieldLabel>
              <TextInput value={assignForm.zoneId} onChange={(e) => setAssignForm((p) => ({ ...p, zoneId: e.target.value }))} placeholder="UUID strefy" />
            </div>
            <div>
              <FieldLabel>Source Hub ID</FieldLabel>
              <TextInput value={assignForm.sourceHubId} onChange={(e) => setAssignForm((p) => ({ ...p, sourceHubId: e.target.value }))} placeholder="UUID source hub" />
            </div>
            <div>
              <FieldLabel>Target Hub ID</FieldLabel>
              <TextInput value={assignForm.targetHubId} onChange={(e) => setAssignForm((p) => ({ ...p, targetHubId: e.target.value }))} placeholder="UUID target hub" />
            </div>
          </div>
          <BtnPrimary disabled={busy || !assignForm.userId.trim()} onClick={submitAssign}>
            <Icon n="plus" s={14} />Przypisz kuriera
          </BtnPrimary>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-stone-500/40 bg-slate-900/50 p-5">
          <h3 className="mb-3 font-display text-xl text-slate-100">Moje zadania</h3>
          <div className="space-y-2 text-sm text-slate-300">
            {myTasks.length ? myTasks.map((task) => (
              <div key={task.id} className="rounded-xl border border-stone-500/30 bg-slate-950/70 px-3 py-2">
                <div className="font-mono text-xs text-slate-400">{task.id}</div>
                <div>{task.trackingNumber || "-"} | {task.taskType} | {task.taskStatus}</div>
              </div>
            )) : <p className="text-slate-400">Brak danych</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-stone-500/40 bg-slate-900/50 p-5">
          <h3 className="mb-3 font-display text-xl text-slate-100">Nieprzypisane zadania</h3>
          <div className="space-y-2 text-sm text-slate-300">
            {unassignedTasks.length ? unassignedTasks.map((task) => (
              <div key={task.id} className="rounded-xl border border-stone-500/30 bg-slate-950/70 px-3 py-2">
                <div className="font-mono text-xs text-slate-400">{task.id}</div>
                <div>{task.trackingNumber || "-"} | {task.taskType} | {task.taskStatus}</div>
              </div>
            )) : <p className="text-slate-400">Brak danych</p>}
          </div>
        </div>
      </div>
    </div>
  );
});
