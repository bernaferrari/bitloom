// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGpuProject } from "../game/gpuExample";
import { LOCALES } from "../i18n";
import { pictureText } from "../game/pictureCopy";
import { editor, engine, loadProject } from "../state/editor";
import { loadStored } from "../state/storage";
import { pictureGuidePreferences } from "../state/pictureGuide";
import { PicturePanel } from "./PicturePanel";

let root: Root, host: HTMLDivElement;
const button = (name: string) => [...host.querySelectorAll<HTMLButtonElement>("button")].find((item) => item.textContent === name || item.getAttribute("aria-label") === name)!;
const openGuide = () => act(() => button(pictureText(editor.get().locale, "resume")).click());
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  localStorage.clear();
  pictureGuidePreferences.set({ entries: new Map() });
  loadProject(buildGpuProject(), { fit: false });
  editor.set({ locale: "en", running: false, sound: false });
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  act(() => root.render(<><PicturePanel /><PicturePanel inline partId={editor.get().project.pictureActivity!.shader} /></>));
});
afterEach(() => {
  act(() => root.unmount()); host.remove();
  editor.set({ screen: "home" });
  vi.clearAllTimers(); vi.useRealTimers(); vi.unstubAllGlobals();
});

describe("picture guide", () => {
  it("omits missing device-local originals from imported or shared projects while keeping exploration available", () => {
    act(() => {
      const project = editor.get().project;
      editor.set({ project: { ...project, pictureActivity: { ...project.pictureActivity!, stage: "edit", baseline: "sender-only-baseline", origin: "sender-only-first-pixel" } } });
    });
    openGuide();
    const details = host.querySelector<HTMLDetailsElement>(".cs-picture-details")!;
    act(() => { details.open = true; details.dispatchEvent(new Event("toggle")); });
    expect(button("Open saved starting picture")).toBeUndefined();
    expect(button("Return to my first pixel")).toBeUndefined();
    expect(button("Open colour machine")).toBeDefined();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    act(() => button("Explore freely").click());
    expect(editor.get().project.pictureActivity?.stage).toBe("edit");
    expect(host.querySelector("section")?.getAttribute("data-picture-guide")).toBe("compact");
    expect(host.querySelector('[role="alert"]')).toBeNull();
  });
  it("lets a selected display inspector own the space without a competing floating lesson", () => {
    act(() => editor.set({ selection: [editor.get().project.pictureActivity!.display] }));
    expect(host.querySelector(".cs-picture-panel")).toBeNull();
  });
  it.each(LOCALES)("offers an independent, optional prediction in $name", ({ id }) => {
    act(() => editor.set({ locale: id }));
    expect(host.querySelector("section")?.getAttribute("aria-label")).toBe(pictureText(id, "title"));
    expect(host.querySelectorAll('input[type="radio"]:checked')).toHaveLength(0);
    expect(host.querySelector<HTMLElement>(".cs-picture-body")?.hidden).toBe(true);
    expect(button(pictureText(id, "resume")).getAttribute("aria-expanded")).toBe("false");
    openGuide();
    expect(host.querySelector<HTMLElement>(".cs-picture-body")?.hidden).toBe(false);
    expect(button(pictureText(id, "test")).disabled).toBe(true);
    expect(host.querySelector(".cs-picture-target")).toBeNull();
    expect(host.querySelector("details")?.open).toBe(false);
    expect(button(pictureText(id, "finish"))).toBeDefined();
  });

  it("lets a wrong guess lead to a real edit, real frame and a persisted discovery", () => {
    openGuide();
    act(() => host.querySelector<HTMLInputElement>('input[value="more"]')!.click());
    act(() => button("Keep my guess · explore").click());
    const project = editor.get().project, activity = project.pictureActivity!;
    expect(activity.prediction).toBe("more");
    expect(host.querySelector("[data-picture-stage]")?.getAttribute("data-picture-stage")).toBe("edit");
    expect(loadStored(activity.baseline!)).not.toBeNull();
    expect(button("Open saved starting picture")).toBeDefined();
    act(() => button("Open colour machine").click());
    const select = host.querySelector<HTMLSelectElement>("select")!;
    act(() => { select.value = "and"; select.dispatchEvent(new Event("change", { bubbles: true })); });
    expect(editor.get().project.circuits[activity.compute]!.parts.find((part) => part.id === activity.shader)?.kind).toBe("and");
    act(() => button("Draw a fresh frame").click());
    act(() => { for (let edge = 0; edge < 512; edge++) engine.tick(); });
    expect(editor.get().active).toBe(project.main);
    expect(host.querySelector("[data-picture-stage]")?.getAttribute("data-picture-stage")).toBe("create");
    expect(host.textContent).toContain("Now make it yours");
    expect(editor.get().project.pictureActivity?.prediction).toBe("more");
    expect(loadStored(project.id)?.pictureActivity?.stage).toBe("create");
    expect(button("Optional · try a smaller machine")).toBeDefined();
  });

  it("tucks and restores a draft without changing live memory, recording, history, or learning evidence", () => {
    openGuide();
    act(() => host.querySelector<HTMLInputElement>('input[value="more"]')!.click());
    engine.explanation.start();
    act(() => engine.tick());
    const before = editor.get(), ticks = engine.ticks, events = engine.explanation.events;
    const pixels = [...engine.nodeByKey.get(before.project.pictureActivity!.display)!.state.fb!];
    act(() => button("Tuck away guide").click());
    expect(document.activeElement).toBe(button("Open picture guide"));
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(engine.ticks).toBe(ticks);
    expect(engine.explanation.events).toBe(events);
    expect(engine.explanation.enabled).toBe(true);
    expect([...engine.nodeByKey.get(before.project.pictureActivity!.display)!.state.fb!]).toEqual(pixels);
    openGuide();
    expect(host.querySelector<HTMLInputElement>('input[value="more"]')?.checked).toBe(true);
    expect(editor.get().project.pictureActivity?.prediction).toBeUndefined();
    expect(editor.get().project.pictureActivity?.stage).toBe("predict");
    act(() => host.querySelector("h2")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(host.querySelector<HTMLElement>(".cs-picture-body")?.hidden).toBe(true);
    expect(document.activeElement).toBe(button("Open picture guide"));
    engine.explanation.stop();
  });

  it("reopens previously dismissed guidance without resetting or manufacturing completion", () => {
    act(() => {
      const project = editor.get().project;
      editor.set({ project: { ...project, pictureActivity: { ...project.pictureActivity!, stage: "finished", prediction: "fewer" } } });
      engine.tick();
    });
    const before = editor.get().project, ticks = engine.ticks;
    expect(host.querySelector("section")).not.toBeNull();
    openGuide();
    expect(button("Open colour machine")).toBeDefined();
    expect(host.textContent).not.toContain("Your circuit drew the target");
    expect(editor.get().project).toBe(before);
    expect(editor.get().project.pictureActivity?.stage).toBe("finished");
    expect(engine.ticks).toBe(ticks);
  });
});
