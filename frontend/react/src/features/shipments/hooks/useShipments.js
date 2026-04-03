import { useCallback, useState } from "react";
import { mapShipmentToUi } from "@/features/shipments/utils/shipmentMapper";

export function useShipments(authorizedRequest) {
  const [shipments, setShipments] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const rows = await authorizedRequest("/shipments");
      setShipments(Array.isArray(rows) ? rows.map(mapShipmentToUi) : []);
    } catch (e) {
      setError(e.message || "Nie udało się pobrać przesyłek");
    }
  }, [authorizedRequest]);

  const create = async (payload) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest("/shipments", { method: "POST", body: payload });
      await load();
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się utworzyć przesyłki");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const cancel = async (tracking) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest(`/shipments/${tracking}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e.message || "Nie udało się anulować przesyłki");
    } finally {
      setBusy(false);
    }
  };

  return { shipments, busy, error, setError, load, create, cancel };
}