"use client";

/*
 * Light / dark mode.
 *
 * The chosen theme is stored as data-theme="light" | "dark" on <html>.
 * tokens.css defines every colour for both values, so changing that one
 * attribute re-colours the whole app. The choice is saved in localStorage;
 * with no saved choice we follow the operating system setting.
 */
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

const STORAGE_KEY = "hermes-theme";

/*
 * Runs in <head> before the page paints, so a dark-mode user never sees a
 * white flash. It has to be a plain string because React hasn't loaded yet.
 */
export const themeInitScript = `(function(){try{var p=localStorage.getItem("${STORAGE_KEY}");var d=p==="dark"||((!p||p==="system")&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;

type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/*
 * The <html data-theme> attribute is the single source of truth. React
 * subscribes to it (useSyncExternalStore) instead of keeping its own copy,
 * so the toggle, the init script and the OS setting can never disagree.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("storage", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onChange);
  };
}
const readTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const readPreference = (): ThemePreference =>
  (localStorage.getItem(STORAGE_KEY) as ThemePreference | null) ?? "system";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // On the server there is no document, so assume light; the init script
  // has already painted the right theme before React takes over.
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as ThemePreference);

  // While following the system, react to OS changes live.
  useEffect(() => {
    if (preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => (document.documentElement.dataset.theme = systemTheme());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((p: ThemePreference) => {
    localStorage.setItem(STORAGE_KEY, p);
    document.documentElement.dataset.theme = p === "system" ? systemTheme() : p;
  }, []);

  const toggle = useCallback(() => {
    setPreference(readTheme() === "dark" ? "light" : "dark");
  }, [setPreference]);

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
