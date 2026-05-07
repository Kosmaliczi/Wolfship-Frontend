import { SIZE_TO_WEIGHT } from "../../../utils/constants.js";

export const STATUS_CFG = {
  delivered: { label: "Dostarczona", cls: "badge badge-delivered" },
  transit:   { label: "W drodze",    cls: "badge badge-transit" },
  pending:   { label: "Utworzona",   cls: "badge badge-pending" },
  warehouse: { label: "W hubie",     cls: "badge badge-warning" },
  cancelled: { label: "Anulowana",   cls: "badge badge-cancelled" },
  unknown:   { label: "Nieznany",    cls: "badge badge-info" },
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
