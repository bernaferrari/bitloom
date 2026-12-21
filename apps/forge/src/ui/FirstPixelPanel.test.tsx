// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES } from "../i18n";
import { FIRST_PIXEL_IDS as ids, buildFirstPixelProject } from "../game/firstPixel";
import { firstPixelText } from "../game/firstPixelCopy";
import { pictureText } from "../game/pictureCopy";
import { FIRST_CONTROLLER_IDS } from "../state/firstPixelSession";
import { activeCircuit, commit, editor, engine, loadProject } from "../state/editor";
import { FirstPixelPanel } from "./FirstPixelPanel";
import { openCircuitNavigator } from "./CircuitNavigator";

vi.mock("./CircuitNavigator", () => ({ openCircuitNavigator: vi.fn() }));

let root: Root;
let host: HTMLDivElement;

function button(name: string) {
  const found = [...host.querySelectorAll<HTMLButtonElement>("button")].find((element) => element.getAttribute("aria-label") === name || element.textContent?.trim() === name);
  if (!found) throw new Error(`Missing button: ${name}`);
  return found;
}
function wireSignal() {
  act(() => {
    commit((circuit) => ({ ...circuit, wires: [...circuit.wires,
      { id: "light", from: { part: ids.signal, pin: "o" }, to: { part: ids.light, pin: "i" } },
    ] }));
    engine.setInput(ids.signal, 1);
  });
  const locale = editor.get().locale;
  act(() => button(firstPixelText(locale, "continueScreen")).click());
  act(() => commit((circuit) => ({ ...circuit, wires: [...circuit.wires,
    { id: "colour", from: { part: ids.signal, pin: "o" }, to: { part: ids.screen, pin: "c" } },
  ] })));
}
function writePixel() {
  act(() => {
    engine.setInput(ids.write, 0);
    engine.setInput(ids.write, 1);
    engine.setInput(ids.write, 0);
  });
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  vi.mocked(openCircuitNavigator).mockClear();
  loadProject(buildFirstPixelProject(), { fit: false });
  editor.set({ running: false, sound: false, slowmo: false, locale: "en", selection: [], camera: { x: 10, y: 20, zoom: 1.5 } });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<FirstPixelPanel />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("first pixel guidance stays useful while experimenting", () => {
  it.each(LOCALES)("keeps the entire first interaction accessible in $name", ({ id: locale }) => {
    act(() => editor.set({ locale }));
    expect(host.querySelector("section")?.getAttribute("aria-label")).toBe(firstPixelText(locale, "region"));
    expect(host.querySelector("h2")?.textContent).toBe(firstPixelText(locale, "lightTitle"));
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText(locale, "lightInstruction"));
    expect(host.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe(firstPixelText(locale, "connection", { from: "SIGNAL", to: "LIGHT" }));
    expect(button(firstPixelText(locale, "keyboard"))).toBeDefined();
    expect(button(firstPixelText(locale, "expand")).getAttribute("aria-expanded")).toBe("false");
    act(() => button(firstPixelText(locale, "expand")).click());
    act(() => button(firstPixelText(locale, "minimize")).click());
    expect(button(firstPixelText(locale, "expand")).getAttribute("aria-expanded")).toBe("false");
    expect(host.querySelector<HTMLElement>(".cs-first-pixel-details")!.hidden).toBe(true);
    expect(host.querySelector('[role="status"]')?.closest("[hidden]")).toBeNull();
    expect(button(firstPixelText(locale, "keyboard")).closest("[hidden]")).toBeNull();
    act(() => button(firstPixelText(locale, "expand")).click());
    wireSignal();
    writePixel();
    expect(host.querySelector("h2")?.textContent).toBe(firstPixelText(locale, "complete"));
    expect(host.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe(firstPixelText(locale, "oneStored", { n: 1 }));
    expect(button(pictureText(locale, "title"))).toBeDefined();
  });

  it("starts with one visible task and reveals no screen or address concept before its introduction", () => {
    expect(activeCircuit().parts).toHaveLength(2);
    expect(host.querySelector<HTMLElement>(".cs-first-pixel-details")!.hidden).toBe(true);
    expect(host.querySelectorAll(".cs-first-pixel-steps li")).toHaveLength(1);
    expect(host.textContent).not.toContain("PIXELS");
    expect(host.textContent).not.toContain("X and Y");
    expect(host.textContent).not.toContain(firstPixelText("en", "storeTitle"));
    // The first action is on the board (a pulsing pin); the keyboard path stays available but quiet.
    expect(host.querySelectorAll("button.primary")).toHaveLength(0);
    expect(button(firstPixelText("en", "keyboard"))).toBeDefined();
  });

  it("explains a broken address and opens the real screen without changing circuit, camera, or history", () => {
    wireSignal();
    act(() => commit((circuit) => ({ ...circuit, wires: circuit.wires.filter((wire) => wire.to.pin !== "y") })));
    expect(host.querySelector('[role="status"]')?.textContent).toContain("known 2-bit Y address");
    const before = editor.get();
    const pixels = Array.from(engine.nodeByKey.get(ids.screen)!.state.fb as Uint8Array);
    act(() => button("Inspect PIXELS connections").click());
    expect(vi.mocked(openCircuitNavigator)).toHaveBeenCalledOnce();
    expect(editor.get().selection).toEqual([ids.screen]);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
    expect(editor.get().camera).toBe(before.camera);
    expect(Array.from(engine.nodeByKey.get(ids.screen)!.state.fb as Uint8Array)).toEqual(pixels);
  });

  it("keeps an earned success while giving an accurate next instruction after a wire is removed", () => {
    wireSignal();
    writePixel();
    expect(localStorage.getItem("forge:first-pixel-complete")).toBe("yes");
    act(() => commit((circuit) => ({ ...circuit, wires: circuit.wires.filter((wire) => wire.to.pin !== "x") })));
    expect(host.querySelector("h2")?.textContent).toBe("You made a pixel.");
    expect(host.querySelector('[role="status"]')?.textContent).toContain("known 2-bit X address");
    expect(host.querySelector('[role="status"]')?.textContent).not.toContain("Try a prediction");
    expect(host.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("1 pixel stored");
    expect(host.querySelectorAll('.cs-first-pixel-steps [data-done="true"]')).toHaveLength(3);
    expect(host.querySelector(".cs-first-pixel-steps [aria-current]")).toBeNull();
    act(() => host.querySelector<HTMLDetailsElement>("details")!.open = true);
    const radio = host.querySelector<HTMLInputElement>('input[type="radio"]')!;
    act(() => radio.click());
    expect(button("Try it on my circuit").disabled).toBe(true);
    expect(localStorage.getItem("forge:first-pixel-complete")).toBe("yes");
  });

  it("restores a removed starter through normal Undo instead of replacing the project", () => {
    const original = editor.get().project;
    act(() => commit((circuit) => ({ ...circuit, parts: circuit.parts.filter((part) => part.id !== ids.light), wires: circuit.wires.filter((wire) => wire.to.part !== ids.light) })));
    expect(host.querySelector('[role="status"]')?.textContent).toContain("LIGHT was removed");
    act(() => button("Undo last edit").click());
    expect(editor.get().project).toBe(original);
    expect(activeCircuit().parts.some((part) => part.id === ids.light)).toBe(true);
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText("en", "lightInstruction"));
    expect(editor.get().future).toHaveLength(1);
    expect(document.activeElement).toBe(button("Connect with the keyboard"));
  });

  it("does not navigate a replacement project from a stale recovery action", () => {
    wireSignal();
    act(() => commit((circuit) => ({ ...circuit, wires: circuit.wires.filter((wire) => wire.to.pin !== "x") })));
    const recovery = button("Inspect PIXELS connections");
    recovery.addEventListener("click", () => loadProject({ ...buildFirstPixelProject(), id: "replacement" }, { fit: false }), { once: true, capture: true });
    act(() => recovery.click());
    expect(editor.get().project.id).toBe("replacement");
    expect(editor.get().selection).toEqual([]);
    expect(vi.mocked(openCircuitNavigator)).not.toHaveBeenCalled();
  });

  it("asks for SIGNAL on before a prediction, then reveals only a real change", () => {
    wireSignal();
    writePixel();
    act(() => engine.setInput(ids.signal, 0));
    const disclosure = host.querySelector<HTMLDetailsElement>("details")!;
    act(() => { disclosure.open = true; host.querySelector<HTMLInputElement>('input[type="radio"]')!.click(); });
    expect(host.textContent).toContain(firstPixelText("en", "prepareSignal"));
    expect(button("Try it on my circuit").disabled).toBe(true);
    expect(host.textContent).not.toContain(firstPixelText("en", "reveal"));
    act(() => engine.setInput(ids.signal, 1));
    expect(button("Try it on my circuit").disabled).toBe(false);
    act(() => button("Try it on my circuit").click());
    expect(engine.getInput(ids.signal)).toBe(0);
    expect(host.textContent).toContain(firstPixelText("en", "reveal"));
    expect(host.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("1 pixel stored");
  });

  it("keeps discoveries earned after erasing a pixel and requires a bright pixel for the experiment", () => {
    wireSignal();
    writePixel();
    act(() => engine.setInput(ids.signal, 0));
    writePixel();
    expect(host.querySelector("h2")?.textContent).toBe("You made a pixel.");
    expect(host.querySelectorAll('.cs-first-pixel-steps [data-done="true"]')).toHaveLength(3);
    expect(host.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("0 pixels stored");
    act(() => { host.querySelector<HTMLDetailsElement>("details")!.open = true; host.querySelector<HTMLInputElement>('input[type="radio"]')!.click(); });
    expect(host.textContent).toContain(firstPixelText("en", "preparePixel"));
    expect(button("Try it on my circuit").disabled).toBe(true);
    expect(host.textContent).not.toContain(firstPixelText("en", "reveal"));
  });

  it("waits for actual signal propagation before explaining the result in slow motion", () => {
    wireSignal();
    writePixel();
    act(() => editor.set({ slowmo: true }));
    act(() => { host.querySelector<HTMLDetailsElement>("details")!.open = true; host.querySelector<HTMLInputElement>('input[type="radio"]')!.click(); });
    act(() => button("Try it on my circuit").click());
    expect(host.textContent).toContain(firstPixelText("en", "predictionPending"));
    expect(host.textContent).not.toContain(firstPixelText("en", "reveal"));
    act(() => { for (let step = 0; step < 20 && engine.busy; step++) engine.stepWave(); });
    expect(host.textContent).toContain(firstPixelText("en", "reveal"));
    expect(host.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("1 pixel stored");
  });

  it("renders every real pixel at 32×32, including the last address, in a compact adaptive grid", () => {
    wireSignal();
    act(() => {
      commit((circuit) => ({ ...circuit, parts: circuit.parts.map((part) => part.id === ids.screen
        ? { ...part, props: { ...part.props, res: 5 } }
        : part.id === ids.x || part.id === ids.y ? { ...part, props: { ...part.props, bits: 5 } } : part) }));
      engine.setInput(ids.x, 31);
      engine.setInput(ids.y, 31);
    });
    writePixel();
    const display = host.querySelector<HTMLElement>(".cs-first-pixel-display")!;
    expect(display.children).toHaveLength(1024);
    expect(display.style.getPropertyValue("--pixel-side")).toBe("32");
    expect(display.style.getPropertyValue("--pixel-gap")).toBe("1px");
    expect(display.firstElementChild?.getAttribute("data-lit")).toBe("false");
    expect(display.lastElementChild?.getAttribute("data-lit")).toBe("true");
    expect([...display.children].filter((pixel) => pixel.getAttribute("data-lit") === "true")).toHaveLength(1);
    expect(display.getAttribute("aria-label")).toBe("1 pixel stored");
  });

  it("starts compact on a narrow screen while keeping the current action, success and repair accessible", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    act(() => loadProject(buildFirstPixelProject(), { fit: false }));
    const details = host.querySelector<HTMLElement>(".cs-first-pixel-details")!;
    const expand = button("Show lesson details");
    expect(expand.getAttribute("aria-controls")).toBe(details.id);
    expect(expand.getAttribute("aria-expanded")).toBe("false");
    expect(details.hidden).toBe(true);
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText("en", "lightInstruction"));
    expect(button("Connect with the keyboard").closest("[hidden]")).toBeNull();
    wireSignal();
    writePixel();
    expect(host.querySelector('[role="img"]')?.closest("[hidden]")).toBeNull();
    expect(button("Make a picture").closest("[hidden]")).toBeNull();
    expect([...host.querySelectorAll("summary")].find((element) => element.textContent === "Try a prediction")?.closest("[hidden]")).toBeNull();
    act(() => commit((circuit) => ({ ...circuit, wires: circuit.wires.filter((wire) => wire.to.pin !== "y") })));
    expect(button("Inspect PIXELS connections").closest("[hidden]")).toBeNull();
    expect(host.querySelector('[role="status"]')?.textContent).toContain("known 2-bit Y address");
    expect(host.querySelector(".cs-first-pixel-eyebrow")?.textContent).toBe("Discovery 3 of 3");
    expect(details.hidden).toBe(true);
  });

  it("replaces the wiring instruction with the actual next action when the light is already connected", () => {
    act(() => commit((circuit) => ({ ...circuit, wires: [...circuit.wires, { id: "light", from: { part: ids.signal, pin: "o" }, to: { part: ids.light, pin: "i" } }] })));
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText("en", "turnSignalOn"));
    expect(host.querySelector(".cs-first-pixel-connection")).toBeNull();
    act(() => engine.setInput(ids.signal, 1));
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText("en", "extendInstruction"));
    expect(activeCircuit().parts).toHaveLength(2);
    expect(host.querySelector('.cs-first-pixel-connection')).toBeNull();
    act(() => button(firstPixelText("en", "continueScreen")).click());
    expect(host.querySelector('[role="status"]')?.textContent).toBe(firstPixelText("en", "branchInstruction"));
    expect(host.querySelector('[role="group"]')?.getAttribute("aria-label")).toBe(firstPixelText("en", "connection", { from: "SIGNAL", to: "PIXELS · C" }));
  });
});


it("continues from a real pixel into operating, packaging and reusing a code lock", () => {
  wireSignal();
  writePixel();
  const original = editor.get().project.id;
  act(() => button("Build a code lock").click());
  expect(editor.get().project.id).not.toBe(original);
  expect(host.querySelector("h2")?.textContent).toBe("Your code lock");
  expect(button("Make a component").disabled).toBe(true);
  act(() => {
    engine.setInput(FIRST_CONTROLLER_IDS.a, 1);
    engine.setInput(FIRST_CONTROLLER_IDS.c, 1);
  });
  expect(button("Make a component").disabled).toBe(false);
  act(() => button("Make a component").click());
  expect(host.textContent).toContain("Your lock is now a component");
  act(() => button("Place another").click());
  expect(editor.get().placing?.kind).toBe("chip");
  expect(button("Share")).toBeDefined();
  act(() => button("Open component").click());
  expect(editor.get().active).not.toBe(editor.get().project.main);
  expect(host.querySelector("section")).toBeNull();
});
