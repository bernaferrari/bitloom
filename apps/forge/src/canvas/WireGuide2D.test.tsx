// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject } from "../game/runner";
import { commit, editor, engine, loadProject } from "../state/editor";
import { inputPractice, setUserInput } from "../state/inputInteraction";
import { WireGuide2D } from "./WireGuide2D";
import { buildScene } from "./scene";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let host: HTMLDivElement;
let fixture = 0;
const camera = { x: -300, y: -200, zoom: 1 };

beforeEach(() => {
  localStorage.clear();
  inputPractice.set({ wireLitProject: null });
  editor.set({ locale: "en", sound: false, slowmo: false });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  host = document.createElement("div");
  host.className = "editor";
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  engine.setSlowmo(false);
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function render() {
  const project = editor.get().project;
  const scene = buildScene(project.circuits[project.main]!, project);
  act(() => root.render(<svg><g transform="translate(300 200)"><WireGuide2D scene={scene} camera={camera} width={800} height={400} /></g></svg>));
}
function mount(connected = false) {
  const project = buildLevelProject(levelById("wire")!);
  project.id = `guide_${fixture++}`;
  if (connected) project.circuits[project.main]!.wires.push({ id: "first", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } });
  loadProject(project, { fit: false });
  setUserInput("io_A", 0);
  render();
  return project;
}
const guide = () => host.querySelector<SVGGElement>("[data-wire-guide]");

describe("first-wire contextual guidance", () => {
  it("shows connection endpoints, then asks for actual activation, and stays retired after checker playback", () => {
    mount();
    expect(guide()?.getAttribute("data-wire-guide")).toBe("connect");
    // Copy may say "pin" (DESIGN-SYSTEM.md vocabulary) or the older "port".
    expect(guide()?.getAttribute("aria-label")).toMatch(/^Drag from A’s (round )?(pin|port) to Y’s (round )?(pin|port)\.$/);
    expect(guide()?.getAttribute("pointer-events")).toBe("none");
    // The tour's pulse: a ring and dot on A's pin, a dashed ring on Y's pin, one label.
    expect(guide()?.querySelectorAll("circle:not(.cs-guide-hit)")).toHaveLength(3);
    // Pressing the pill or a finger-sized circle around A's pin starts the wire from that pin.
    expect(guide()?.querySelector(".cs-guide-hit")?.getAttribute("data-pin")).toBe("o");
    expect(guide()?.querySelector("[data-wire-guide-copy]")?.getAttribute("data-part-of")).toBe("io_A");
    expect(guide()?.textContent).toBe("Drag from here");
    expect(host.querySelector("animate,animateMotion,.ghost-hint,.coach")).toBeNull();
    act(() => commit((c) => ({ ...c, wires: [{ id: "first", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } }] })));
    render();
    expect(guide()?.getAttribute("data-wire-guide")).toBe("flip");
    expect(guide()?.textContent).toContain("Click A to send a 1");
    const documentBefore = editor.get().project;
    act(() => engine.setInput("io_A", 1));
    expect(guide()).not.toBeNull();
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => { setUserInput("io_A", 0); setUserInput("io_A", 1); });
    expect(guide()).toBeNull();
    expect(inputPractice.get().wireLitProject).toBe(documentBefore.id);
    act(() => engine.setInput("io_A", 0));
    expect(guide()).toBeNull();
    expect(editor.get().project).toBe(documentBefore);
  });

  it("waits for an actual stepped signal in slow motion without using unrelated source changes", () => {
    const project = mount(true);
    const before = JSON.stringify(project);
    act(() => setUserInput("unrelated", 1));
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => { engine.setSlowmo(true); setUserInput("io_A", 1); });
    expect(engine.value(engine.netAt("io_Y", "i", "in"), 1)).toMatchObject({ v: 0, u: 0 });
    expect(guide()?.getAttribute("data-wire-guide")).toBe("flip");
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => engine.stepWave());
    expect(engine.value(engine.netAt("io_Y", "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    expect(inputPractice.get().wireLitProject).toBe(project.id);
    expect(guide()).toBeNull();
    expect(JSON.stringify(editor.get().project)).toBe(before);
  });

  it("recognizes the light produced by connecting after a genuine switch activation", () => {
    const project = mount();
    act(() => setUserInput("io_A", 1));
    expect(inputPractice.get().wireLitProject).toBeNull();
    act(() => commit((c) => ({ ...c, wires: [{ id: "first", from: { part: "io_A", pin: "o" }, to: { part: "io_Y", pin: "i" } }] })));
    render();
    expect(inputPractice.get().wireLitProject).toBe(project.id);
    expect(guide()).toBeNull();
  });

  it("moves its screen-size instruction out of an unlock card mounted outside the editor", async () => {
    mount();
    const card = document.createElement("div");
    card.className = "reveal-card";
    vi.spyOn(card, "getBoundingClientRect").mockReturnValue({ x: 0, y: 120, left: 0, top: 120, right: 800, bottom: 210, width: 800, height: 90, toJSON() {} });
    await act(async () => { document.body.append(card); });
    const label = host.querySelector<SVGGElement>("[data-wire-guide-copy]")!;
    expect(label.getAttribute("display")).toBe("inline");
    const position = label.getAttribute("transform")!.match(/translate\(([^ ]+) ([^)]+)\)/)!;
    const y = Number(position[2]) + 200;
    expect(y < 102 || y > 228).toBe(true);
    expect(label.getAttribute("transform")).toContain("scale(1)");
  });
});
