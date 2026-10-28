// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editor, emptyProject, engine, loadProject } from "../state/editor";
import { signalView } from "../state/signalView";
import { SignalToggle } from "./SignalToggle";
import { LOCALES } from "../i18n";
import { signalDetailCopy, signalTriggerLabel } from "./signalDetailCopy";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  const project = emptyProject("Learning circuit");
  project.circuits[project.main]!.parts = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: { value: 1 } },
  ];
  loadProject(project, { fit: false });
  editor.set({ locale: "en", sound: false });
  signalView.set({ enabled: true, detail: "contextual" });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<SignalToggle />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("discoverable signal control", () => {
  it("offers explicit detail modes without changing the circuit, simulator or edit history", () => {
    const before = editor.get();
    const version = engine.version;
    const button = container.querySelector("button")!;
    expect(button.textContent).toBe("Values On selection");
    expect(button.getAttribute("aria-label")).toBe("Values · On selection");
    expect(button.classList.contains("on")).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    act(() => button.click());
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect([...container.querySelectorAll("label strong")].map((label) => label.textContent)).toEqual(["Off", "On selection", "Everywhere"]);
    const all = container.querySelector<HTMLInputElement>('input[value="all"]')!;
    expect(document.activeElement).toBe(container.querySelector('input[value="contextual"]'));
    act(() => all.click());
    expect(button.getAttribute("aria-label")).toBe("Values · Everywhere");
    expect(button.textContent).toBe("Values Everywhere");
    expect(localStorage.getItem("forge:signal-detail")).toBe("all");
    act(() => container.querySelector<HTMLInputElement>('input[value="hidden"]')!.click());
    expect(button.getAttribute("aria-label")).toBe("Values · Off");
    expect(button.textContent).toBe("Values");
    expect(button.classList.contains("on")).toBe(true);
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click());
    expect(button.classList.contains("on")).toBe(false);
    expect(document.activeElement).toBe(button);
    expect(localStorage.getItem("forge:signal-view-v2")).toBe("off");
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(engine.version).toBe(version);
  });

  it("localizes the visible label and action together when the locale changes", () => {
    act(() => editor.set({ locale: "pt" }));
    const button = container.querySelector("button")!;
    expect(button.textContent).toBe("Valores Ao selecionar");
    expect(button.getAttribute("aria-label")).toBe("Valores · Ao selecionar");
    act(() => editor.set({ locale: "zh-TW" }));
    expect(button.textContent).toBe("數值 選取時");
    expect(button.getAttribute("aria-label")).toBe("數值 · 選取時");
    act(() => signalView.set({ enabled: false }));
    expect(button.textContent).toBe("數值");
    expect(button.getAttribute("aria-label")).toBe("數值 · 關閉");
  });

  it("closes on Escape with focus returned, and closes outside without stealing focus", () => {
    const button = container.querySelector("button")!;
    act(() => button.click());
    act(() => document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(button);
    act(() => button.click());
    act(() => document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("includes the visible label in the accessible name in every locale and mode", () => {
    for (const { id: locale } of LOCALES) for (const mode of ["contextual", "all", "hidden"] as const) {
      act(() => { editor.set({ locale }); signalView.set({ enabled: mode !== "hidden", detail: mode === "all" ? "all" : "contextual" }); });
      const trigger = container.querySelector("button")!;
      const visible = signalDetailCopy(locale, "signals");
      expect(trigger.querySelector("span")!.textContent!.startsWith(visible)).toBe(true);
      expect(trigger.getAttribute("aria-label")!.startsWith(`${visible} · `)).toBe(true);
      expect(trigger.getAttribute("aria-label")).toBe(signalTriggerLabel(locale, mode));
      expect(trigger.querySelector(".cs-signal-mode") === null).toBe(mode === "hidden");
    }
  });

  it("highlights the trigger whenever values are shown, and keeps Off as a quiet choice", () => {
    act(() => signalView.set({ enabled: false }));
    const button = container.querySelector("button")!;
    expect(button.classList.contains("on")).toBe(false);
    expect(button.textContent).toBe("Values");
    act(() => button.click());
    expect(button.classList.contains("on")).toBe(true);
    expect(document.activeElement).toBe(container.querySelector('input[value="hidden"]'));
    act(() => container.querySelector<HTMLInputElement>('input[value="all"]')!.click());
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click());
    expect(button.classList.contains("on")).toBe(true);
    act(() => button.click());
    act(() => container.querySelector<HTMLInputElement>('input[value="contextual"]')!.click());
    expect(container.querySelector('input[value="contextual"]')?.getAttribute("aria-label")).toBe("On selection");
    expect(container.textContent).toContain("Show current values on the selected part’s pins.");
    expect(container.textContent).toContain("Moving markers do not measure electrical travel time.");
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click());
    expect(button.classList.contains("on")).toBe(true);
    expect(button.textContent).toBe("Values On selection");
    act(() => button.click());
    act(() => container.querySelector<HTMLInputElement>('input[value="hidden"]')!.click());
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click());
    expect(button.classList.contains("on")).toBe(false);
  });

  it("notifies its host only when opening, so sibling popovers can close first", () => {
    const onOpen = vi.fn();
    act(() => root.render(<SignalToggle onOpen={onOpen} />));
    const button = container.querySelector("button")!;
    act(() => button.click()); expect(onOpen).toHaveBeenCalledTimes(1);
    expect(button.hasAttribute("data-tip")).toBe(false);
    act(() => button.click()); expect(onOpen).toHaveBeenCalledTimes(1);
    expect(button.hasAttribute("data-tip")).toBe(true);
  });
});
