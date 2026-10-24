// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { THEME_COLOR, THEME_KEY, applyTheme, readThemeChoice, resolveTheme, setThemeChoice, themeStore } from "./theme";

describe("theme", () => {
  afterEach(() => {
    localStorage.removeItem(THEME_KEY);
    delete document.documentElement.dataset.theme;
    themeStore.set({ choice: "light" });
  });

  it("defaults to Precision (light) and ignores unknown stored values", () => {
    expect(readThemeChoice()).toBe("light");
    localStorage.setItem(THEME_KEY, "sepia");
    expect(readThemeChoice()).toBe("light");
  });

  it("resolves Match system from the device preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("stores the choice, swaps tokens on <html> and keeps the browser bar in step", () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
    setThemeChoice("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(meta.content).toBe(THEME_COLOR.dark);
    setThemeChoice("light");
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(meta.content).toBe(THEME_COLOR.light);
    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    meta.remove();
  });
});
