// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildLevelProject } from "../game/runner";
import { levelById } from "../game/levels";
import { partBounds } from "../model/geometry";
import { G } from "../model/types";
import { canvasControlBox } from "./canvasOcclusion";
import { createFitRequestTracker, fitViewport, lessonFitInsets } from "./fitViewport";
import { fitSignal, loadProject } from "../state/editor";

afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks(); });

function firstWireBounds() {
  const project = buildLevelProject(levelById("wire")!);
  const parts = project.circuits[project.main]!.parts.map((part) => partBounds(part, project));
  return { x0: Math.min(...parts.map((part) => part.x - 3)) * G, y0: Math.min(...parts.map((part) => part.y - 2)) * G, x1: Math.max(...parts.map((part) => part.x + part.w)) * G, y1: Math.max(...parts.map((part) => part.y + part.h)) * G };
}
function box(element: Element, x: number, y: number, width: number, height: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({ x, y, left: x, top: y, right: x + width, bottom: y + height, width, height, toJSON() {} });
}
function lessonChrome(width: number, height: number, cardHeight = 150) {
  const editor = document.createElement("div"); editor.className = "editor";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const card = document.createElement("aside"); card.className = "lv-card";
  const hotbar = document.createElement("div"); hotbar.className = "gm-hotbar-wrap";
  editor.append(svg, card, hotbar); document.body.append(editor);
  box(svg, 40, 48, width, height);
  box(card, 40 + (width - 540) / 2, 48 + 72, 540, cardHeight);
  box(hotbar, 40 + (width - 500) / 2, 48 + height - 116, 500, 96);
  return { svg, card: canvasControlBox(svg, ".lv-card")!, hotbar: canvasControlBox(svg, ".gm-hotbar-wrap")! };
}

describe("explicit circuit framing", () => {
  it("applies a pending first project load when the canvas tracker is created afterwards", () => {
    loadProject(buildLevelProject(levelById("wire")!));
    const pending = fitSignal.get();
    expect(pending).toBeGreaterThan(0);
    // App lazily imports Canvas2D after loadProject has queued the initial Fit command.
    const importedAfterLoad = createFitRequestTracker();
    expect(importedAfterLoad(pending)).toBe(true);
    expect(importedAfterLoad(pending)).toBe(false);
  });

  it.each([{ width: 1280, height: 900 }, { width: 800, height: 1280 }])("centres the first wire between the actual lesson and hotbar at $width × $height", ({ width, height }) => {
    const { svg, card, hotbar } = lessonChrome(width, height);
    const insets = lessonFitInsets(width, height, card, hotbar);
    const bounds = firstWireBounds();
    const camera = fitViewport(bounds, width, height, insets);
    const left = (bounds.x0 - camera.x) * camera.zoom;
    const right = (bounds.x1 - camera.x) * camera.zoom;
    const top = (bounds.y0 - camera.y) * camera.zoom;
    const bottom = (bounds.y1 - camera.y) * camera.zoom;
    expect(insets.left).toBe(insets.right);
    expect((left + right) / 2).toBeCloseTo(width / 2, 8);
    expect(left).toBeGreaterThanOrEqual(insets.left - 0.001);
    expect(right).toBeLessThanOrEqual(width - insets.right + 0.001);
    // Working scale (DESIGN-SYSTEM.md, Precision): a tiny board may open up to 2.4×, never a showcase blow-up.
    expect(camera.zoom).toBeLessThanOrEqual(2.4);
    expect(right - left).toBeGreaterThan(400);
    expect(top).toBeGreaterThanOrEqual(card.y + card.h + 20);
    expect(bottom).toBeLessThanOrEqual(hotbar.y - 20);
    expect(canvasControlBox(svg, ".missing")).toBeUndefined();
  });

  it("measures an expanded lesson on an explicit Fit instead of reserving an old sidebar width", () => {
    const { card, hotbar } = lessonChrome(1280, 900, 340);
    const bounds = firstWireBounds();
    const insets = lessonFitInsets(1280, 900, card, hotbar);
    const camera = fitViewport(bounds, 1280, 900, insets);
    expect((bounds.y0 - camera.y) * camera.zoom).toBeGreaterThanOrEqual(card.y + card.h + 20);
    expect((bounds.y1 - camera.y) * camera.zoom).toBeLessThanOrEqual(hotbar.y - 20);
    expect(insets.left).toBe(insets.right);
  });

  it("preserves a manually chosen camera across edits and view remounts until another Fit request", () => {
    const requested = createFitRequestTracker(0);
    const bounds = firstWireBounds();
    const insets = lessonFitInsets(1280, 900);
    expect(requested(1)).toBe(true);
    let camera = fitViewport(bounds, 1280, 900, insets);
    const manual = { x: -83, y: 15, zoom: 1.25 };
    camera = manual;
    // Reopening the same 2D viewport and editing the graph leave the command counter unchanged.
    if (requested(1)) camera = fitViewport(bounds, 1280, 900, insets);
    expect(camera).toBe(manual);
    if (requested(1)) camera = fitViewport({ ...bounds, x1: bounds.x1 + 100 }, 1280, 900, insets);
    expect(camera).toBe(manual);
    expect(requested(2)).toBe(true);
    camera = fitViewport(bounds, 1280, 900, insets);
    expect(camera).not.toEqual(manual);
  });
});

describe("goal card docked at the left", () => {
  it("frames the circuit to the right of the card, so Hint or Learn growing it never covers a switch", () => {
    const insets = lessonFitInsets(1440, 844, { x: 16, y: 16, w: 340, h: 200 }, { x: 618, y: 720, w: 204, h: 108 });
    expect(insets.left).toBe(388);
    const bounds = firstWireBounds();
    const camera = fitViewport(bounds, 1440, 844, insets);
    expect((bounds.x0 - camera.x) * camera.zoom).toBeGreaterThanOrEqual(388 - 0.001);
  });
  it("keeps only a thin side margin on a phone", () => {
    expect(lessonFitInsets(390, 788).left).toBe(12);
  });
});

describe("working scale", () => {
  it("lets very small boards open closer and eases normal boards down to 1.6×", async () => {
    const { workingMaxZoom } = await import("./fitViewport");
    expect(workingMaxZoom({ x0: 0, y0: 0, x1: 240, y1: 80 })).toBeCloseTo(2.4);
    expect(workingMaxZoom({ x0: 0, y0: 0, x1: 1200, y1: 600 })).toBeCloseTo(1.6);
    const mid = workingMaxZoom({ x0: 0, y0: 0, x1: 500, y1: 200 });
    expect(mid).toBeGreaterThan(1.6);
    expect(mid).toBeLessThan(2.4);
  });
});

describe("layout memory", () => {
  it("asks for a new frame only after the board size really changed", async () => {
    const { createLayoutMemory } = await import("./fitViewport");
    const memory = createLayoutMemory();
    expect(memory.changed("ws", 1440, 900)).toBe(false);
    memory.remember("ws", 390, 844);
    expect(memory.changed("ws", 400, 850)).toBe(false);
    expect(memory.changed("ws", 1440, 900)).toBe(true);
    expect(memory.changed("other", 1440, 900)).toBe(false);
  });
});
