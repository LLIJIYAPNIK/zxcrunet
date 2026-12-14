"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const UI_THEMES = ["dark", "light", "zxc"] as const;
export type UiTheme = (typeof UI_THEMES)[number];

export const UI_THEME_STORAGE_KEY = "zxc-ui-theme";

export function isUiTheme(value: unknown): value is UiTheme {
  return value === "dark" || value === "light" || value === "zxc";
}

/**
 * Default platform theme before the user picks one explicitly:
 * - `/` (landing) opens in signature ZXC mode for demo impact
 * - workspace routes (`/app/*`, `/admin/*`, `/ui`, etc.) open in calm `dark` mode for long work
 */
export function defaultUiThemeForPath(pathname: string): UiTheme {
  return pathname === "/" ? "zxc" : "dark";
}

/** Tiny inline script executed before hydration in `<head>` to prevent theme flicker. */
export const UI_THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${UI_THEME_STORAGE_KEY}");var t=(s==="dark"||s==="light"||s==="zxc")?s:(location.pathname==="/"?"zxc":"dark");document.documentElement.dataset.uiTheme=t;}catch(e){document.documentElement.dataset.uiTheme="dark";}})();`;

const listeners = new Set<() => void>();

function notify() {
  for (const fn of listeners) fn();
}

function readStoredTheme(): UiTheme | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(UI_THEME_STORAGE_KEY);
    return isUiTheme(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: UiTheme) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UI_THEME_STORAGE_KEY, theme);
    document.cookie = `${UI_THEME_STORAGE_KEY}=${theme}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
  document.documentElement.dataset.uiTheme = theme;
  notify();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === UI_THEME_STORAGE_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

type UiThemeContextValue = {
  theme: UiTheme;
  /** True once the user explicitly selected a theme (saved across all platform routes). */
  isExplicit: boolean;
  setTheme: (theme: UiTheme) => void;
};

const FALLBACK_CTX: UiThemeContextValue = {
  theme: "zxc",
  isExplicit: false,
  setTheme: () => {},
};

const UiThemeContext = createContext<UiThemeContextValue>(FALLBACK_CTX);

export function useUiTheme(): UiThemeContextValue {
  return useContext(UiThemeContext);
}

export function UiThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const stored = useSyncExternalStore(subscribe, readStoredTheme, () => null);
  const theme: UiTheme = stored ?? defaultUiThemeForPath(pathname);

  useEffect(() => {
    document.documentElement.dataset.uiTheme = theme;
  }, [theme]);

  const setTheme = useCallback((next: UiTheme) => {
    writeStoredTheme(next);
  }, []);

  const value = useMemo(
    () => ({ theme, isExplicit: stored !== null, setTheme }),
    [theme, stored, setTheme],
  );

  return <UiThemeContext.Provider value={value}>{children}</UiThemeContext.Provider>;
}
