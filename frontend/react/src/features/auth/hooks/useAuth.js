import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/services/apiClient";
import { AUTH_STORAGE_KEY } from "@/utils/constants";

export function useAuth() {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  }, [auth]);

  const authorizedRequest = useCallback(
    async (path, options = {}) => {
      if (!auth?.accessToken) throw new Error("NOT_AUTHENTICATED");

      try {
        return await apiRequest(path, { ...options, token: auth.accessToken });
      } catch (e) {
        if (e.status !== 401 || !auth?.refreshToken || path === "/auth/refresh") throw e;

        const refreshed = await apiRequest("/auth/refresh", {
          method: "POST",
          body: { refreshToken: auth.refreshToken },
        });
        setAuth(refreshed);
        return await apiRequest(path, { ...options, token: refreshed.accessToken });
      }
    },
    [auth]
  );

  const login = async (email, password) => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const data = await apiRequest("/auth/login", { method: "POST", body: { email, password } });
      setAuth(data);
    } catch (e) {
      setAuthError(e.message || "Błąd logowania");
    } finally {
      setAuthBusy(false);
    }
  };

  const register = async (form) => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const data = await apiRequest("/auth/register", { method: "POST", body: form });
      setAuth(data);
    } catch (e) {
      setAuthError(e.message || "Błąd rejestracji");
    } finally {
      setAuthBusy(false);
    }
  };

  const logout = async () => {
    try {
      if (auth?.accessToken) {
        await authorizedRequest("/auth/logout", { method: "POST" });
      }
    } catch {
      // ignore
    }
    setAuth(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const changePassword = async (payload, onResult) => {
    try {
      await authorizedRequest("/auth/change-password", { method: "POST", body: payload });
      onResult("Hasło zostało zmienione.");
    } catch (e) {
      onResult(e.message || "Nie udało się zmienić hasła");
    }
  };

  return {
    auth,
    token: auth?.accessToken || "",
    isAdmin: Array.isArray(auth?.roles) && auth.roles.includes("ROLE_ADMIN"),
    authBusy,
    authError,
    authorizedRequest,
    login,
    register,
    logout,
    changePassword,
  };
}