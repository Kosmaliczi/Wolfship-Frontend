import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/services/apiClient";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useOperations } from "@/features/operations/hooks/useOperations";
import { useShipments } from "@/features/shipments/hooks/useShipments";
import { useUsers } from "@/features/users/hooks/useUsers";
import { useThemePreference } from "@/features/app/hooks/useThemePreference";
import { WolfshipAppLayout, buildWolfshipLayoutProps } from "@/components/layout/WolfshipAppLayout";
import { NAV_ITEMS } from "@/router/routes";

export default function App() {
  const [authMode, setAuthMode] = useState("login");
  const [globalMsg, setGlobalMsg] = useState("");
  const [activeSection, setActiveSection] = useState("home");

  const { auth, token, isAdmin, authBusy, authError, authorizedRequest, login, register, logout, changePassword } = useAuth();
  const publicRequest = useCallback((path, options = {}) => apiRequest(path, options), []);
  const isCourier = Array.isArray(auth?.roles) && auth.roles.includes("ROLE_COURIER");
  const { shipments, busy: shipBusy, error: shipError, load: loadShipments, create: createShipment, cancel: cancelShipment } = useShipments(authorizedRequest);
  const { users, busy: userBusy, error: userError, load: loadUsers, create: createUser, update: updateUser, remove: deleteUser, getById: getUserById } = useUsers(authorizedRequest, isAdmin);
  const {
    myTasks,
    unassignedTasks,
    courier,
    busy: operationsBusy,
    error: operationsError,
    loadMyTasks,
    loadUnassignedTasks,
    scanShipment,
    assignCourier,
    getCourierById,
  } = useOperations(authorizedRequest);

  const busy = shipBusy || userBusy || operationsBusy;
  const { theme, toggleTheme } = useThemePreference();

  const canSeeItem = useCallback((item) => {
    if (!auth) {
      return item.id === "tracking";
    }
    if (item.adminOnly) return isAdmin;
    if (Array.isArray(item.allowedRoles) && item.allowedRoles.length > 0) {
      const roles = Array.isArray(auth?.roles) ? auth.roles : [];
      return item.allowedRoles.some((role) => roles.includes(role));
    }
    return true;
  }, [auth, isAdmin]);

  const visibleSectionIds = useMemo(
    () => ["home", ...NAV_ITEMS.filter(canSeeItem).map((item) => item.id), ...(!auth ? ["auth"] : [])],
    [auth, canSeeItem]
  );

  useEffect(() => {
    if (!visibleSectionIds.includes(activeSection)) {
      setActiveSection("home");
    }
  }, [activeSection, visibleSectionIds]);

  const navItems = useMemo(
    () =>
      NAV_ITEMS.filter(canSeeItem).map((item) => ({
        ...item,
        active: activeSection === item.id,
      })),
    [activeSection, canSeeItem]
  );

  useEffect(() => {
    if (!token) return;
    loadShipments();
    loadUsers();
  }, [token, loadShipments, loadUsers]);

  const handleChangePassword = useCallback(
    (payload) => changePassword(payload, setGlobalMsg),
    [changePassword]
  );

  const displayMsg = shipError || userError || operationsError || globalMsg;
  const authState = {
    auth,
    authBusy,
    authError,
    authMode,
    login,
    register,
    logout,
    onGoToAuth: () => setActiveSection("auth"),
  };
  const dataState = {
    busy,
    createShipment,
    createUser,
    deleteUser,
    displayMsg,
    getCourierById,
    getUserById,
    handleChangePassword,
    isAdmin,
    isCourier,
    myTasks,
    loadShipments,
    loadUsers,
    loadMyTasks,
    loadUnassignedTasks,
    operationsBusy,
    operationsError,
    assignCourier,
    scanShipment,
    unassignedTasks,
    courier,
    shipments,
    trackingRequest: auth ? authorizedRequest : publicRequest,
    updateUser,
    users,
    cancelShipment,
  };
  const navigationState = {
    activeSection,
    navItems,
    onScrollToSection: setActiveSection,
    theme,
    toggleTheme,
  };
  const uiState = {
    onAuthModeChange: setAuthMode,
  };

  return <WolfshipAppLayout {...buildWolfshipLayoutProps({ auth: authState, data: dataState, navigation: navigationState, ui: uiState })} />;
}
