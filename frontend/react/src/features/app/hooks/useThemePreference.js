import { useCallback, useEffect, useState } from "react";

export function useThemePreference(storageKey = "wolfship.theme") {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(storageKey) || "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // ignore storage errors
    }
  }, [storageKey, theme]);

  const toggleTheme = useCallback(() => {
    document.documentElement.classList.add("theme-switching");
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("theme-switching");
      });
    });
  }, []);

  return { theme, toggleTheme };
}