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

  const create = async (payload) => {
    setBusy(true);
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
  };

  const update = async (id, payload) => {
    setBusy(true);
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
  };

  const remove = async (id) => {
    setBusy(true);
    try {
      await authorizedRequest(`/users/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e.message || "Nie udało się usunąć użytkownika");
    } finally {
      setBusy(false);
    }
  };

  return { users, busy, error, load, create, update, remove };
}