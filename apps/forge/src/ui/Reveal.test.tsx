// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject } from "../game/runner";
import { editor, loadProject } from "../state/editor";
import { experimentStore, returnToOriginal, startExperiment } from "../state/experiments";
import { getProgress, saveProgress } from "../state/storage";
import { notifyProgress } from "./Objectives";
import { RevealCard, revealStore, showReveal } from "./Reveal";

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  const project = buildLevelProject(levelById("wire")!);
  project.circuits[project.main]!.wires.push({
    id: "working-connection",
    from: { part: "io_A", pin: "o" },
    to: { part: "io_Y", pin: "i" },
  });
  loadProject(project, { fit: false });
  editor.set({ locale: "en" });
  revealStore.set({ queue: [] });
  notifyProgress();
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<RevealCard />));
});

afterEach(() => {
  act(() => {
    if (experimentStore.get().session) returnToOriginal();
    revealStore.set({ queue: [] });
    root.unmount();
    editor.set({ screen: "home" });
  });
  host.remove();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("research presentation during optional experiments", () => {
  it("keeps recorded progress while a real scheduled unlock cannot cover an experiment", () => {
    const project = editor.get().project;
    saveProgress("wire", { best: 0, solvedAt: 1, main: project.main, circuits: project.circuits });
    act(notifyProgress); // The real progress route schedules its reveal 900ms later.
    act(() => expect(startExperiment("faster")).toEqual({ ok: true }));
    act(() => vi.advanceTimersByTime(1000));
    expect(host.querySelector(".reveal")).toBeNull();
    expect(revealStore.get().queue).toEqual([]);
    expect(getProgress().wire?.circuits).toEqual(project.circuits);
    act(() => returnToOriginal());
    expect(host.querySelector(".reveal")).toBeNull();
  });

  it("dismisses an already visible unlock when exploration starts and does not replay it on Return", () => {
    act(() => showReveal("lv-wire"));
    expect(host.querySelector(".reveal")?.textContent).toContain("Make the light turn on");
    act(() => expect(startExperiment("smaller").ok).toBe(true));
    expect(host.querySelector(".reveal")).toBeNull();
    expect(revealStore.get().queue).toEqual([]);
    act(() => returnToOriginal());
    expect(host.querySelector(".reveal")).toBeNull();
  });

  it("still shows normal progress on Home and lets the user continue building", () => {
    act(() => {
      editor.set({ screen: "home" });
      showReveal("lv-wire");
    });
    expect(host.querySelector(".reveal")?.textContent).toContain("Make the light turn on");
    const close = host.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!;
    act(() => close.click());
    expect(host.querySelector(".reveal")).toBeNull();
  });
  it("briefly announces new parts without another lesson navigation action or a full-screen dismissal", () => {
    act(() => showReveal("lv-wire"));
    expect(host.querySelector(".reveal-card")?.textContent).toContain("New parts");
    expect(host.querySelectorAll("button")).toHaveLength(1);
    expect(host.querySelector('button[aria-label="Close"]')).not.toBeNull();
    expect(host.querySelector(".reveal-rays")).toBeNull();
    act(() => host.querySelector<HTMLElement>(".reveal")!.click());
    expect(host.querySelector(".reveal-card")).not.toBeNull();
    act(() => vi.advanceTimersByTime(7000));
    expect(host.querySelector(".reveal-card")).toBeNull();
  });
});
