import { STATUS_CFG } from "@/features/shipments/utils/shipmentMapper";
import { UI_BADGE } from "@/components/common/uiFragments";

export function Badge({ status }) {
  const s = STATUS_CFG[status] || STATUS_CFG.unknown;
  return (
    <span className={`${UI_BADGE} ${s.cls}`}>
      {s.label}
    </span>
  );
}