import { useCallback, useState } from "react";

function compactObject(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined && value !== ""));
}

export function useOperations(authorizedRequest) {
  const [myTasks, setMyTasks] = useState([]);
  const [unassignedTasks, setUnassignedTasks] = useState([]);
  const [courier, setCourier] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadMyTasks = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const rows = await authorizedRequest("/operations/my-tasks");
      setMyTasks(Array.isArray(rows) ? rows : []);
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się pobrać zadań kuriera");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest]);

  const loadUnassignedTasks = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const rows = await authorizedRequest("/operations/unassigned-tasks");
      setUnassignedTasks(Array.isArray(rows) ? rows : []);
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się pobrać nieprzypisanych zadań");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest]);

  const scanShipment = useCallback(async ({ shipmentId, trackingNumber }) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest("/operations/scan", {
        method: "POST",
        body: compactObject({ shipmentId, trackingNumber }),
      });
      return true;
    } catch (e) {
      setError(e.message || "Skanowanie nie powiodło się");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest]);

  const assignCourier = useCallback(async ({ userId, courierType, zoneId, sourceHubId, targetHubId }) => {
    setBusy(true);
    setError("");
    try {
      const payload = compactObject({ userId, courierType, zoneId, sourceHubId, targetHubId });
      const response = await authorizedRequest("/operations/couriers", {
        method: "POST",
        body: payload,
      });
      setCourier(response || null);
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się przypisać kuriera");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest]);

  const getCourierById = useCallback(async (courierId) => {
    setBusy(true);
    setError("");
    try {
      const response = await authorizedRequest(`/operations/couriers/${courierId}`);
      setCourier(response || null);
      return response || null;
    } catch (e) {
      setError(e.message || "Nie udało się pobrać kuriera");
      return null;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest]);

  return {
    myTasks,
    unassignedTasks,
    courier,
    busy,
    error,
    loadMyTasks,
    loadUnassignedTasks,
    scanShipment,
    assignCourier,
    getCourierById,
  };
}
