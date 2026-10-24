// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { THEME_KEY, themeStore } from "../state/theme";
import { ThemeChoices, ThemeMenu } from "./ThemePicker";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(node));
  return { host, unmount: () => act(() => root.unmount()) };
}

describe("ThemePicker", () => {
  afterEach(() => {
    localStorage.removeItem(THEME_KEY);
    delete document.documentElement.dataset.theme;
    themeStore.set({ choice: "light" });
    document.body.innerHTML = "";
  });

  it("offers Light, Dark and Match system from one header button", () => {
    const { host, unmount } = mount(<ThemeMenu />);
    const trigger = host.querySelector<HTMLButtonElement>(".cs-theme-trigger")!;
    expect(trigger.getAttribute("aria-label")).toBe("Theme: Light");
    act(() => trigger.click());
    const items = [...host.querySelectorAll<HTMLButtonElement>("[role='menuitemradio']")];
    expect(items.map((b) => b.textContent)).toEqual([
      expect.stringContaining("Light"),
      expect.stringContaining("Dark"),
      expect.stringContaining("Match system"),
    ]);
    act(() => items[1]!.click());
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(host.querySelector("[role='menu']")).toBeNull();
    unmount();
  });

  it("is three radio buttons in the More menu", () => {
    const { host, unmount } = mount(<ThemeChoices row />);
    const radios = [...host.querySelectorAll<HTMLInputElement>("input[type='radio']")];
    expect(radios.map((r) => r.getAttribute("aria-label"))).toEqual(["Light", "Dark", "Match system"]);
    expect(radios[0]!.checked).toBe(true);
    act(() => radios[2]!.click());
    expect(themeStore.get().choice).toBe("system");
    unmount();
  });
});
