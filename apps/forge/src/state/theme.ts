import { createStore } from "./store";

/*
 * Two themes, one style (DESIGN-SYSTEM.md, Direction: Precision). The choice is stored per device as
 * "light" (Precision), "dark" (Night bench) or "system". index.html applies it before first paint;
 * this module keeps it in step afterwards and follows the system when asked to.
 */
export type ThemeChoice = "light" | "dark" | "system";
export type Theme = "light" | "dark";

export const THEME_KEY = "forge:theme";
/** The browser bar matches the page background of each theme (--bg in theme.css). */
export const THEME_COLOR: Record<Theme, string> = { light: "#f4f2ec", dark: "#12151c" };
export const THEME_CHOICES: ThemeChoice[] = ["light", "dark", "system"];

const isChoice = (v: unknown): v is ThemeChoice => v === "light" || v === "dark" || v === "system";

export function readThemeChoice(): ThemeChoice {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return isChoice(raw) ? raw : "light";
  } catch {
    return "light";
  }
}

const systemDark = () => typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;

export function resolveTheme(choice: ThemeChoice, prefersDark = systemDark()): Theme {
  return choice === "system" ? (prefersDark ? "dark" : "light") : choice;
}

export const themeStore = createStore({ choice: readThemeChoice() });

export function applyTheme(choice: ThemeChoice = themeStore.get().choice) {
  if (typeof document === "undefined") return;
  const theme = resolveTheme(choice);
  const root = document.documentElement;
  if (theme === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}

export function setThemeChoice(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* private mode: the choice lasts for this visit */
  }
  themeStore.set({ choice });
  applyTheme(choice);
}

let installed = false;
/** Follows the system while "Match system" is chosen, and other tabs when the choice changes there. */
export function installTheme() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  applyTheme();
  if (typeof matchMedia === "function") {
    matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
      if (themeStore.get().choice === "system") applyTheme();
    });
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_KEY) return;
    const choice = readThemeChoice();
    themeStore.set({ choice });
    applyTheme(choice);
  });
}
