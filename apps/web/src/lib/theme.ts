import { createSignal } from "solid-js";
export type ThemePref = "light" | "dark" | "system";
const [pref, setPref] = createSignal<ThemePref>("dark");
export function initTheme() {
  apply();
  return () => {};
}
export function setThemePreference(p: ThemePref) {
  setPref(p);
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
  document.documentElement.classList.toggle("dark", r === "dark");
  document.documentElement.dataset.theme = r;
}
