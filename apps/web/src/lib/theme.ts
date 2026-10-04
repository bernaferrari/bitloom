import { createSignal } from "solid-js";
export type ThemePref = "light" | "dark" | "system";
const STORAGE_KEY = "circuit-studio.theme";
const [pref, setPref] = createSignal<ThemePref>("dark");
export function initTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    setPref(stored === "light" || stored === "system" ? stored : "dark");
  } catch {
    // Storage can be blocked; the current session must remain usable.
  }
  apply();
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const syncSystem = () => {
    if (pref() !== "system") return;
    apply();
    window.dispatchEvent(new CustomEvent("cs:theme-changed"));
  };
  media?.addEventListener("change", syncSystem);
  return () => media?.removeEventListener("change", syncSystem);
}
export function setThemePreference(p: ThemePref) {
  setPref(p);
  try {
    localStorage.setItem(STORAGE_KEY, p);
  } catch {
    // Theme choice still applies when persistence is unavailable.
  }
  apply();
  window.dispatchEvent(new CustomEvent("cs:theme-changed"));
}
export function themeResolved(): "light" | "dark" {
  if (pref() === "dark") return "dark";
  if (pref() === "light") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function apply() {
  const r = themeResolved();
  document.documentElement.classList.add("cs-theme-switching");
  document.documentElement.classList.toggle("dark", r === "dark");
  document.documentElement.dataset.theme = r;
  // Resolve the new palette with transitions suppressed before restoring hover feedback.
  void getComputedStyle(document.documentElement).color;
  requestAnimationFrame(() => document.documentElement.classList.remove("cs-theme-switching"));
}
