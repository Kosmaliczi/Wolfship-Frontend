import { useCallback, useState } from "react";

export function useUsers(authorizedRequest, isAdmin) {
  const [users, setUsers] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const rows = await authorizedRequest("/users");
      setUsers(Array.isArray(rows) ? rows : []);
    } catch (e) {
      setError(e.message || "Nie udało się pobrać użytkowników");
    }
  }, [authorizedRequest, isAdmin]);

  const create = useCallback(async (payload) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest("/users", { method: "POST", body: payload });
      await load();
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się utworzyć użytkownika");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest, load]);

  const update = useCallback(async (id, payload) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest(`/users/${id}`, { method: "PUT", body: payload });
      await load();
      return true;
    } catch (e) {
      setError(e.message || "Nie udało się zaktualizować użytkownika");
      return false;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest, load]);

  const remove = useCallback(async (id) => {
    setBusy(true);
    setError("");
    try {
      await authorizedRequest(`/users/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e.message || "Nie udało się usunąć użytkownika");
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest, load]);

  const getById = useCallback(async (id) => {
    if (!isAdmin) return null;
    setBusy(true);
    setError("");
    try {
      const user = await authorizedRequest(`/users/${id}`);
      return user || null;
    } catch (e) {
      setError(e.message || "Nie udało się pobrać użytkownika");
      return null;
    } finally {
      setBusy(false);
    }
  }, [authorizedRequest, isAdmin]);

  return { users, busy, error, load, create, update, remove, getById };
}