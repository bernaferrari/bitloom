// @vitest-environment jsdom
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { placedPins } from "../model/geometry";
import type { Part, Project, Rot, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import {
  GateJunctionFaces3D,
  GateJunctionModel3D,
  JUNCTION_CLOSE_GRID_PX,
  JUNCTION_FACE_CAP,
  junctionRoads3D,
  junctionValueAnchor3D,
  observedJunctions3D,
} from "./gateJunction3d";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({
  id,
  kind,
  props,
  x: 5,
  y: 4,
  rot: 0,
});
const wire = (id: string, source: string, target: string, input: string): Wire => ({
  id,
  from: { part: source, pin: "o" },
  to: { part: target, pin: input },
});
function projectFor(parts: Part[], wires: Wire[] = []): Project {
  return {
    id: "junction",
    name: "Junctions",
    main: "main",
    updatedAt: 0,
    circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } },
  };
}
function setup(kind: string, connected = true) {
  const project = projectFor(
    [part("a", "switch"), part("b", "switch"), part("gate", kind)],
    [
      wire("a-gate", "a", "gate", "i0"),
      ...(connected && kind !== "not" && kind !== "buf" ? [wire("b-gate", "b", "gate", "i1")] : []),
    ],
  );
  const engine = new Engine();
  engine.compile(project, "main");
  const observe = () => observedJunctions3D(project, "main", engine, ["gate"], () => 0.2)[0]!;
  return { project, engine, observe };
}

afterEach(() => vi.restoreAllMocks());

describe("observed road junction semantics", () => {
  it("keeps gate roads for a selected gate or its operated input, while selected wires stay exact", () => {
    const { project, engine } = setup("xor");
    expect(observedJunctions3D(project, "main", engine, ["gate"], () => .2).map((face) => face.id)).toEqual(["gate"]);
    expect(observedJunctions3D(project, "main", engine, ["a"], () => .2).map((face) => face.id)).toEqual(["gate"]);
    expect(observedJunctions3D(project, "main", engine, ["a-gate"], () => .2)).toEqual([]);
    expect(observedJunctions3D(project, "main", engine, [], () => .2)).toEqual([]);
    expect(observedJunctions3D(project, "main", engine, ["a"], () => .2, { detail: "all" }).map((face) => face.id)).toEqual(["gate"]);
  });

  it("shows actual 0/1/X lanes and output without changing any simulation state", () => {
    const { engine, observe } = setup("and", false);
    const before = {
      v: [...engine.v],
      u: [...engine.u],
      nodes: engine.nodes.map((node) => structuredClone(node.state)),
    };
    expect(observe().inputs.map((pin) => pin.display.text)).toEqual(["0", "X"]);
    expect(observe().output.display.text).toBe("0");
    expect({
      v: [...engine.v],
      u: [...engine.u],
      nodes: engine.nodes.map((node) => node.state),
    }).toEqual(before);
    engine.setInput("a", 1);
    expect(observe().inputs.map((pin) => pin.display.text)).toEqual(["1", "X"]);
    expect(observe().output.display.text).toBe("X");
    expect(observe().inputs[1]!.display.tone).toBe("unknown");
  });

  it("shows pending NAND output during a real propagation wave instead of evaluating another result", () => {
    const { engine, observe } = setup("nand");
    engine.setSlowmo(true);
    engine.setInput("a", 1);
    engine.setInput("b", 1);
    engine.stepWave();
    expect(observe().inputs.map((input) => input.display.text)).toEqual(["1", "1"]);
    expect(observe().output.display.text).toBe("1");
    engine.stepWave();
    expect(observe().output.display.text).toBe("0");
  });

  it.each([
    ["and", "both", false, "0", "1"],
    ["nand", "both", true, "1", "0"],
    ["or", "any", false, "1", "1"],
    ["nor", "any", true, "0", "0"],
    ["xor", "different", false, "1", "0"],
    ["xnor", "different", true, "0", "1"],
  ])(
    "%s uses the same station plus its real inversion/output",
    (kind, rule, inverted, mixed, both) => {
      const { engine, observe } = setup(kind as string);
      engine.setInput("a", 1);
      const face = observe();
      expect(face.rule).toMatchObject({ rule, inverted });
      expect(face.inputs.map((pin) => pin.display.text)).toEqual(["1", "0"]);
      expect(face.output.display.text).toBe(mixed);
      expect(junctionRoads3D(face).invert !== null).toBe(inverted);
      engine.setInput("b", 1);
      expect(observe().output.display.text).toBe(both);
      if (inverted) expect(face.description).toContain("Then invert");
    },
  );

  it("unary Flip/Pass roads observe their output, while buses and ambiguous multi-input Different stations stay excluded", () => {
    const flip = setup("not");
    expect(flip.observe().rule.rule).toBe("flip");
    expect(flip.observe().output.display.text).toBe("1");
    flip.engine.setInput("a", 1);
    expect(flip.observe().output.display.text).toBe("0");
    const pass = setup("buf");
    pass.engine.setInput("a", 1);
    expect(pass.observe().rule.rule).toBe("pass");
    expect(pass.observe().output.display.text).toBe("1");
    const project = projectFor([
      part("bus", "and", { bits: 8 }),
      part("parity", "xor", { inputs: 3 }),
      part("many", "and", { inputs: 3 }),
    ]);
    const engine = new Engine();
    engine.compile(project, "main");
    const faces = observedJunctions3D(project, "main", engine, [], () => 0.2, { detail: "all" });
    expect(faces.map((face) => face.id)).toEqual(["many"]);
    expect(faces[0]!.rule.rule).toBe("all");
  });

  it.each([0, 1, 2, 3] as Rot[])(
    "uses actual placed pin positions and inward roads at rotation %i",
    (rot) => {
      const { project, engine } = setup("nand");
      const gate = project.circuits.main!.parts.find((candidate) => candidate.id === "gate")!;
      gate.rot = rot;
      const face = observedJunctions3D(project, "main", engine, ["gate"], () => 0.2)[0]!;
      const actual = placedPins(gate, project);
      const roads = junctionRoads3D(face);
      for (const road of roads.inputs) {
        const pin = actual.find((candidate) => candidate.spec.id === road.port.pin)!;
        expect(road.port.position).toEqual(pin.pos);
        expect(road.points[0]).toEqual({
          x: pin.pos.x - pin.dir.x * 0.32,
          y: pin.pos.y - pin.dir.y * 0.32,
        });
        expect(road.points.at(-1)).not.toEqual(roads.center);
        expect(road.points.at(-1)!.x).toBeGreaterThanOrEqual(roads.center.x - roads.station.w / 2);
        expect(road.points.at(-1)!.x).toBeLessThanOrEqual(roads.center.x + roads.station.w / 2);
        expect(road.points.at(-1)!.y).toBeGreaterThanOrEqual(roads.center.y - roads.station.h / 2);
        expect(road.points.at(-1)!.y).toBeLessThanOrEqual(roads.center.y + roads.station.h / 2);
      }
      expect(roads.inputs[0]!.points.at(-1)).not.toEqual(roads.inputs[1]!.points.at(-1));
      expect(face.output.position).toEqual(actual.find((pin) => pin.spec.dir === "out")!.pos);
      expect(roads.output[0]).not.toEqual(roads.center);
      expect(roads.invert).not.toBeNull();
    },
  );

  it.each(["and", "nand", "or", "nor", "xor", "xnor"])(
    "%s keeps complete value badges away from silhouette edges in every rotation",
    (kind) => {
      for (const rot of [0, 1, 2, 3] as Rot[]) {
        const { project, engine } = setup(kind);
        project.circuits.main!.parts.find((candidate) => candidate.id === "gate")!.rot = rot;
        const face = observedJunctions3D(project, "main", engine, ["gate"], () => 0.2)[0]!;
        for (const port of [...face.inputs, face.output]) {
          const anchor = junctionValueAnchor3D(face, port);
          expect(anchor).not.toBeNull();
          if (!anchor) continue;
          // Shortest distance to every outline segment protects the entire badge, not just its center.
          for (let i = 0; i < face.outline.length; i++) {
            const a = face.outline[i]!,
              b = face.outline[(i + 1) % face.outline.length]!;
            const dx = b.x - a.x,
              dy = b.y - a.y;
            const lengthSquared = dx * dx + dy * dy;
            const t = lengthSquared
              ? Math.max(
                  0,
                  Math.min(1, ((anchor.x - a.x) * dx + (anchor.y - a.y) * dy) / lengthSquared),
                )
              : 0;
            expect(Math.hypot(anchor.x - a.x - t * dx, anchor.y - a.y - t * dy)).toBeGreaterThan(
              0.31,
            );
          }
          const invert = junctionRoads3D(face).invert;
          if (invert && port === face.output) expect(invert).toEqual(anchor);
        }
      }
    },
  );

  it("caches geometry across ticks, observes only sixteen eligible gates, and does no large-unselected circuit walk", () => {
    const project = projectFor(
      Array.from({ length: 100 }, (_, index) => part(`gate${index}`, "nand")),
    );
    const engine = new Engine();
    engine.compile(project, "main");
    const model = new GateJunctionModel3D();
    const values = vi.spyOn(engine, "value");
    expect(model.observe(project, "main", engine, [], () => 0.2)).toEqual([]);
    expect(values).not.toHaveBeenCalled();
    const selected = project.circuits.main!.parts.map((candidate) => candidate.id);
    const first = model.observe(project, "main", engine, selected, () => 0.2);
    expect(first).toHaveLength(JUNCTION_FACE_CAP);
    expect(values).toHaveBeenCalledTimes(JUNCTION_FACE_CAP * 3);
    const second = model.observe(project, "main", engine, [...selected], () => 0.2);
    expect(second[0]!.bounds).toBe(first[0]!.bounds);
    expect(second[0]!.inputs[0]!.position).toBe(first[0]!.inputs[0]!.position);
    const changed = { ...project, updatedAt: 1 };
    expect(model.observe(changed, "main", engine, selected, () => 0.2)[0]!.bounds).not.toBe(
      first[0]!.bounds,
    );
    // Iterating this large array would throw, even though checking its length remains cheap.
    const noWalk = projectFor(
      new Proxy(project.circuits.main!.parts, {
        get(target, key) {
          if (key === Symbol.iterator) throw new Error("Unexpected geometry scan");
          return Reflect.get(target, key);
        },
      }),
    );
    expect(model.observe(noWalk, "main", engine, [], () => 0.2)).toEqual([]);
  });

  it("applies All visibility and selection before the face budget, and refreshes a paused view revision", () => {
    const project = projectFor(Array.from({ length: 100 }, (_, index) => part(`gate${index}`, "nand")));
    const engine = new Engine(); engine.compile(project, "main");
    const model = new GateJunctionModel3D();
    const all = model.observe(project, "main", engine, ["gate99"], () => .2, { detail: "all" });
    expect(all[0]!.id).toBe("gate99"); expect(all).toHaveLength(JUNCTION_FACE_CAP);
    const firstView = model.observe(project, "main", engine, [], () => .2, { detail: "all", visibilityKey: 1, visiblePart: (part) => part.id === "gate98" });
    expect(firstView.map((face) => face.id)).toEqual(["gate98"]);
    const secondView = model.observe(project, "main", engine, [], () => .2, { detail: "all", visibilityKey: 2, visiblePart: (part) => part.id === "gate99" });
    expect(secondView.map((face) => face.id)).toEqual(["gate99"]);
  });
});

function context() {
  return {
    setTransform: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    clip: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    roundRect: vi.fn(),
    arc: vi.fn(),
    setLineDash: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

describe("bounded junction face resources", () => {
  it("reuses textures and geometry, redraws only changed observations, culls distant/behind-camera faces, and disposes once", () => {
    const ctx = context();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const host = document.createElement("div");
    const renderer = new GateJunctionFaces3D(host);
    const { engine, observe } = setup("nand");
    const face = observe();
    renderer.sync([face], "Inputs meet a rule; output continues");
    const mesh = renderer.group.children.find((child) => child instanceof THREE.Mesh) as THREE.Mesh<
      THREE.PlaneGeometry,
      THREE.MeshBasicMaterial
    >;
    const texture = mesh.material.map as THREE.CanvasTexture;
    const canvas = texture.image as HTMLCanvasElement;
    const redraws = vi.mocked(ctx.clearRect).mock.calls.length;
    const textureDispose = vi.spyOn(texture, "dispose");
    const materialDispose = vi.spyOn(mesh.material, "dispose");
    const geometryDispose = vi.spyOn(mesh.geometry, "dispose");
    renderer.sync([observe()], "Inputs meet a rule; output continues");
    expect(mesh.material.map).toBe(texture);
    expect(ctx.clearRect).toHaveBeenCalledTimes(redraws);
    engine.setInput("a", 1);
    renderer.sync([observe()], "Inputs meet a rule; output continues");
    expect(ctx.clearRect).toHaveBeenCalledTimes(redraws + 1);
    expect(vi.mocked(ctx.fillText).mock.calls.some(([text]) => text === "0")).toBe(true);
    expect(vi.mocked(ctx.fillText).mock.calls.some(([text]) => text === "1")).toBe(true);
    expect(vi.mocked(ctx.fillText).mock.calls.some(([text]) => text === "NAND")).toBe(true);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100);
    camera.position.set(mesh.position.x, 2, mesh.position.z + 2);
    camera.lookAt(mesh.position);
    camera.updateMatrixWorld();
    const visibility = vi.fn();
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX - 1, undefined, visibility);
    expect(renderer.snapshot()[0]!.visible).toBe(false);
    expect(visibility).not.toHaveBeenCalled();
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX, undefined, visibility);
    expect(renderer.snapshot()[0]!.visible).toBe(true);
    expect(renderer.isVisible("gate")).toBe(true);
    expect(visibility).toHaveBeenLastCalledWith("gate", true);
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX, undefined, visibility);
    expect(visibility).toHaveBeenCalledOnce();
    camera.position.set(mesh.position.x, mesh.position.y + 0.1, mesh.position.z + 2);
    camera.lookAt(mesh.position);
    camera.updateMatrixWorld();
    renderer.layout(true, camera, 100, undefined, visibility);
    expect(renderer.snapshot()[0]!.visible).toBe(false);
    expect(renderer.isVisible("gate")).toBe(false);
    camera.position.set(mesh.position.x, 2, mesh.position.z + 2);
    camera.lookAt(mesh.position);
    camera.updateMatrixWorld();
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX, undefined, visibility);
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX, new Set(["gate"]), visibility);
    expect(renderer.snapshot()[0]!.visible).toBe(false);
    expect(renderer.isVisible("gate")).toBe(false);
    expect(visibility).toHaveBeenLastCalledWith("gate", false);
    renderer.layout(true, camera, JUNCTION_CLOSE_GRID_PX, undefined, visibility);
    camera.lookAt(mesh.position.x, 4, mesh.position.z + 4);
    camera.updateMatrixWorld();
    renderer.layout(true, camera, 100, undefined, visibility);
    expect(renderer.snapshot()[0]!.visible).toBe(false);
    expect(visibility).toHaveBeenLastCalledWith("gate", false);
    renderer.sync(
      Array.from({ length: 100 }, () => face),
      "Junction guide",
    );
    expect(renderer.group.children.filter((child) => child instanceof THREE.Mesh)).toHaveLength(JUNCTION_FACE_CAP);
    expect(
      renderer.group.children.filter((child) => child instanceof THREE.Mesh).every((child) => (child as THREE.Mesh).geometry === mesh.geometry),
    ).toBe(true);
    expect(host.querySelectorAll("[role='img']")).toHaveLength(JUNCTION_FACE_CAP);
    renderer.dispose();
    renderer.dispose();
    expect(textureDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(canvas.width).toBe(0);
    expect(host.children).toHaveLength(0);
    expect(renderer.snapshot()).toEqual([]);
  });

  it("draws unknown lanes distinctly and preserves full semantics when static faces are visually culled", () => {
    const ctx = context();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const renderer = new GateJunctionFaces3D(document.createElement("div"));
    const face = setup("xor", false).observe();
    renderer.sync([face], "Junction guide");
    // Unknown channels use amber physical conductors and explicit X readouts, not a painted fake road.
    expect(face.inputs.some((input) => input.display.tone === "unknown")).toBe(true);
    expect(vi.mocked(ctx.fillText).mock.calls.some(([text]) => text === "X")).toBe(true);
    renderer.layout(false, new THREE.PerspectiveCamera(), 100);
    expect(renderer.snapshot()[0]!.visible).toBe(false);
    expect(renderer.semantics.querySelector("[role='img']")?.getAttribute("aria-label")).toContain(
      "i1 X",
    );
    renderer.sync([], "Junction guide");
    expect(renderer.semantics.hidden).toBe(true);
    renderer.dispose();
  });
});
