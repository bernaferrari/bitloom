// @vitest-environment jsdom
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { placedPins } from "../model/geometry";
import { Engine } from "../sim/engine";
import { SelectionBoundsAccumulator } from "../render/selectionBounds";
import { DEFAULT_FLOW, PacketFlow, makeTrack } from "./packets";
import {
  SIGNAL_CHARACTER_CAP,
  SIGNAL_LABEL_CAP,
  SIGNAL_PART_CAP,
  SIGNAL_PACKET_CAP,
  SignalGlyphs3D,
  SignalLabels3D,
  SignalProjection3D,
  SignalWordLayout3D,
  SIGNAL_GLYPH_MIN_TILE_PX,
  SIGNAL_WORD_GAP_PX,
  capturedPacketDisplay,
  focusedSignalParts,
  observedSignalAnnotations,
  signalMotionAllowed,
  type SignalAnnotation,
} from "./signalExplanation3d";

const part = (id: string, kind: string): Part => ({ id, kind, x: 0, y: 0, rot: 0, props: {} });
const wire = (id: string, from: string, output: string, to: string, input: string): Wire => ({
  id,
  from: { part: from, pin: output },
  to: { part: to, pin: input },
});
function projectFor(parts: Part[], wires: Wire[]): Project {
  return {
    id: "signal-test",
    name: "Signals",
    main: "main",
    circuits: { main: { id: "main", name: "Signals", parts, wires, notes: [] } },
    updatedAt: 0,
  };
}

describe("3D observed explanations", () => {
  it("shows real zero, one and undriven X at ports and describes a gate from observed values", () => {
    const project = projectFor(
      [part("a", "switch"), part("gate", "xor")],
      [wire("a-gate", "a", "o", "gate", "i0")],
    );
    const engine = new Engine();
    engine.compile(project, project.main);
    engine.setInput("a", 1);
    const before = {
      values: [...engine.v],
      unknown: [...engine.u],
      states: engine.nodes.map((node) => structuredClone(node.state)),
    };
    const labels = observedSignalAnnotations(project, "main", engine, [], () => 0.2, { detail: "all" });
    expect(labels.find((label) => label.key === "gate:in:i0")?.text).toContain("1");
    expect(labels.find((label) => label.key === "gate:in:i1")?.text).toContain("X");
    expect(labels.find((label) => label.key === "gate:equation")?.text).toBe("1 XOR X → X");
    expect({
      values: [...engine.v],
      unknown: [...engine.u],
      states: engine.nodes.map((node) => node.state),
    }).toEqual(before);
    engine.setInput("a", 0);
    expect(
      observedSignalAnnotations(project, "main", engine, [], () => 0.2, { detail: "all" }).find(
        (label) => label.key === "a:out:o",
      )?.text,
    ).toContain("0");
  });

  it("register Q stays held when D changes and changes only when the real clock rises", () => {
    const project = projectFor(
      [part("data", "switch"), part("clock", "switch"), part("register", "dff")],
      [
        wire("data-register", "data", "o", "register", "d"),
        wire("clock-register", "clock", "o", "register", "clk"),
      ],
    );
    const engine = new Engine();
    engine.compile(project, project.main);
    const q = () =>
      observedSignalAnnotations(project, "main", engine, ["register"], () => 0.2).find(
        (label) => label.key === "register:out:q",
      )!.text;
    expect(q()).toBe("Q 0");
    engine.setInput("data", 1);
    expect(q()).toBe("Q 0");
    engine.setInput("clock", 1);
    expect(q()).toBe("Q 1");
    engine.setInput("data", 0);
    expect(q()).toBe("Q 1");
  });

  it("shows explicit input pulls without turning floating inputs into zero", () => {
    const project = projectFor([part("adder", "add")], []);
    const engine = new Engine();
    engine.compile(project, project.main);
    const labels = observedSignalAnnotations(project, "main", engine, ["adder"], () => 0.2);
    expect(labels.find((label) => label.key === "adder:in:ci")?.text).toBe("Cin 0");
    expect(labels.find((label) => label.key === "adder:in:a")?.text).toContain("XXXX");
  });

  it("anchors every label to the rotated physical pin and the actual floor or workshop roof", () => {
    const gate = { ...part("gate", "xor"), x: 12, y: 8, rot: 1 as const };
    const project = projectFor([gate], []);
    const engine = new Engine();
    engine.compile(project, "main");
    const labels = observedSignalAnnotations(project, "main", engine, [gate.id], () => 0.2, {
      portHeight: (x, y) => (x + y) / 100,
    });
    for (const pin of placedPins(gate, project)) {
      const label = labels.find((item) => item.key === `gate:${pin.spec.dir}:${pin.spec.id}`)!;
      expect(label.anchor).toEqual({ ...pin.pos, height: (pin.pos.x + pin.pos.y) / 100 + 0.028 });
      expect(label.x === pin.pos.x && label.y === pin.pos.y).toBe(false);
    }
    expect(observedSignalAnnotations(project, "main", engine, [gate.id], () => 0.2)[0]!.anchor?.height).toBe(0.028);
  });

  it("focuses both endpoints of a selected wire and remains bounded on large circuits", () => {
    const parts = Array.from({ length: 220 }, (_, index) => part(`part${index}`, "const"));
    parts[20] = part("part20", "not");
    const project = projectFor(parts, [wire("selected-wire", "part10", "o", "part20", "i0")]);
    const engine = new Engine();
    engine.compile(project, project.main);
    expect(observedSignalAnnotations(project, "main", engine, [], () => 0.2)).toEqual([]);
    expect(focusedSignalParts(project, "main", ["selected-wire"])).toEqual(
      new Set(["part10", "part20"]),
    );
    const selected = observedSignalAnnotations(
      project,
      "main",
      engine,
      ["selected-wire"],
      () => 0.2,
    );
    expect(new Set(selected.map((label) => label.part))).toEqual(new Set(["part10", "part20"]));
    expect(
      observedSignalAnnotations(
        project,
        "main",
        engine,
        parts.map((candidate) => candidate.id),
        () => 0.2,
      ),
    ).toHaveLength(SIGNAL_PART_CAP + 2);
  });

  it("keeps connected gate observations when a selected source is toggled, without expanding recursively", () => {
    const project = projectFor(
      [part("a", "switch"), part("gate", "not"), part("next", "not")],
      [wire("first", "a", "o", "gate", "i0"), wire("second", "gate", "o", "next", "i0")],
    );
    const engine = new Engine();
    engine.compile(project, "main");
    const observe = () => observedSignalAnnotations(project, "main", engine, ["a"], () => 0.2);
    expect(focusedSignalParts(project, "main", ["a"])).toEqual(new Set(["a", "gate"]));
    expect(observe().find((label) => label.key === "gate:out:o")?.text).toBe("Y 1");
    expect(observe().map((label) => label.key)).toEqual(["a:out:o", "gate:in:i0", "gate:out:o", "gate:equation"]);
    engine.setInput("a", 1);
    const labels = observe();
    expect(labels.find((label) => label.key === "gate:in:i0")?.text).toContain("1");
    expect(labels.find((label) => label.key === "gate:out:o")?.text).toContain("0");
    expect(labels.filter((label) => label.equation).map((label) => label.part)).toEqual(["gate"]);
    expect(labels.some((label) => label.part === "next")).toBe(false);
  });

  it("keeps a selected gate to its own values and suppresses only an actually explained equation", () => {
    const project = projectFor([part("a", "switch"), part("gate", "xor"), part("split", "split")], [wire("input", "a", "o", "gate", "i0"), wire("result", "gate", "o", "split", "i")]);
    const engine = new Engine(); engine.compile(project, "main");
    const observe = (explainedParts?: readonly string[]) => observedSignalAnnotations(project, "main", engine, ["gate"], () => .2, { explainedParts });
    const labels = observe();
    expect(labels.map((label) => label.key)).toEqual(["gate:in:i0", "gate:in:i1", "gate:out:o", "gate:equation"]);
    expect(labels.find((label) => label.key === "gate:in:i1")?.text).toBe("B X");
    const explained = observe(["gate"]);
    expect(explained).toEqual(labels.filter((label) => !label.equation));
    expect(observe(["a"])).toEqual(labels);
    expect(observe()).toEqual(labels);
  });

  it("a wire reveals only its exact endpoint values, including a splitter input", () => {
    const project = projectFor([part("a", "switch"), part("gate", "xor"), part("split", "split")], [wire("input", "a", "o", "gate", "i0"), wire("result", "gate", "o", "split", "i")]);
    const engine = new Engine(); engine.compile(project, "main");
    const labels = observedSignalAnnotations(project, "main", engine, ["result"], () => .2);
    expect(labels.map((label) => label.key)).toEqual(["gate:out:o", "split:in:i"]);
    expect(labels.every((label) => !label.equation && label.detail.includes("X"))).toBe(true);
  });

  it("describes every real gate input even when only one receiving port is in focus", () => {
    const project = projectFor([part("a", "switch"), part("gate", "or")], [wire("input", "a", "o", "gate", "i0")]);
    const engine = new Engine(); engine.compile(project, "main");
    const labels = observedSignalAnnotations(project, "main", engine, ["a"], () => .2);
    expect(labels.find((label) => label.key === "gate:in:i1")).toBeUndefined();
    expect(labels.find((label) => label.key === "gate:equation")?.text).toBe("0 OR X → X");
  });

  it("source consequences retain real unknown output transitions without unrelated inputs or split branches", () => {
    const project = projectFor([part("a", "switch"), part("gate", "or"), { ...part("split", "split"), props: { bits: 4 } }, part("next", "not")], [wire("input", "a", "o", "gate", "i0"), wire("fork", "a", "o", "split", "i"), wire("result", "gate", "o", "next", "i0")]);
    const engine = new Engine(); engine.compile(project, "main");
    const selected = ["a"];
    const observe = () => observedSignalAnnotations(project, "main", engine, selected, () => .2);
    const expected = ["a:out:o", "gate:in:i0", "gate:out:o", "gate:equation", "split:in:i"];
    expect(observe().map((label) => label.key)).toEqual(expected);
    expect(observe().find((label) => label.key === "gate:out:o")?.text).toBe("Y X");
    engine.setInput("a", 1);
    const before = { v: [...engine.v], u: [...engine.u], ticks: engine.ticks, states: engine.nodes.map((node) => structuredClone(node.state)) };
    expect(observe().find((label) => label.key === "gate:out:o")?.text).toBe("Y 1");
    expect(observe().map((label) => label.key)).toEqual(expected);
    expect({ v: [...engine.v], u: [...engine.u], ticks: engine.ticks, states: engine.nodes.map((node) => node.state) }).toEqual(before);
  });

  it("prioritizes selected parts and bounds a large fanout neighbourhood", () => {
    const gates = Array.from({ length: 250 }, (_, index) => part(`gate${index}`, "not"));
    const project = projectFor(
      [...gates, part("source", "switch")],
      gates.map((gate) => wire(gate.id + "-wire", "source", "o", gate.id, "i0")),
    );
    const engine = new Engine();
    engine.compile(project, "main");
    const focus = focusedSignalParts(project, "main", ["source", "gate249"]);
    expect(focus?.size).toBe(SIGNAL_PART_CAP);
    expect([...focus!].slice(0, 2)).toEqual(["source", "gate249"]);
    const labels = observedSignalAnnotations(project, "main", engine, ["source"], () => 0.2);
    expect(labels[0]?.part).toBe("source");
    expect(labels[0]?.detail).toContain("×250");
    expect(new Set(labels.map((label) => label.part)).size).toBe(SIGNAL_PART_CAP);
    expect(labels.length).toBeLessThanOrEqual(SIGNAL_LABEL_CAP);
  });

  it("refreshes connection indexes after a circuit edit and ignores stale selection ids", () => {
    const project = projectFor([part("a", "switch"), part("gate", "not")], []);
    expect(focusedSignalParts(project, "main", ["missing"])).toEqual(new Set());
    expect(focusedSignalParts(project, "main", ["a"])).toEqual(new Set(["a"]));
    project.circuits.main = {
      ...project.circuits.main!,
      wires: [wire("added", "a", "o", "gate", "i0")],
    };
    expect(focusedSignalParts(project, "main", ["a"])).toEqual(new Set(["a", "gate"]));
  });

  it("captures partial unknown bus bits and duplicates one observed change at fanout", () => {
    const tracks = [
      makeTrack(
        [
          { x: 0, y: 0 },
          { x: 12, y: 0 },
        ],
        1,
        4,
      ),
      makeTrack(
        [
          { x: 0, y: 0 },
          { x: 12, y: 4 },
        ],
        1,
        4,
      ),
    ];
    const flow = new PacketFlow(tracks, { ...DEFAULT_FLOW, minGap: 0 });
    let current = { v: 0, u: 0 };
    flow.observe(() => current, 0);
    current = { v: 9, u: 2 };
    expect(flow.observe(() => current, 100)).toBe(2);
    const captured = flow.packets[0]!;
    expect(capturedPacketDisplay(captured, tracks[0]!).binary).toBe("10X1");
    current = { v: 3, u: 0 };
    flow.observe(() => current, 500);
    expect(capturedPacketDisplay(captured, tracks[0]!).binary).toBe("10X1");
    expect(flow.packets[1]!.value).toBe(captured.value);
    expect(flow.packets[1]!.unknownMask).toBe(captured.unknownMask);
    expect(flow.step(10_000)[0]).toMatchObject({ value: 9, unknownMask: 2 });
  });

  it("respects reduced motion and hidden documents without changing static observed values", () => {
    expect(signalMotionAllowed(true, false, false)).toBe(true);
    expect(signalMotionAllowed(true, true, false)).toBe(false);
    expect(signalMotionAllowed(true, false, true)).toBe(false);
    expect(signalMotionAllowed(false, false, false)).toBe(false);
  });
});

describe("bounded renderer resources", () => {
  const annotation = (text: string): SignalAnnotation => ({
    key: "port",
    part: "gate",
    text,
    detail: "8b · 10101010",
    tone: "bus",
    equation: false,
    x: 1,
    y: 1,
    height: 0.2,
  });

  it("reports only actual placed selected-port boxes, with exact wire endpoints and hidden state respected", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    labels.sync([annotation("A 1"), { ...annotation("B 0"), key: "other", part: "other" }, { ...annotation("1 XOR 0 → 1"), key: "rule", equation: true }]);
    labels.layout(true, (item) => ({ x: item.key === "other" ? 300 : 100, y: item.equation ? 150 : 60, z: 0 }), 500, 300);
    const bounds = new SelectionBoundsAccumulator();
    labels.includeSelectedPorts(new Set(["gate"]), bounds);
    for (const key of ["x", "y", "w", "h"] as const) expect(bounds.value![key]).toBeCloseTo(labels.occupied[0]![key], 8);
    bounds.reset(); labels.includeSelectedPorts(new Set(), bounds, new Set(["other"]));
    for (const key of ["x", "y", "w", "h"] as const) expect(bounds.value![key]).toBeCloseTo(labels.occupied[1]![key], 8);
    labels.layout(false, () => ({ x: 100, y: 60, z: 0 }), 500, 300);
    bounds.reset(); labels.includeSelectedPorts(new Set(["gate", "other"]), bounds);
    expect(bounds.value).toBeNull();
    labels.dispose();
  });

  it("reuses pooled labels, hides far/offscreen text and removes the layer on teardown", () => {
    const host = document.createElement("div");
    const labels = new SignalLabels3D(host);
    labels.sync([annotation("A 0")]);
    const first = labels.billboards.firstElementChild!;
    expect((first as HTMLElement).hidden).toBe(true);
    labels.sync([annotation("A 1")]);
    expect(labels.billboards.firstElementChild).toBe(first);
    expect(first.textContent).toBe("A 1");
    expect(first.getAttribute("title")).toContain("10101010");
    labels.layout(false, () => ({ x: 20, y: 20, z: 0 }), 100, 100);
    expect(labels.billboards.hidden).toBe(true);
    expect(labels.element.hidden).toBe(false);
    labels.layout(true, () => ({ x: 20, y: 20, z: 0 }), 100, 100);
    expect((first as HTMLElement).hidden).toBe(false);
    labels.layout(true, () => ({ x: 120, y: 20, z: 0 }), 100, 100);
    expect((first as HTMLElement).hidden).toBe(true);
    labels.layout(true, () => ({ x: 20, y: 20, z: Infinity }), 100, 100);
    expect((first as HTMLElement).hidden).toBe(true);
    labels.sync(Array.from({ length: SIGNAL_LABEL_CAP + 80 }, () => annotation("A 1")));
    expect(labels.billboards.children).toHaveLength(SIGNAL_LABEL_CAP);
    expect(labels.element.querySelectorAll('[role="img"]')).toHaveLength(SIGNAL_LABEL_CAP);
    labels.dispose();
    expect(host.children).toHaveLength(0);
  });

  it("keeps port values outside gate bodies, rejects colliding equations and preserves their semantic detail", () => {
    const host = document.createElement("div");
    const labels = new SignalLabels3D(host);
    const ports = [annotation("0"), { ...annotation("1"), key: "other" }];
    const equation = { ...annotation("0 AND 1 → 0"), key: "equation", equation: true };
    labels.sync([...ports, equation], {
      label: "Signal values",
      description: "Observed logic values",
    });
    labels.layout(
      true,
      (item) => ({
        x: item.key === "other" ? 82 : item.equation ? 60 : 38,
        y: 50,
        z: 0,
        body: { x: 40, y: 40, w: 40, h: 30 },
      }),
      110,
      95,
      undefined,
      [{ x: 0, y: 0, w: 110, h: 36 }],
    );
    const shownPorts = labels.billboards.querySelectorAll<HTMLElement>(
      ".cs-signal3d-port:not([hidden])",
    );
    expect(shownPorts).toHaveLength(2);
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-equation")!.hidden).toBe(
      true,
    );
    expect(labels.element.getAttribute("role")).toBe("group");
    expect(labels.element.getAttribute("aria-label")).toBe("Signal values");
    expect(labels.element.querySelector('[role="img"][aria-label="8b · 10101010"]')).not.toBeNull();
    labels.dispose();
  });

  it("moves an equation above its body when the dock blocks every lower row and restores the preferred row when clear", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    labels.sync([{ ...annotation("NOT 0 → 1"), key: "equation", equation: true, detail: "NOT · NOT 0 → 1" }]);
    const equation = labels.billboards.querySelector<HTMLElement>(".cs-signal3d-equation")!;
    const semantic = labels.element.querySelector<HTMLElement>('[role="img"]')!;
    const body = { x: 160, y: 100, w: 80, h: 50 };
    const dock = { x: 0, y: 150, w: 400, h: 150 };
    const project = () => ({ x: 200, y: 125, z: 0, body });
    labels.layout(true, project, 400, 300);
    expect(equation.hidden).toBe(false);
    expect(labels.occupied[0]!.y).toBe(body.y + body.h + 4);
    const preferred = { ...labels.occupied[0]! };

    labels.layout(true, project, 400, 300, undefined, [dock]);
    expect(equation.hidden).toBe(false);
    expect(labels.occupied[0]).toEqual(dock);
    const above = labels.occupied[1]!;
    expect(above.y + above.h).toBeLessThan(body.y);
    expect(above.y + above.h).toBeLessThan(dock.y);
    expect(semantic.hidden).toBe(false);
    expect(semantic.getAttribute("aria-label")).toBe("NOT · NOT 0 → 1");

    labels.layout(true, project, 400, 300, undefined, [{ x: 0, y: 0, w: 400, h: 300 }]);
    expect(equation.hidden).toBe(true);
    expect(semantic.hidden).toBe(false);
    labels.layout(true, project, 400, 300, undefined, []);
    expect(equation.hidden).toBe(false);
    expect(labels.occupied).toEqual([preferred]);
    expect(labels.billboards.querySelector(".cs-signal3d-equation")).toBe(equation);
    labels.dispose();
  });

  it("projects labels through camera orbit/zoom and rejects points behind the camera", () => {
    const camera = new THREE.PerspectiveCamera(40, 2, 0.01, 100);
    camera.position.set(0, 1, 5);
    camera.lookAt(0, 0.2, 0);
    const projection = new SignalProjection3D();
    const label = { ...annotation("A 1"), x: 8, y: 0 };
    projection.setCamera(camera, 200, 100);
    const first = { ...projection.project(label) };
    camera.position.set(3, 1, 5);
    camera.lookAt(0, 0.2, 0);
    projection.setCamera(camera, 200, 100);
    const orbit = { ...projection.project(label) };
    expect(orbit.x).not.toBeCloseTo(first.x);
    camera.fov = 20;
    camera.updateProjectionMatrix();
    projection.setCamera(camera, 200, 100);
    expect(Math.abs(projection.project(label).x - 100)).toBeGreaterThan(Math.abs(orbit.x - 100));
    expect(projection.project({ ...label, x: 40, y: 100 }).z).toBe(Infinity);
  });

  it("projects the physical sleeve independently of the higher floating label position", () => {
    const camera = new THREE.PerspectiveCamera(40, 2, 0.01, 100);
    camera.position.set(1, 2, 5);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const projection = new SignalProjection3D();
    projection.setCamera(camera, 400, 200);
    const label = { ...annotation("Y 1"), anchor: { x: 2, y: 3, height: .028 } };
    const screen = projection.project(label);
    const physical = new THREE.Vector3(.2, .028, .3).project(camera);
    expect(screen.anchorX).toBeCloseTo((physical.x + 1) * 200);
    expect(screen.anchorY).toBeCloseTo((1 - physical.y) * 100);
    expect(screen.anchorY).not.toBeCloseTo(screen.y);
    expect(projection.project(annotation("A 0")).anchorX).toBeUndefined();
  });

  it("uses one value channel while a detailed gate face is readable and restores external fallbacks", () => {
    const host = document.createElement("div");
    const labels = new SignalLabels3D(host);
    labels.sync([
      { ...annotation("A 1"), pin: "i0" },
      { ...annotation("Y 1"), key: "output", pin: "o" },
      { ...annotation("1 AND 1 → 1"), key: "equation", equation: true },
    ]);
    const project = (item: SignalAnnotation) => ({ x: 120, y: item.equation ? 100 : 30, z: 0 });
    labels.layout(true, project, 250, 200, (_part, pin) => pin !== "o");
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-port")!.hidden).toBe(true);
    expect(labels.billboards.querySelector<HTMLElement>('[data-signal-port="output"]')!.hidden).toBe(false);
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-equation")!.hidden).toBe(true);
    // Visual subtraction must not remove the accessible explanation.
    expect(labels.element.querySelectorAll('[role="img"]:not([hidden])')).toHaveLength(3);
    labels.layout(true, project, 250, 200, () => false);
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-port")!.hidden).toBe(false);
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-equation")!.hidden).toBe(false);
    labels.dispose();
  });

  it("keeps a focused output readable beside a neighbouring body when the nearest label rows are occupied", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    labels.sync([annotation("Y 1010"), { ...annotation("i 1010"), key: "neighbor", part: "neighbor" }]);
    labels.layout(true, (item) => item.part === "neighbor"
      ? { x: 200, y: 100, z: 0, body: { x: 135, y: 70, w: 120, h: 60 } }
      : { x: 130, y: 100, z: 0, body: { x: 50, y: 50, w: 80, h: 80 } }, 400, 240);
    const output = labels.billboards.querySelector<HTMLElement>('[data-signal-part="gate"]')!;
    expect(output.hidden).toBe(false);
    const box = labels.occupied[0]!;
    // Below the body is closer to this port than the first free row above its neighbour.
    expect(box.y).toBe(134);
    expect(box.x + box.w / 2).toBe(130);
    expect(box.x + box.w).toBeLessThanOrEqual(400);
    labels.dispose();
  });

  it("keeps the named output at the body perimeter when a neighbouring splitter fills the side gap", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    labels.sync([annotation("Y 1010"), { ...annotation("i 1010"), key: "neighbor", part: "neighbor" }]);
    labels.layout(true, (item) => item.part === "neighbor"
      ? { x: 200, y: 100, z: 0, body: { x: 135, y: 20, w: 120, h: 140 } }
      : { x: 130, y: 100, z: 0, body: { x: 50, y: 50, w: 80, h: 130 } }, 400, 260);
    expect(labels.billboards.querySelector<HTMLElement>('[data-signal-part="gate"]')!.hidden).toBe(false);
    const box = labels.occupied[0]!;
    expect(box.y).toBeGreaterThan(180);
    expect(box.y + box.h).toBeLessThanOrEqual(260);
    labels.dispose();
  });

  it("ties a displaced Y value back to its exact sleeve and pools/hides the quiet leader with the label", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    const output = annotation("Y 1010");
    labels.sync([output, { ...annotation("i 1010"), key: "neighbor", part: "neighbor" }]);
    const project = (item: SignalAnnotation) => item.part === "neighbor"
      ? { x: 200, y: 100, z: 0, body: { x: 135, y: 20, w: 120, h: 140 } }
      : { x: 130, y: 100, z: 0, anchorX: 130, anchorY: 100, body: { x: 50, y: 50, w: 80, h: 130 } };
    labels.layout(true, project, 400, 260);
    const leader = labels.leaders.querySelector("path")!;
    expect(leader.hasAttribute("hidden")).toBe(false);
    expect(leader.getAttribute("d")).toBe("M130.0,100.0 L130.0,184.0");
    expect(labels.leaders.getAttribute("aria-hidden")).toBe("true");
    expect(labels.element.querySelectorAll('[role="img"]')).toHaveLength(2);
    labels.sync([{ ...output, text: "Y 1111" }]);
    labels.layout(true, project, 400, 260);
    expect(labels.leaders.querySelector("path")).toBe(leader);
    expect(labels.leaders.querySelectorAll("path")).toHaveLength(2);
    // Removing the neighbouring body allows a nearby label without a leader.
    expect(labels.leaders.querySelectorAll("path:not([hidden])")).toHaveLength(0);
    labels.layout(false, project, 400, 260);
    expect(labels.leaders.hasAttribute("hidden")).toBe(true);
    labels.layout(true, () => ({ x: 600, y: 100, z: 0 }), 400, 260);
    expect(leader.hasAttribute("hidden")).toBe(true);
    labels.dispose();
  });

  it("reuses one glyph atlas/buffer, enforces packet and character caps, and disposes once", () => {
    const texture = new THREE.Texture();
    const glyphs = new SignalGlyphs3D(texture);
    const buffer = glyphs.mesh.instanceMatrix.array;
    const textureDispose = vi.spyOn(texture, "dispose");
    const geometryDispose = vi.spyOn(glyphs.mesh.geometry, "dispose");
    const materialDispose = vi.spyOn(glyphs.mesh.material as THREE.Material, "dispose");
    glyphs.begin();
    for (let index = 0; index < SIGNAL_PACKET_CAP + 100; index++)
      glyphs.append("0xDEADBEEF", index, 0.2, 0);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(SIGNAL_PACKET_CAP * 10);
    expect(glyphs.mesh.count).toBeLessThanOrEqual(SIGNAL_CHARACTER_CAP);
    glyphs.begin();
    expect(glyphs.append("1".repeat(SIGNAL_CHARACTER_CAP + 1), 0, 0, 0)).toBe(false);
    glyphs.append("X", 0, 0.2, 0);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(1);
    expect(glyphs.mesh.instanceMatrix.array).toBe(buffer);
    glyphs.finish(false);
    expect(glyphs.mesh.count).toBe(0);
    glyphs.dispose();
    glyphs.dispose();
    expect(textureDispose).toHaveBeenCalledTimes(1);
    expect(geometryDispose).toHaveBeenCalledTimes(1);
    expect(materialDispose).toHaveBeenCalledTimes(1);
  });

  it("keeps compact unknown-bus separators as spaces instead of rendering fallback question glyphs", () => {
    const glyphs = new SignalGlyphs3D(new THREE.Texture());
    glyphs.begin();
    glyphs.append("8b · X", 0, 0.2, 0);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(4);
    expect([...glyphs.mesh.geometry.attributes.glyphOffset!.array.slice(0, 4)]).toEqual(
      expect.arrayContaining([
        expect.closeTo(-0.1325),
        expect.closeTo(0.0265),
        expect.closeTo(0.1325),
      ]),
    );
    glyphs.dispose();
  });
});

describe("readable projected signal traffic", () => {
  const camera = (span = 2.5) => {
    const view = new THREE.OrthographicCamera(-span * 2 / 3, span * 2 / 3, span / 2, -span / 2, 0.01, 100);
    view.position.set(0, 0, 5);
    view.lookAt(0, 0, 0);
    return view;
  };

  it("keeps portrait-fit traffic readable without hiding 15px words or enlarging distant overview traffic", () => {
    const perspective = new THREE.PerspectiveCamera(38, 800 / 1180, .01, 100);
    perspective.position.set(0, 0, 8);
    perspective.lookAt(0, 0, 0);
    const glyphs = new SignalGlyphs3D(new THREE.Texture());
    glyphs.begin({ camera: perspective, width: 800, height: 1180 });
    expect(glyphs.append("10", 0, 0, 0)).toBe(true);
    glyphs.finish(true);
    const word = glyphs.words()[0]!;
    expect(word.tilePx).toBeCloseTo(18);
    expect(word.tilePx * 44 / 64).toBeGreaterThanOrEqual(12);
    // Read the exact values uploaded to the production shader, including whole-word spacing.
    const shader = glyphs.mesh.material as THREE.ShaderMaterial;
    const geometry = glyphs.mesh.geometry;
    const size = geometry.getAttribute("position").getY(0) * 2;
    const scale = geometry.getAttribute("glyphScale").getX(0);
    const offsets = geometry.getAttribute("glyphOffset");
    const worldHeight = size * scale;
    const worldWidth = (size + offsets.getX(1) - offsets.getX(0)) * scale;
    const pixelsPerWorld = 1180 / (2 * 8 * Math.tan(THREE.MathUtils.degToRad(19)));
    expect(worldHeight * pixelsPerWorld).toBeCloseTo(word.h, 4);
    expect(worldWidth * pixelsPerWorld).toBeCloseTo(word.w, 4);
    expect(shader.vertexShader).toContain("glyphScale");
    perspective.position.z = 18;
    glyphs.begin({ camera: perspective, width: 800, height: 1180 });
    expect(glyphs.append("1", 0, 0, 0)).toBe(false);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(0);
    glyphs.dispose();
  });

  it("preserves a readable atlas character with bounded scaling and uses actual perspective depth", () => {
    const layout = new SignalWordLayout3D();
    layout.begin(camera(5), 800, 600);
    expect(layout.place("1", 0, 0, 0)).toBe(true);
    expect(layout.words[0]!.scale).toBe(2);
    layout.begin(camera(6), 800, 600);
    expect(layout.place("1", 0, 0, 0)).toBe(false);
    layout.begin(camera(), 800, 600);
    expect(layout.place("1", 0, 0, 0)).toBe(true);
    expect(layout.words[0]!.scale).toBe(1);
    expect(layout.words[0]!.tilePx).toBeCloseTo(SIGNAL_GLYPH_MIN_TILE_PX);
    expect(layout.words[0]!.tilePx * 44 / 64).toBeGreaterThanOrEqual(12);
    const perspective = new THREE.PerspectiveCamera(45, 4 / 3, 0.01, 100);
    perspective.position.set(0, 0, 5);
    perspective.lookAt(0, 0, 0);
    layout.begin(perspective, 800, 600);
    expect(layout.place("1", 0, 0, 0)).toBe(true);
    layout.begin(perspective, 800, 600);
    expect(layout.place("1", 0, 0, 30)).toBe(true);
    expect(layout.place("1", 0, 0, 60)).toBe(false);
  });

  it("spaces whole bus words and adjacent lanes rather than counting individual sprites", () => {
    const layout = new SignalWordLayout3D();
    layout.begin(camera(), 800, 600);
    expect(layout.place("0xDEADBEEF", 0, 0, 0)).toBe(true);
    expect(layout.place("0x00000000", 3, 0, 0)).toBe(false);
    expect(layout.place("0x00000000", 7, 0, 0)).toBe(true);
    expect(layout.place("0", 0, 0.05, 0)).toBe(false);
    expect(layout.words).toHaveLength(2);
    const [first, second] = layout.words;
    expect(second!.x - first!.x - first!.w).toBeGreaterThanOrEqual(SIGNAL_WORD_GAP_PX);
    layout.begin(camera(), 800, 600);
    expect(layout.words).toHaveLength(0);
    expect(layout.place("0", 0, 0, 0)).toBe(true);
  });

  it("protects static port labels and culls clipped words at the viewport edge", () => {
    const layout = new SignalWordLayout3D();
    layout.begin(camera(), 800, 600, [{ x: 390, y: 290, w: 20, h: 20 }]);
    expect(layout.place("1", 0, 0, 0)).toBe(false);
    expect(layout.place("1", 3, 0, 0)).toBe(true);
    expect(layout.place("0xDEADBEEF", 15, 0, 0)).toBe(false);
  });

  it("keeps an admitted continuous carrier visible while crossing a static label or another lane", () => {
    const glyphs = new SignalGlyphs3D(new THREE.Texture());
    const view = camera();
    glyphs.begin({ camera: view, width: 800, height: 600, blockers: [{ x: 0, y: 0, w: 800, h: 600 }] });
    expect(glyphs.append("0", 0, 0, 0, { continuous: true })).toBe(true);
    expect(glyphs.append("1", .02, 0, 0, { continuous: true })).toBe(true);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(2);
    expect(glyphs.words().map((word) => word.text)).toEqual(["0", "1"]);
    glyphs.dispose();
  });

  it("keeps continuous bits compact at close zoom instead of growing into large floating signs", () => {
    const glyphs = new SignalGlyphs3D(new THREE.Texture());
    glyphs.begin({ camera: camera(.8), width: 800, height: 600 });
    expect(glyphs.append("1", 0, 0, 0, { continuous: true })).toBe(true);
    glyphs.finish(true);
    expect(glyphs.words()[0]!.tilePx).toBeGreaterThanOrEqual(18);
    expect(glyphs.words()[0]!.tilePx).toBeLessThanOrEqual(24);
    glyphs.dispose();
  });

  it("omits unreadable/overlapping glyphs while keeping static values available", () => {
    const labels = new SignalLabels3D(document.createElement("div"));
    labels.sync([{ key: "A", part: "A", text: "A 1", detail: "A 1", tone: "high", equation: false, x: 0, y: 0, height: 0 }]);
    labels.layout(true, () => ({ x: 400, y: 300, z: 0 }), 800, 600);
    const glyphs = new SignalGlyphs3D(new THREE.Texture());
    glyphs.begin({ camera: camera(6), width: 800, height: 600, blockers: labels.occupied });
    expect(glyphs.append("1", 3, 0, 0)).toBe(false);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(0);
    expect(labels.billboards.querySelector<HTMLElement>(".cs-signal3d-port")!.hidden).toBe(false);
    glyphs.begin({ camera: camera(), width: 800, height: 600 });
    expect(glyphs.append("10X1", 0, 0, 0)).toBe(true);
    expect(glyphs.append("0000", 0.5, 0, 0)).toBe(false);
    glyphs.finish(true);
    expect(glyphs.mesh.count).toBe(4);
    expect(glyphs.words()[0]!.text).toBe("10X1");
    glyphs.dispose();
    labels.dispose();
  });
});
