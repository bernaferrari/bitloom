// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addPart, editor, engine, emptyProject } from "../state/editor";
import { LOCALES, translate } from "../i18n";
import { PlacementActions } from "./PlacementActions";
import { TopBar, Toolbar } from "./TopBar";
import { editorChromeCopy } from "./editorChromeCopy";
import { BottomPanel } from "./BottomPanel";
import { buildFirstPixelProject } from "../game/firstPixel";
import { listenEditorKeys } from "./editorShortcuts";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  const project = emptyProject("A circuit");
  editor.set({
    project,
    active: project.main,
    trail: [],
    locale: "en",
    view: "2d",
    sound: false,
    running: false,
    slowmo: false,
    tool: "select",
    placing: null,
    quickAdd: null,
    past: [],
    future: [],
    selection: [],
    fromCourse: false,
    bottom: null,
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});
const click = (element: HTMLElement) => act(() => element.click());
const button = (label: string) =>
  host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const option = (text: string) =>
  [...host.querySelectorAll<HTMLButtonElement>(".cs-chrome-option")].find((candidate) => candidate.textContent?.startsWith(text))!;

describe("professional construction controls", () => {
  it("lets a clockless circuit pause and advance one real propagation step", () => {
    act(() => { addPart("switch", 4, 4); root.render(<TopBar panelsOpen={false} onTogglePanels={() => {}} panelsId="panels" />); });
    const original = editor.get().project;
    expect(button("Next wave")).toBeNull();
    expect(button("Explain propagation")).toBeNull();
    click(button("More"));
    const slow = option("Explain propagation");
    expect(slow.getAttribute("aria-pressed")).toBe("false");
    click(slow);
    expect(slow.getAttribute("aria-pressed")).toBe("true");
    expect(button("Explain propagation").getAttribute("aria-pressed")).toBe("true");
    expect(host.querySelector('[data-simulation-mode="propagation"]')).not.toBeNull();
    expect(host.textContent).toContain("This is not physical delay.");
    expect(editor.get().running).toBe(false);
    const source = original.circuits[original.main]!.parts[0]!;
    act(() => engine.setInput(source.id, 1));
    expect(engine.value(engine.netAt(source.id, "o", "out"), 1).v).toBe(0);
    const next = button("Next wave");
    expect(next).not.toBeNull();
    expect(next.disabled).toBe(false);
    const waves = engine.waves;
    click(next);
    expect(engine.waves).toBe(waves + 1);
    expect(engine.value(engine.netAt(source.id, "o", "out"), 1).v).toBe(1);
    expect(button("Run").disabled).toBe(false);
    expect(editor.get().project).toBe(original);
  });

  it("keeps document shortcuts working from closed toolbar disclosures", () => {
    act(() => {
      addPart("not", 5, 5);
      editor.set({ selection: [] });
      root.render(<TopBar panelsOpen={false} onTogglePanels={() => {}} panelsId="panels" />);
    });
    const stop = listenEditorKeys(() => ({ x: 0, y: 0 }));
    try {
      for (const selector of [".cs-more-trigger"]) {
        const trigger = host.querySelector<HTMLButtonElement>(selector)!;
        trigger.focus();
        const shortcut = (key: string) => act(() => trigger.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ctrlKey: true })));
        shortcut("a"); expect(editor.get().selection).toHaveLength(1);
        shortcut("c"); shortcut("v");
        expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(2);
        shortcut("z"); expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(1);
      }
    } finally { stop(); }
  });

  it("exposes shared undo/redo history and leaves Workshop controls intact", () => {
    act(() => root.render(<Toolbar />));
    expect(button("Undo").disabled).toBe(true);
    act(() => addPart("not", 5, 5));
    const edited = editor.get().project;
    click(button("Undo"));
    expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(0);
    click(button("Redo"));
    expect(editor.get().project).toBe(edited);
    expect(button("Timeline")).toBeNull();
    act(() => root.render(<Toolbar game />));
    expect(button("Undo")).toBeNull();
    expect(button("Timeline")).not.toBeNull();
  });

  it("leaves held placement when choosing a construction tool", () => {
    act(() => {
      root.render(<Toolbar />);
      editor.set({ placing: { kind: "and", rot: 0 } });
    });
    click(button("Wire"));
    expect(editor.get().tool).toBe("wire");
    expect(editor.get().placing).toBeNull();
    expect(button("Select").getAttribute("aria-pressed")).toBe("false");
    expect(button("Wire").getAttribute("aria-pressed")).toBe("true");
    click(button("Hand"));
    expect(editor.get().placing).toBeNull();
    expect(editor.get().tool).toBe("hand");
    click(button("Select"));
    expect(editor.get().tool).toBe("select");
    expect(editor.get().past).toHaveLength(0);
  });

  it("offers selection, branching, Add and history in 3D", () => {
    const onAdd = vi.fn();
    act(() => { editor.set({ view: "3d" }); root.render(<Toolbar onAdd={onAdd} />); });
    expect(button("Hand")).toBeNull();
    click(button("Wire"));
    expect(editor.get().tool).toBe("wire");
    expect(button("Wire")?.getAttribute("aria-pressed")).toBe("true");
    click(button("Select"));
    expect(editor.get().tool).toBe("select");
    click(button("Add part"));
    expect(onAdd).toHaveBeenCalledOnce();
    act(() => addPart("not", 5, 5));
    click(button("Undo"));
    expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(0);
    click(button("Redo"));
    expect(editor.get().project.circuits[editor.get().active]!.parts).toHaveLength(1);
    act(() => editor.set({ view: "pcb" }));
    expect(host.querySelector(".toolbar")).toBeNull();
  });

  it("rotates and cancels a named placement in every editable dimension without changing the circuit", () => {
    const project = editor.get().project;
    project.circuits.chip = {
      id: "chip",
      name: "My reusable arithmetic machine",
      isChip: true,
      parts: [],
      wires: [],
      notes: [],
    };
    for (const view of ["2d", "iso", "3d"] as const) {
      act(() => {
        editor.set({ view, placing: { kind: "chip", chip: "chip", rot: 0 } });
        root.render(<PlacementActions />);
      });
      expect(host.querySelector("section")?.getAttribute("aria-label")).toBe(
        "Placing My reusable arithmetic machine",
      );
      const repeat = host.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
      act(() => repeat.click());
      expect(editor.get().placing?.repeat).toBe(true);
      const buttons = host.querySelectorAll<HTMLButtonElement>("button");
      click(buttons[0]!);
      expect(editor.get().placing?.rot).toBe(1);
      click(buttons[1]!);
      expect(editor.get().placing).toBeNull();
      expect(editor.get().project).toBe(project);
      expect(editor.get().past).toHaveLength(0);
    }
  });
});

describe("project options disclosure", () => {
  it("introduces the first lesson with essential tools and keeps advanced analysis reachable", () => {
    const project = buildFirstPixelProject();
    const onAdd = vi.fn();
    act(() => {
      editor.set({ project, active: project.main });
      root.render(<><TopBar panelsOpen={false} onTogglePanels={() => {}} panelsId="panels" /><Toolbar onAdd={onAdd} /></>);
    });
    expect(button("Wire")).not.toBeNull();
    expect(button("Hand")).toBeNull();
    expect(button("Add part")).toBeNull();
    expect(button("Zoom out")).toBeNull();
    expect(host.querySelector(".cs-parts-bar")).toBeNull();
    expect(host.querySelectorAll(".topbar button[aria-haspopup]")).toHaveLength(1);
    click(button("More"));
    expect(host.querySelector('[role="dialog"]')).not.toBeNull();
    expect(button("Add part")).not.toBeNull();
    // Time controls live in the sim cluster, not in the More menu.
    expect(host.querySelector('[role="dialog"] button[aria-label="Step"]')).toBeNull();
    expect(host.querySelectorAll('.cs-signal-detail-choices:not(.cs-info-view) input[type="radio"]')).toHaveLength(3);
    const timing = host.querySelector<HTMLInputElement>('.cs-info-view input[aria-label="Timing"]')!;
    act(() => timing.click());
    expect(editor.get().timingView).toBe(true);
    act(() => host.querySelector<HTMLInputElement>('.cs-info-view input[aria-label="Off"]')!.click());
    expect(editor.get().timingView).toBe(false);
    click(option("Verilog"));
    expect(editor.get().bottom).toBe("verilog");
    expect(document.activeElement).toBe(button("More"));
    expect(editor.get().project).toBe(project);
    expect(editor.get().past).toHaveLength(0);
  });

  it("opens the spatial parts catalog from lesson Tools without using a schematic placement coordinate", () => {
    const project = buildFirstPixelProject(), showParts = vi.fn();
    act(() => {
      editor.set({ project, active: project.main, view: "3d" });
      root.render(<TopBar panelsOpen={false} onTogglePanels={showParts} panelsId="panels" />);
    });
    click(button("More"));
    click(button("Add part"));
    expect(showParts).toHaveBeenCalledOnce();
    expect(editor.get().quickAdd).toBeNull();
    expect(editor.get().project).toBe(project);
  });
  it("presents an unclocked circuit as live and gathers every time control in one group", () => {
    act(() => root.render(<TopBar panelsOpen onTogglePanels={() => {}} panelsId="panels" />));
    const cluster = host.querySelector<HTMLElement>(".cs-sim-cluster")!;
    expect(cluster.getAttribute("role")).toBe("group");
    expect(cluster.getAttribute("aria-label")).toBe(translate("en", "sim.controls"));
    expect(cluster.querySelector(".cs-sim-live")?.textContent).toBe("Live");
    expect(button("Run")).toBeNull();
    expect(button("Pause")).toBeNull();
    expect(button("Step")).toBeNull();
    expect(cluster.querySelector(".cs-sim-speed")).toBeNull();
    expect(cluster.querySelector(".cs-sim-cycle")).toBeNull();
    expect(button("Explain propagation")).toBeNull();
    expect(cluster.contains(button("Reset"))).toBe(true);
    act(() => addPart("clock", 0, 0));
    const project = editor.get().project, history = editor.get().past;
    expect(host.querySelector(".cs-sim-live")).toBeNull();
    expect(button("Run").disabled).toBe(false);
    const speed = cluster.querySelector<HTMLSelectElement>("select.cs-sim-speed")!;
    expect(speed.getAttribute("aria-label")).toBe("Speed");
    const cycle = cluster.querySelector("output.cs-sim-cycle")!;
    expect(cycle.textContent).toBe("Cycle 0");
    const step = button("Step");
    expect(step.disabled).toBe(false);
    click(step);
    expect(cycle.textContent).toBe("Cycle 1");
    click(step);
    expect(cycle.textContent).toBe("Cycle 2");
    expect(engine.ticks).toBe(3);
    click(button("Run"));
    expect(button("Step").disabled).toBe(true);
    click(button("Pause"));
    click(button("Reset"));
    expect(cycle.textContent).toBe("Cycle 0");
    expect(editor.get().project).toBe(project);
    expect(editor.get().past).toBe(history);
  });

  it("reserves both localized clock labels and exposes active slow motion without changing the document", () => {
    act(() => addPart("clock", 0, 0));
    const project = editor.get().project, history = editor.get().past;
    for (const { id: locale } of LOCALES) {
      act(() => {
        editor.set({ locale, running: false, slowmo: false });
        root.render(<TopBar panelsOpen={false} onTogglePanels={() => {}} panelsId="panels" />);
      });
      const run = translate(locale, "sim.run"), pause = translate(locale, "sim.pause");
      const control = button(run);
      expect([...control.querySelectorAll('.cs-clock-label > [aria-hidden]')].map((node) => node.textContent)).toEqual([run, pause]);
      expect(control.querySelector('.cs-clock-label > span:not([aria-hidden])')?.textContent).toBe(run);
      click(control);
      expect(button(pause)).toBe(control);
      expect(control.querySelector('.cs-clock-label > span:not([aria-hidden])')?.textContent).toBe(pause);
      expect(control.classList.contains("on")).toBe(true);
      click(button(editorChromeCopy(locale, "more")));
      click(option(editorChromeCopy(locale, "slow")));
      click(button(editorChromeCopy(locale, "more")));
      const slow = button(editorChromeCopy(locale, "slow"));
      expect(slow.getAttribute("aria-pressed")).toBe("true");
      expect(editor.get().running).toBe(false);
      expect(button(run)).toBe(control);
      expect(button(editorChromeCopy(locale, "nextGate"))).not.toBeNull();
      click(slow);
      expect(button(editorChromeCopy(locale, "slow"))).toBeNull();
      expect(button(editorChromeCopy(locale, "nextGate"))).toBeNull();
    }
    expect(editor.get().project).toBe(project);
    expect(editor.get().past).toBe(history);
  });

  it("keeps views available and analysis secondary, preserves the document, and restores disclosure focus", () => {
    const details = vi.fn();
    act(() => root.render(<><TopBar panelsOpen={false} onTogglePanels={() => {}} panelsId="panels" onShowCircuitDetails={details} /><BottomPanel /></>));
    const project = editor.get().project;
    expect(button("3D").getAttribute("aria-pressed")).toBe("false");
    expect(host.querySelector(".forge-bottom")).toBeNull();
    const more = button("More");
    click(more);
    expect(button("Schematic").getAttribute("aria-pressed")).toBe("true");
    click(host.querySelector<HTMLButtonElement>('.cs-more-view[aria-label="3D"]')!);
    expect(editor.get().view).toBe("3d");
    expect(document.activeElement).toBe(more);
    click(more);
    click(option("Verilog"));
    expect(editor.get().bottom).toBe("verilog");
    expect(host.querySelector(".forge-bottom h2")?.textContent).toBe("Verilog");
    expect(host.querySelector(".bottom-tabs")).toBeNull();
    click([...host.querySelectorAll<HTMLButtonElement>(".cs-analysis-tabs button")].find((tab) => tab.textContent === "Truth table")!);
    expect(editor.get().bottom).toBe("table");
    click(button("Close analysis"));
    expect(host.querySelector(".forge-bottom")).toBeNull();
    expect(document.activeElement).toBe(more);
    click(more);
    click(option("Circuit details"));
    expect(details).toHaveBeenCalledOnce();
    expect(editor.get().project).toBe(project);
    expect(editor.get().past).toHaveLength(0);
  });

  it("reveals secondary controls, isolates shortcuts, and restores focus on Escape", () => {
    act(() => root.render(<TopBar panelsOpen onTogglePanels={() => {}} panelsId="panels" />));
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    const trigger = button("More");
    trigger.focus();
    click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector(".locale-picker select")?.querySelectorAll("option")).toHaveLength(6);
    const dialog = host.querySelector('[role="dialog"]')!;
    expect(dialog.querySelectorAll("select")).toHaveLength(1);
    expect(dialog.querySelector(`[aria-label="${translate("en", "sim.controls")}"]`)).toBeNull();
    expect([...dialog.querySelectorAll("button")].some((candidate) => candidate.textContent === "Reset")).toBe(false);
    const propagate = vi.fn();
    window.addEventListener("keydown", propagate);
    act(() =>
      host
        .querySelector('[role="dialog"]')!
        .dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        ),
    );
    expect(propagate).not.toHaveBeenCalled();
    expect(host.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    window.removeEventListener("keydown", propagate);
    click(trigger);
    act(() => document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(host.querySelector('[role="dialog"]')).toBeNull();
  });

  it("provides explicit new action and placement copy for every supported locale", () => {
    for (const { id } of LOCALES)
      for (const key of [
        "options",
        "project",
        "language",
        "slow",
        "placing",
        "placeHint",
        "analyze",
        "circuitDetails",
        "closeAnalysis",
        "board",
        "tools",
      ] as const) {
        expect(editorChromeCopy(id, key, { part: "NAND" })).not.toContain("{part}");
        expect(editorChromeCopy(id, key).length).toBeGreaterThan(0);
      }
  });
});
