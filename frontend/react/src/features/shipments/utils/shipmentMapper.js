import { SIZE_TO_WEIGHT } from "../../../utils/constants.js";

export const STATUS_CFG = {
  delivered: { label: "Dostarczona", cls: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20" },
  transit:   { label: "W drodze",    cls: "bg-stone-500/10 text-slate-300 ring-1 ring-stone-500/30" },
  pending:   { label: "Utworzona",   cls: "bg-stone-500/10 text-slate-300 ring-1 ring-stone-500/20" },
  warehouse: { label: "W hubie",     cls: "bg-slate-500/10 text-slate-300 ring-1 ring-slate-500/20" },
  cancelled: { label: "Anulowana",   cls: "bg-red-500/10 text-red-400 ring-1 ring-red-500/20" },
  unknown:   { label: "Nieznany",    cls: "bg-slate-800 text-slate-400 ring-1 ring-slate-700" },
};

const SHIPMENT_STATUS_TO_UI = {
  CREATED:          "pending",
  PICKED_UP:        "transit",
  IN_HUB:           "warehouse",
  IN_TRANSIT:       "transit",
  OUT_FOR_DELIVERY: "transit",
  DELIVERED:        "delivered",
  CANCELLED:        "cancelled",
};

export function mapShipmentToUi(shipment) {
  // Konwertuj względny URL na pełny URL
  const labelDownloadUrl = shipment.labelDownloadUrl 
    ? (shipment.labelDownloadUrl.startsWith('http') 
        ? shipment.labelDownloadUrl 
        : `${window.location.origin}${shipment.labelDownloadUrl}`)
    : null;

  return {
    id:          shipment.id,
    tracking:    shipment.trackingNumber,
    sender:      shipment.senderAddress?.fullName || "-",
    recipient:   shipment.receiverAddress?.fullName || "-",
    origin:      shipment.senderAddress?.city || "-",
    destination: shipment.receiverAddress?.city || "-",
    weight:      SIZE_TO_WEIGHT[shipment.size] ?? 0,
    size:        shipment.size,
    status:      SHIPMENT_STATUS_TO_UI[shipment.status] || "unknown",
    created:     shipment.createdAt ? new Date(shipment.createdAt).toISOString().slice(0, 10) : "-",
    eta:         shipment.deliveredAt ? new Date(shipment.deliveredAt).toISOString().slice(0, 10) : "-",
    raw:         { ...shipment, labelDownloadUrl },
  };
}
