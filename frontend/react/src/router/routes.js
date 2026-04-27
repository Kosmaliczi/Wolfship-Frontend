export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard",       icon: "dashboard" },
  { id: "packages",  label: "Paczki",          icon: "package" },
  { id: "operations", label: "Operacje",       icon: "bell", allowedRoles: ["ROLE_ADMIN", "ROLE_COURIER"] },
  { id: "tracking",  label: "Śledzenie",       icon: "search" },
  { id: "users",     label: "Użytkownicy",     icon: "users",  adminOnly: true },
  { id: "account",   label: "Konto",           icon: "lock" },
];

export const PAGE_TITLES = {
  home:      "Home",
  auth:      "Autoryzacja",
  dashboard: "Przegląd systemu",
  packages:  "Przesyłki z API",
  operations: "Operacje kurierskie",
  tracking:  "Śledzenie i routing",
  users:     "Zarządzanie użytkownikami",
  account:   "Ustawienia konta",
};