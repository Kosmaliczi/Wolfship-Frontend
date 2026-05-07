import { memo, useState } from "react";

const TASK_STATUS_DOT = {
  PENDING:     { color: "var(--wf-accent)",  label: "Oczekuje" },
  IN_PROGRESS: { color: "#3b82f6",            label: "W toku" },
  COMPLETED:   { color: "#22c55e",            label: "Ukończone" },
  FAILED:      { color: "#ef4444",            label: "Nieudane" },
};

const TASK_TYPE_LABEL = { PICKUP: "Odbiór", DELIVERY: "Dostawa" };

function TaskCard({ task }) {
  const st = TASK_STATUS_DOT[task.taskStatus] ?? { color: "var(--wf-w35)", label: task.taskStatus };
  const borderColor = st.color;

  return (
    <div
      className="task-card"
      style={{ borderLeftColor: borderColor }}
    >
      <p className="task-id">{task.id}</p>
      <p className="task-tracking">{task.trackingNumber || "—"}</p>
      <div className="task-meta">
        <span style={{ color: st.color, fontWeight: 700 }}>
          ● {st.label}
        </span>
        <span>{TASK_TYPE_LABEL[task.taskType] ?? task.taskType}</span>
        {task.sequenceOrder != null && (
          <span style={{ fontFamily: "var(--f-mono)" }}>#{task.sequenceOrder}</span>
        )}
      </div>
    </div>
  );
}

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
  const [shipmentId, setShipmentId]         = useState("");
  const [courierIdLookup, setCourierIdLookup] = useState("");
  const [assignForm, setAssignForm] = useState({
    userId: "", courierType: "LOCAL",
    zoneId: "", sourceHubId: "", targetHubId: "",
  });

  const submitScan = async () => {
    await onScanShipment({
      trackingNumber: trackingNumber.trim() || undefined,
      shipmentId: shipmentId.trim() || undefined,
    });
  };

  const submitAssign = async () => {
    await onAssignCourier({
      userId:      assignForm.userId.trim(),
      courierType: assignForm.courierType,
      zoneId:      assignForm.zoneId.trim()      || undefined,
      sourceHubId: assignForm.sourceHubId.trim() || undefined,
      targetHubId: assignForm.targetHubId.trim() || undefined,
    });
  };

  const af = (key) => (e) => setAssignForm((p) => ({ ...p, [key]: e.target.value }));

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* ── Top row: Scan + Courier lookup ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Scan */}
        <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", padding: "24px 24px 20px" }}>
          <p style={{ fontFamily: "var(--f-display)", fontSize: 24, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--wf-w100)", marginBottom: 18 }}>
            Skanowanie
          </p>
          <div style={{ display: "grid", gap: 12 }}>
            <div>
              <label className="form-label">Tracking number</label>
              <input
                className="input"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="WLF-YYYYMMDD-XXXXXXXX"
                style={{ fontFamily: "var(--f-mono)" }}
              />
            </div>
            <div>
              <label className="form-label">ID przesyłki (opcjonalnie)</label>
              <input
                className="input"
                value={shipmentId}
                onChange={(e) => setShipmentId(e.target.value)}
                placeholder="UUID przesyłki"
                style={{ fontFamily: "var(--f-mono)", fontSize: 13 }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button
              className="btn btn-primary"
              disabled={busy || (!trackingNumber.trim() && !shipmentId.trim())}
              onClick={submitScan}
            >
              ✓ Skanuj
            </button>
            {isCourier && (
              <button className="btn btn-ghost" disabled={busy} onClick={onLoadMyTasks}>
                Moje zadania
              </button>
            )}
          </div>
        </div>

        {/* Courier lookup */}
        <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", padding: "24px 24px 20px" }}>
          <p style={{ fontFamily: "var(--f-display)", fontSize: 24, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--wf-w100)", marginBottom: 18 }}>
            Kurier
          </p>
          <div>
            <label className="form-label">ID kuriera</label>
            <input
              className="input"
              value={courierIdLookup}
              onChange={(e) => setCourierIdLookup(e.target.value)}
              placeholder="UUID kuriera"
              style={{ fontFamily: "var(--f-mono)", fontSize: 13 }}
            />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button
              className="btn btn-primary"
              disabled={busy || !courierIdLookup.trim()}
              onClick={() => onGetCourierById(courierIdLookup.trim())}
            >
              Pobierz
            </button>
            {isAdmin && (
              <button className="btn btn-ghost" disabled={busy} onClick={onLoadUnassignedTasks}>
                Nieprzypisane
              </button>
            )}
          </div>

          {courier && (
            <div style={{
              marginTop: 14,
              padding: "12px 14px",
              background: "rgba(0,0,0,0.3)",
              border: "1px solid var(--wf-w08)",
              fontSize: 12,
              fontFamily: "var(--f-mono)",
              color: "var(--wf-w60)",
              overflowX: "auto",
              maxHeight: 160,
              overflowY: "auto",
            }}>
              <div style={{ marginBottom: 8, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--wf-w35)" }}>
                Dane kuriera
              </div>
              <div>ID: <span style={{ color: "var(--wf-accent)" }}>{courier.id}</span></div>
              <div>Typ: <span style={{ color: "var(--wf-w80)" }}>{courier.courierType}</span></div>
              <div>Aktywny: <span style={{ color: courier.active ? "#86efac" : "#fca5a5" }}>{courier.active ? "TAK" : "NIE"}</span></div>
            </div>
          )}
        </div>
      </div>

      {/* ── Assign courier (admin only) ── */}
      {isAdmin && (
        <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", padding: "24px" }}>
          <p style={{
            fontFamily: "var(--f-display)", fontSize: 24, letterSpacing: "0.06em",
            textTransform: "uppercase", color: "var(--wf-w100)", marginBottom: 20,
          }}>
            Przypisanie kuriera
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <div>
              <label className="form-label">User ID *</label>
              <input className="input" value={assignForm.userId} onChange={af("userId")} placeholder="UUID użytkownika" style={{ fontFamily: "var(--f-mono)", fontSize: 13 }} />
            </div>
            <div>
              <label className="form-label">Typ kuriera</label>
              <div style={{ position: "relative", display: "flex" }}>
                <select className="select" value={assignForm.courierType} onChange={af("courierType")} style={{ paddingRight: 32, flex: 1 }}>
                  <option value="LOCAL">LOCAL</option>
                  <option value="INTERCITY">INTERCITY</option>
                  <option value="INTERNATIONAL">INTERNATIONAL</option>
                </select>
                <svg style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--wf-w60)" }} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="6 9 12 15 18 9" /></svg>
              </div>
            </div>
            <div>
              <label className="form-label">Zone ID</label>
              <input className="input" value={assignForm.zoneId} onChange={af("zoneId")} placeholder="UUID strefy" style={{ fontFamily: "var(--f-mono)", fontSize: 13 }} />
            </div>
            <div>
              <label className="form-label">Source Hub ID</label>
              <input className="input" value={assignForm.sourceHubId} onChange={af("sourceHubId")} placeholder="UUID source hub" style={{ fontFamily: "var(--f-mono)", fontSize: 13 }} />
            </div>
            <div>
              <label className="form-label">Target Hub ID</label>
              <input className="input" value={assignForm.targetHubId} onChange={af("targetHubId")} placeholder="UUID target hub" style={{ fontFamily: "var(--f-mono)", fontSize: 13 }} />
            </div>
          </div>
          <div style={{ marginTop: 18 }}>
            <button
              className="btn btn-primary"
              disabled={busy || !assignForm.userId.trim()}
              onClick={submitAssign}
            >
              + Przypisz kuriera
            </button>
          </div>
        </div>
      )}

      {/* ── Task lists ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* My tasks */}
        <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", padding: "20px 20px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <p style={{ fontFamily: "var(--f-display)", fontSize: 22, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--wf-w100)" }}>
              Moje zadania
            </p>
            <span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: "var(--wf-w35)" }}>
              {myTasks.length}
            </span>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {myTasks.length ? (
              myTasks.map((task) => <TaskCard key={task.id} task={task} />)
            ) : (
              <p style={{ fontSize: 13, color: "var(--wf-w35)", padding: "16px 0" }}>
                Brak zadań
              </p>
            )}
          </div>
        </div>

        {/* Unassigned tasks */}
        <div style={{ border: "1px solid var(--wf-w08)", background: "var(--wf-surface)", padding: "20px 20px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <p style={{ fontFamily: "var(--f-display)", fontSize: 22, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--wf-w100)" }}>
              Nieprzypisane
            </p>
            <span style={{ fontFamily: "var(--f-mono)", fontSize: 11, color: "var(--wf-w35)" }}>
              {unassignedTasks.length}
            </span>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {unassignedTasks.length ? (
              unassignedTasks.map((task) => <TaskCard key={task.id} task={task} />)
            ) : (
              <p style={{ fontSize: 13, color: "var(--wf-w35)", padding: "16px 0" }}>
                Brak nieprzypisanych zadań
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
