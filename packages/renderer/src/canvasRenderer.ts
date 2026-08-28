import type { Point } from "@signal-foundry/core";
import type { Camera, LogicValue, RenderComponent, RenderPin, Scene } from "./types";
import { createSceneGraph, type SceneGraph } from "./sceneGraph";
import { SceneSpatialIndex, viewportWorldBounds } from "./spatialIndex";
import { FramePerformanceWindow, type FramePerformanceSnapshot } from "./framePerformance";
import {
  labelFontWorldPx,
  portRadiusWorldPx,
  renderDetailForZoom,
  renderLabelsAt,
  renderPinNamesAt,
  type RenderDetail,
} from "./lod";

type ThemeName = "light" | "dark";

type ThemeColors = {
  bg: string;
  grid: string;
  gridMajor: string;
  wire: string;
  wireSel: string;
  wire1: string;
  wire0: string;
  wireX: string;
  wireZ: string;
  wireBus: string;
  component: string;
  componentStroke: string;
  componentSel: string;
  componentHover: string;
  text: string;
  textMuted: string;
  pin: string;
  pin1: string;
  pin0: string;
  pinX: string;
  preview: string;
  previewValid: string;
  previewInvalid: string;
  group: string;
  marquee: string;
  guide: string;
  selection: string;
  ledOn: string;
  ledOff: string;
  bodyFill: string;
  bodyStroke: string;
};

const DARK: ThemeColors = {
  bg: "#0b0e14",
  grid: "rgba(80, 96, 128, 0.22)",
  gridMajor: "rgba(100, 118, 150, 0.38)",
  wire: "#7b8fb5",
  wireSel: "#c5d2ff",
  wire1: "#3dd68c",
  wire0: "#5b6478",
  wireX: "#f5c542",
  wireZ: "#6c8cff",
  wireBus: "#2fb8ad",
  component: "#151a24",
  componentStroke: "#6c8cff",
  componentSel: "#a78bfa",
  componentHover: "#8aa4ff",
  text: "#e8ecf4",
  textMuted: "#8b95a8",
  pin: "#3dd68c",
  pin1: "#3dd68c",
  pin0: "#64708a",
  pinX: "#f5c542",
  preview: "rgba(108, 140, 255, 0.45)",
  previewValid: "oklch(0.75 0.14 165)",
  previewInvalid: "oklch(0.70 0.18 25)",
  group: "rgba(108, 140, 255, 0.18)",
  marquee: "rgba(108, 140, 255, 0.15)",
  guide: "rgba(167, 139, 250, 0.75)",
  selection: "rgba(167, 139, 250, 0.35)",
  ledOn: "#2dd4bf",
  ledOff: "#1a2230",
  bodyFill: "#121826",
  bodyStroke: "#8aa0c8",
};

const LIGHT: ThemeColors = {
  bg: "#f3f5fa",
  grid: "rgba(120, 135, 165, 0.22)",
  gridMajor: "rgba(100, 115, 145, 0.38)",
  wire: "#5a6a88",
  wireSel: "#3b5bdb",
  wire1: "#0ca678",
  wire0: "#8b95a8",
  wireX: "#e67700",
  wireZ: "#4c6ef5",
  wireBus: "#087f8c",
  component: "#ffffff",
  componentStroke: "#4c6ef5",
  componentSel: "#7950f2",
  componentHover: "#5c7cfa",
  text: "#12151c",
  textMuted: "#5c667a",
  pin: "#0ca678",
  pin1: "#0ca678",
  pin0: "#868e96",
  pinX: "#e67700",
  preview: "rgba(76, 110, 245, 0.4)",
  previewValid: "oklch(0.50 0.13 165)",
  previewInvalid: "oklch(0.52 0.19 25)",
  group: "rgba(76, 110, 245, 0.12)",
  marquee: "rgba(76, 110, 245, 0.12)",
  guide: "rgba(121, 80, 242, 0.7)",
  selection: "rgba(121, 80, 242, 0.28)",
  ledOn: "#12b886",
  ledOff: "#dee2e6",
  bodyFill: "#ffffff",
  bodyStroke: "#495057",
};

function valueColor(colors: ThemeColors, v?: LogicValue, fallback?: string): string {
  if (typeof v === "string" && v.length > 1) {
    if (v.includes("X")) return colors.wireX;
    if (v.includes("Z")) return colors.wireZ;
    if (/^0+$/.test(v)) return colors.wire0;
    return colors.wireBus;
  }
  if (v === "1") return colors.wire1;
  if (v === "0") return colors.wire0;
  if (v === "X") return colors.wireX;
  if (v === "Z") return colors.wireZ;
  return fallback ?? colors.wire;
}

function pinColor(colors: ThemeColors, v?: LogicValue): string {
  if (typeof v === "string" && v.length > 1) return valueColor(colors, v, colors.pin);
  if (v === "1") return colors.pin1;
  if (v === "0") return colors.pin0;
  if (v === "X" || v === "Z") return colors.pinX;
  return colors.pin;
}

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private graph: SceneGraph;
  private spatialIndex: SceneSpatialIndex;
  private raf = 0;
  private dirty = true;
  private theme: ThemeName = "dark";
  private colors: ThemeColors = { ...DARK };
  private flowPhase = 0;
  private lastTs = 0;
  private readonly framePerformance = new FramePerformanceWindow();

  constructor(canvas: HTMLCanvasElement, camera: Camera, scene: Scene) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d context unavailable");
    this.canvas = canvas;
    this.ctx = ctx;
    this.graph = createSceneGraph(camera, scene, window.devicePixelRatio || 1);
    this.spatialIndex = new SceneSpatialIndex(scene);
    this.resize();
  }

  setScene(scene: Scene): void {
    this.graph.scene = scene;
    this.spatialIndex = new SceneSpatialIndex(scene);
    this.dirty = true;
  }

  getScene(): Scene {
    return this.graph.scene;
  }

  setCamera(camera: Camera): void {
    this.graph.camera = camera;
    this.dirty = true;
  }

  getCamera(): Camera {
    return this.graph.camera;
  }

  getFramePerformance(): FramePerformanceSnapshot {
    return this.framePerformance.snapshot();
  }

  setTheme(theme: "light" | "dark" | string): void {
    this.theme = theme === "light" ? "light" : "dark";
    this.colors = this.theme === "light" ? { ...LIGHT } : { ...DARK };
    this.dirty = true;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.graph.dpr = dpr;
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = true;
  }

  start(): void {
    const loop = (ts: number) => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(48, ts - this.lastTs);
      this.lastTs = ts;
      if (this.graph.scene.animateFlow) {
        this.flowPhase = (this.flowPhase + dt * 0.06) % 24;
        this.dirty = true;
      }
      if (this.dirty) {
        this.draw();
        this.dirty = false;
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }

  clientToScreen(clientX: number, clientY: number): Point {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  private draw(): void {
    const frameStarted = performance.now();
    const { ctx, canvas, graph, colors } = this;
    const { camera, scene, dpr } = graph;
    const detail = renderDetailForZoom(camera.zoom);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    // Re-assert DPR transform every frame (some browsers reset it)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, w, h);
    this.drawGrid(w, h, camera, scene.gridSize || 20);
    const visible = this.spatialIndex.query(viewportWorldBounds(camera, w, h));

    ctx.save();
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    // groups under components
    for (const g of visible.groups) {
      ctx.save();
      ctx.fillStyle = colors.group;
      ctx.strokeStyle = g.selected ? colors.componentSel : colors.componentStroke;
      ctx.lineWidth = g.selected ? 1.75 : 1.1;
      ctx.setLineDash([5, 4]);
      roundRect(ctx, g.x, g.y, g.w, g.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      if (g.name && renderLabelsAt(detail, scene.showLabels !== false)) {
        ctx.fillStyle = colors.textMuted;
        ctx.font = "600 10px IBM Plex Sans, Inter, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(g.name, g.x + 6, g.y - 4);
      }
      ctx.restore();
    }

    for (const wire of visible.wires) {
      const col = wire.selected ? colors.wireSel : valueColor(colors, wire.value, colors.wire);
      const animate =
        !wire.layerDim &&
        ((!!scene.animateFlow && wire.value === "1") || (wire.flowT != null && wire.flowT >= 0));
      ctx.save();
      if (wire.layerDim) ctx.globalAlpha = 0.18;
      this.drawWire(
        wire.points,
        col,
        wire.selected ? 2.75 : (wire.bitWidth ?? 1) > 1 ? 3.25 : wire.value === "1" ? 2.35 : 2,
        animate,
        wire.flowT,
      );
      if (
        (wire.label || (wire.bitWidth ?? 1) > 1) &&
        renderLabelsAt(detail, scene.showLabels !== false) &&
        !wire.layerDim
      ) {
        this.drawWireLabel(wire.points, wire.label ?? "", wire.bitWidth, wire.value);
      }
      ctx.restore();
    }

    for (const junction of scene.junctions ?? []) {
      ctx.save();
      if (junction.layerDim) ctx.globalAlpha = 0.2;
      ctx.fillStyle = junction.selected ? colors.componentSel : colors.pin1;
      ctx.strokeStyle = colors.bg;
      ctx.lineWidth = 1.25 / camera.zoom;
      ctx.beginPath();
      ctx.arc(junction.x, junction.y, 4.25 / camera.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (scene.preview?.kind === "wire") {
      ctx.save();
      if (scene.preview.valid === false) ctx.setLineDash([5 / camera.zoom, 4 / camera.zoom]);
      this.drawWire(
        scene.preview.points,
        scene.preview.valid === true
          ? colors.previewValid
          : scene.preview.valid === false
            ? colors.previewInvalid
            : colors.preview,
        2 / camera.zoom,
        false,
      );
      ctx.restore();
    }

    for (const c of visible.components) {
      try {
        this.drawComponent(c, scene, detail);
      } catch (err) {
        console.error("drawComponent failed", c?.typeId, c?.id, err);
      }
    }

    if (scene.preview?.kind === "component") {
      ctx.globalAlpha = 0.55;
      this.drawComponent(
        {
          id: "preview",
          typeId: scene.preview.typeId,
          x: scene.preview.x,
          y: scene.preview.y,
          width: scene.preview.width,
          height: scene.preview.height,
          label: scene.preview.label ?? scene.preview.typeId.replace(/^C-/, ""),
          pins: scene.preview.pins ?? [],
        },
        scene,
        detail,
      );
      ctx.globalAlpha = 1;
    }

    if (scene.selectionBounds) {
      const b = scene.selectionBounds;
      ctx.save();
      ctx.strokeStyle = colors.selection;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
      roundRect(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 8);
      ctx.stroke();
      ctx.restore();
    }

    for (const handle of scene.wireHandles ?? []) {
      ctx.save();
      ctx.fillStyle = colors.bg;
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / camera.zoom;
      ctx.beginPath();
      ctx.arc(handle.x, handle.y, 5 / camera.zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (scene.marquee) {
      const m = scene.marquee;
      ctx.save();
      ctx.fillStyle = colors.marquee;
      ctx.strokeStyle = colors.componentStroke;
      ctx.lineWidth = 1;
      ctx.fillRect(m.x, m.y, m.w, m.h);
      ctx.strokeRect(m.x, m.y, m.w, m.h);
      ctx.restore();
    }

    for (const g of scene.guides ?? []) {
      ctx.save();
      ctx.strokeStyle = colors.guide;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      if (g.kind === "x" && g.value != null) {
        ctx.moveTo(g.value, camera.y - 1e4);
        ctx.lineTo(g.value, camera.y + 1e4);
      } else if (g.kind === "y" && g.value != null) {
        ctx.moveTo(camera.x - 1e4, g.value);
        ctx.lineTo(camera.x + 1e4, g.value);
      } else if (g.x1 != null && g.y1 != null && g.x2 != null && g.y2 != null) {
        ctx.moveTo(g.x1, g.y1);
        ctx.lineTo(g.x2, g.y2);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (scene.magnet) {
      ctx.save();
      ctx.strokeStyle = colors.pin1;
      ctx.lineWidth = 1.5 / camera.zoom;
      ctx.beginPath();
      ctx.arc(scene.magnet.x, scene.magnet.y, 7 / camera.zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    const frame = this.framePerformance.record(performance.now() - frameStarted);
    this.canvas.dataset.renderFrameSamples = String(frame.samples);
    this.canvas.dataset.renderFrameMedianMs = frame.medianMs.toFixed(3);
    this.canvas.dataset.renderFrameP95Ms = frame.p95Ms.toFixed(3);
    this.canvas.dataset.renderFrameMaxMs = frame.maxMs.toFixed(3);
    this.canvas.dataset.renderFrameJankRate = frame.jankRate.toFixed(4);
    this.canvas.dataset.renderVisibleObjects = String(
      visible.components.length + visible.wires.length,
    );
  }

  private drawGrid(w: number, h: number, camera: Camera, grid: number): void {
    if (!grid || grid <= 0) return;
    const { ctx, colors } = this;
    ctx.save();
    const left = camera.x;
    const top = camera.y;
    const right = camera.x + w / camera.zoom;
    const bottom = camera.y + h / camera.zoom;
    const startX = Math.floor(left / grid) * grid;
    const startY = Math.floor(top / grid) * grid;
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);
    for (let x = startX; x <= right; x += grid) {
      const major = Math.round(x / grid) % 5 === 0;
      ctx.strokeStyle = major ? colors.gridMajor : colors.grid;
      ctx.lineWidth = (major ? 1.15 : 1) / camera.zoom;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    for (let y = startY; y <= bottom; y += grid) {
      const major = Math.round(y / grid) % 5 === 0;
      ctx.strokeStyle = major ? colors.gridMajor : colors.grid;
      ctx.lineWidth = (major ? 1.15 : 1) / camera.zoom;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawWire(
    points: Point[] | number[],
    color: string,
    width: number,
    animate: boolean,
    flowT?: number,
  ): void {
    const pts: Point[] =
      Array.isArray(points) && points.length > 0 && typeof (points as number[])[0] === "number"
        ? (() => {
            const flat = points as number[];
            const out: Point[] = [];
            for (let i = 0; i + 1 < flat.length; i += 2) out.push({ x: flat[i]!, y: flat[i + 1]! });
            return out;
          })()
        : (points as Point[]);
    if (pts.length < 2) return;
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (animate) {
      ctx.setLineDash([6, 6]);
      const phase = flowT != null && flowT >= 0 ? -(flowT * 24) : -this.flowPhase;
      ctx.lineDashOffset = phase;
    }
    // orthogonal rounded elbows
    ctx.beginPath();
    ctx.moveTo(pts[0]!.x, pts[0]!.y);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1]!;
      const cur = pts[i]!;
      const next = pts[i + 1];
      if (!next) {
        ctx.lineTo(cur.x, cur.y);
        break;
      }
      const dx1 = cur.x - prev.x;
      const dy1 = cur.y - prev.y;
      const dx2 = next.x - cur.x;
      const dy2 = next.y - cur.y;
      const len1 = Math.hypot(dx1, dy1);
      const len2 = Math.hypot(dx2, dy2);
      const r = Math.min(6, len1 / 2, len2 / 2);
      if (r > 0.5 && len1 > 0 && len2 > 0) {
        const ux1 = dx1 / len1;
        const uy1 = dy1 / len1;
        const ux2 = dx2 / len2;
        const uy2 = dy2 / len2;
        ctx.lineTo(cur.x - ux1 * r, cur.y - uy1 * r);
        ctx.quadraticCurveTo(cur.x, cur.y, cur.x + ux2 * r, cur.y + uy2 * r);
      } else {
        ctx.lineTo(cur.x, cur.y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawComponent(
    c: RenderComponent,
    scene: Scene,
    detail = renderDetailForZoom(this.graph.camera.zoom),
  ): void {
    const { ctx, colors } = this;
    ctx.save();
    if (c.ghost) ctx.globalAlpha = 0.45;
    else if (c.layerDim) ctx.globalAlpha = 0.22;

    // Foundry contract frame — open commission region, not a solid chip
    if (c.typeId === "C-CONTRACT") {
      const stroke = c.selected ? colors.componentSel : colors.componentStroke;
      ctx.strokeStyle = stroke;
      ctx.fillStyle = "rgba(56, 189, 248, 0.06)";
      ctx.lineWidth = c.selected ? 2 : 1.25;
      ctx.setLineDash([8, 5]);
      roundRect(ctx, c.x, c.y, c.width, c.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = colors.text;
      ctx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
      ctx.textBaseline = "top";
      const title = (c.label || "Contract").slice(0, 48);
      ctx.fillText(title, c.x + 12, c.y + 10);
      ctx.font = "10px ui-sans-serif, system-ui, sans-serif";
      ctx.globalAlpha = (c.ghost || c.layerDim ? ctx.globalAlpha : 1) * 0.75;
      ctx.fillText("Commission frame · build inside", c.x + 12, c.y + 26);
      ctx.restore();
      return;
    }

    const stroke = c.selected
      ? colors.componentSel
      : c.hovered
        ? colors.componentHover
        : colors.componentStroke;

    // rotate around center if needed
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    if (c.rotation) {
      ctx.translate(cx, cy);
      ctx.rotate(((c.rotation % 360) * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    const type = c.typeId;
    if (detail === "overview") this.drawOverview(c, stroke);
    else if (type === "C-INPUT") this.drawInput(c, stroke);
    else if (type === "C-OUTPUT") this.drawOutput(c, stroke);
    else if (type === "C-LED") this.drawLed(c, stroke);
    else if (type === "C-VIA") this.drawVia(c, stroke);
    else if (type === "C-PROBE") this.drawProbe(c, stroke);
    else if (type === "C-BITBAR") this.drawBitBar(c, stroke);
    else if (type === "C-SCOPE") this.drawScope(c, stroke);
    else if (type === "C-ASSERT") this.drawAssert(c, stroke);
    else if (type === "C-LABEL") this.drawLabelPlate(c, stroke);
    else if (type === "C-CLOCK") this.drawClock(c, stroke);
    else if (type === "C-NOT") this.drawNot(c, stroke);
    else if (type === "C-AND") this.drawAnd(c, stroke);
    else if (type === "C-OR") this.drawOr(c, stroke);
    else if (type === "C-XOR") this.drawXor(c, stroke);
    else if (type === "C-XNOR") this.drawXnor(c, stroke);
    else if (type === "C-NAND") this.drawNand(c, stroke);
    else if (type === "C-NOR") this.drawNor(c, stroke);
    else if (type === "C-REGISTER") this.drawRegister(c, stroke);
    else if (type === "C-DFF") this.drawFlipFlop(c, stroke, "D", 0.7);
    else if (type === "C-TFF") this.drawFlipFlop(c, stroke, "T", 0.7);
    else if (type === "C-JKFF") this.drawFlipFlop(c, stroke, "JK", 0.75);
    else if (type === "C-LATCH") this.drawLatch(c, stroke);
    else if (type === "C-HEXDIG") this.drawHex(c, stroke);
    else if (type === "C-SEVEN_SEG") this.drawSevenSeg(c, stroke);
    else if (type === "C-CODE") this.drawCodeBlock(c, stroke);
    else this.drawGeneric(c, stroke);

    // pins
    const pins = c.pins ?? [];
    for (const p of pins) {
      this.drawPin(
        p,
        !!scene.highlightPorts,
        renderPinNamesAt(detail, scene.showPinNames !== false),
        detail === "detail" && !!scene.showValues,
      );
    }

    // fail highlight ring
    if (scene.failHighlightIds?.includes(c.id)) {
      ctx.save();
      ctx.strokeStyle = "rgba(248,113,113,0.85)";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      roundRect(ctx, c.x - 4, c.y - 4, c.width + 8, c.height + 8, 8);
      ctx.stroke();
      ctx.restore();
    }

    // locked badge
    if (c.locked) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "900 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("🔒", c.x + c.width - 2, c.y + 2);
    }

    ctx.restore();
  }

  private drawOverview(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, Math.min(8, c.height / 4));
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.textMuted;
    ctx.beginPath();
    ctx.arc(
      c.x + c.width / 2,
      c.y + c.height / 2,
      Math.max(2.5, Math.min(c.width, c.height) * 0.11),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  private drawPin(p: RenderPin, highlight: boolean, showName: boolean, showValues = false): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    const r = portRadiusWorldPx(zoom, p.magnet ? 4.5 : highlight ? 3.6 : 3.1);
    ctx.beginPath();
    ctx.fillStyle = pinColor(colors, p.value);
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    if (p.magnet || highlight) {
      ctx.strokeStyle = colors.componentHover;
      ctx.lineWidth = 1 / zoom;
      ctx.stroke();
    }
    if (showValues && p.value != null && p.value !== "") {
      const v = String(p.value);
      ctx.font = `750 ${labelFontWorldPx(zoom, 9)}px IBM Plex Mono, ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      // chip behind value
      const tx = p.dir === "out" ? p.x + 11 : p.x - 11;
      const ty = p.y + (showName && p.name ? 10 : 0);
      ctx.fillStyle = "rgba(8,12,20,0.82)";
      const tw = Math.max(10, v.length * 6);
      roundRect(ctx, tx - tw / 2, ty - 6, tw, 12, 3);
      ctx.fill();
      ctx.fillStyle = pinColor(colors, p.value);
      ctx.fillText(v, tx, ty + 0.5);
    } else if (showName && p.name) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = `600 ${labelFontWorldPx(zoom, 9)}px IBM Plex Mono, ui-monospace, monospace`;
      ctx.textBaseline = "middle";
      if (p.dir === "out") {
        ctx.textAlign = "left";
        ctx.fillText(p.name, p.x + 6, p.y - 8);
      } else {
        ctx.textAlign = "right";
        ctx.fillText(p.name, p.x - 6, p.y - 8);
      }
    }
  }

  private bodyStyle(stroke: string) {
    const { ctx, colors } = this;
    ctx.fillStyle = colors.bodyFill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  /** Negation bubble drawn on a complementary gate's output pin (NAND/NOR/XNOR). */
  private outputBubble(cx: number, cy: number, stroke: string) {
    const { ctx, colors } = this;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = colors.bg || "#0b1220";
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  private labelOn(c: RenderComponent, x: number, y: number, color?: string) {
    const { ctx, colors } = this;
    const label = c.label || c.typeId.replace(/^C-/, "");
    ctx.fillStyle = color ?? colors.text;
    ctx.font = `650 ${labelFontWorldPx(this.graph.camera.zoom)}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  }

  private drawInput(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    const on = c.value === "1";
    // rounded-left pad — flat right edge seats the Y output pin
    roundedLeftRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = on ? "rgba(61, 214, 140, 0.18)" : colors.bodyFill;
    ctx.strokeStyle = on ? colors.wire1 : stroke;
    ctx.lineWidth = c.selected ? 2.4 : 1.8;
    ctx.fill();
    ctx.stroke();
    // value chip
    const cx = c.x + c.width * 0.42;
    const cy = c.y + c.height / 2;
    ctx.beginPath();
    ctx.fillStyle = on ? colors.wire1 : colors.pin0;
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = on ? "#042f1a" : colors.text;
    ctx.font = "750 10px IBM Plex Mono, ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(on ? "1" : c.value === "X" ? "X" : "0", cx, cy + 0.5);
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.fillText(c.label, c.x + c.width / 2, c.y - 8);
    }
  }

  private drawOutput(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    const on = c.value === "1";
    // pointed-right probe — flat left edge seats the A input pin
    pointedRightRect(ctx, c.x, c.y, c.width, c.height);
    ctx.fillStyle = on ? "rgba(61, 214, 140, 0.16)" : colors.bodyFill;
    ctx.strokeStyle = on ? colors.wire1 : stroke;
    ctx.lineWidth = c.selected ? 2.4 : 1.8;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? colors.wire1 : colors.text;
    ctx.font = "750 11px IBM Plex Mono, ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      c.value === "1" ? "1" : c.value === "0" ? "0" : c.value === "X" ? "X" : "·",
      c.x + c.width * 0.44,
      c.y + c.height / 2,
    );
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.fillText(c.label, c.x + c.width / 2, c.y - 8);
    }
  }

  private drawLed(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    const on = c.value === "1";
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    // Deck arm-length: larger body + longer halo so first glow stays readable at 130–150% UI scale.
    const r = Math.min(c.width, c.height) * 0.44;
    if (on) {
      const g = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r * 2.35);
      g.addColorStop(0, "rgba(204, 251, 241, 0.98)");
      g.addColorStop(0.4, colors.ledOn);
      g.addColorStop(0.75, "rgba(45, 212, 191, 0.35)");
      g.addColorStop(1, "rgba(15, 118, 110, 0.08)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.fillStyle = on ? colors.ledOn : colors.ledOff;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.9;
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(c.label, cx, c.y - 2);
    }
  }

  private drawWireLabel(
    points: Point[],
    label: string,
    bitWidth?: number,
    value?: LogicValue,
  ): void {
    const { ctx, colors } = this;
    if (points.length < 2) return;
    const mid = points[Math.floor(points.length / 2)]!;
    const bits =
      typeof value === "string" && value.length > 1 ? value.replace(/(.{4})(?=.)/g, "$1 ") : "";
    const text =
      bitWidth && bitWidth > 1
        ? [label ? `${label}[${bitWidth}]` : `${bitWidth}b`, bits].filter(Boolean).join(" · ")
        : label;
    ctx.save();
    ctx.font = "650 10px IBM Plex Mono, ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(8,12,20,0.75)";
    const tw = Math.max(16, text.length * 5.5);
    roundRect(ctx, mid.x - tw / 2, mid.y - 14, tw, 12, 3);
    ctx.fill();
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(text, mid.x, mid.y - 4);
    ctx.restore();
  }

  private drawVia(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    const r = Math.min(c.width, c.height) * 0.38;
    ctx.beginPath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = colors.bodyFill;
    ctx.strokeStyle = colors.wire1;
    ctx.lineWidth = 1.4;
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = colors.textMuted;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 3);
    ctx.lineTo(cx, cy + r + 3);
    ctx.stroke();
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 8px IBM Plex Sans, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(c.label, cx, c.y - 2);
    }
  }

  private drawProbe(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    const cx = c.x + c.width * 0.58;
    const cy = c.y + c.height / 2;
    ctx.beginPath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.moveTo(c.x, cy);
    ctx.lineTo(cx - 10, cy);
    ctx.stroke();
    const v = c.value ?? "X";
    const on = v === "1";
    ctx.beginPath();
    ctx.fillStyle = on ? "rgba(61,214,140,0.2)" : colors.bodyFill;
    ctx.strokeStyle = on ? colors.wire1 : stroke;
    ctx.lineWidth = 1.7;
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? colors.wire1 : v === "0" ? colors.textMuted : colors.text;
    ctx.font = "750 11px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(v), cx, cy + 0.5);
    if (c.label) {
      ctx.fillStyle = colors.textMuted;
      ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
      ctx.fillText(c.label, cx, c.y - 2);
    }
  }

  private drawBitBar(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const bits = (c.bits ?? "0000").padEnd(4, "0").slice(0, 4);
    const n = bits.length;
    const pad = 10;
    const gap = (c.width - pad * 2) / n;
    for (let i = 0; i < n; i++) {
      const b = bits[i]!;
      const bx = c.x + pad + gap * i + gap / 2;
      const by = c.y + c.height / 2;
      ctx.beginPath();
      ctx.fillStyle = b === "1" ? colors.ledOn : b === "0" ? colors.ledOff : "rgba(250,204,21,0.5)";
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private drawScope(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const samples = c.scope ?? [];
    const x0 = c.x + 6;
    const y0 = c.y + 6;
    const w = c.width - 12;
    const h = c.height - 12;
    ctx.strokeStyle = "rgba(100,116,139,0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, y0, w, h);
    if (samples.length >= 2) {
      ctx.beginPath();
      ctx.strokeStyle = colors.wire1;
      ctx.lineWidth = 1.5;
      samples.forEach((s, i) => {
        const x = x0 + (i / Math.max(1, samples.length - 1)) * w;
        const y = y0 + h - (s > 0.5 ? h * 0.78 : h * 0.22);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    } else {
      const on = c.value === "1";
      ctx.beginPath();
      ctx.strokeStyle = on ? colors.wire1 : colors.textMuted;
      ctx.lineWidth = 1.6;
      const y = y0 + (on ? h * 0.22 : h * 0.78);
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w, y);
      ctx.stroke();
    }
  }

  private drawAssert(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    const ok = c.assertOk === true || c.value === "1";
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = ok ? "rgba(52,211,153,0.18)" : "rgba(248,113,113,0.16)";
    ctx.strokeStyle = ok ? colors.wire1 : "rgba(248,113,113,0.9)";
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ok ? colors.wire1 : "#fca5a5";
    ctx.font = "750 11px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // MIT verification lamp: expect-high (A==1) — FAIL shows mismatch, not a broken part.
    ctx.fillText(ok ? "OK=1" : "≠1", c.x + c.width / 2, c.y + c.height / 2);
    const tag = c.label || "expect 1";
    ctx.fillStyle = colors.textMuted;
    ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
    ctx.fillText(tag, c.x + c.width / 2, c.y - 6);
  }

  private drawLabelPlate(c: RenderComponent, stroke: string): void {
    const { ctx, colors } = this;
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = "rgba(15,23,42,0.92)";
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
    const name = c.label || "net";
    ctx.fillStyle = colors.textMuted;
    ctx.font = "650 9px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, c.x + c.width / 2, c.y + 10);
    const v = c.value ?? "·";
    ctx.fillStyle = v === "1" ? colors.wire1 : v === "0" ? colors.text : "#fbbf24";
    ctx.font = "750 13px IBM Plex Mono, monospace";
    ctx.fillText(String(v), c.x + c.width / 2, c.y + c.height - 11);
  }

  private drawClock(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fill();
    ctx.stroke();
    // pulse glyph
    const x0 = c.x + 7;
    const x1 = c.x + c.width - 7;
    const mid = c.y + c.height / 2;
    const hi = mid - 7;
    const lo = mid + 7;
    ctx.beginPath();
    ctx.strokeStyle = c.value === "1" ? colors.wire1 : colors.bodyStroke;
    ctx.lineWidth = 1.7;
    ctx.moveTo(x0, lo);
    ctx.lineTo(x0 + 5, lo);
    ctx.lineTo(x0 + 5, hi);
    ctx.lineTo(x0 + 14, hi);
    ctx.lineTo(x0 + 14, lo);
    ctx.lineTo(x1, lo);
    ctx.stroke();
    if (c.label)
      this.labelOn({ ...c, label: c.label }, c.x + c.width / 2, c.y - 8, colors.textMuted);
  }

  private drawNot(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    // triangle + bubble
    const tip = x + w - 8;
    const bubR = 3.6;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(tip - bubR * 2, y + h / 2);
    ctx.lineTo(x + 2, y + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tip - bubR, y + h / 2, bubR, 0, Math.PI * 2);
    ctx.fillStyle = colors.bodyFill;
    ctx.fill();
    ctx.stroke();
    if (c.label && c.label.toUpperCase() !== "NOT") {
      this.labelOn(c, x + w / 2 - 2, y - 8, colors.textMuted);
    }
  }

  private andBody(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + w * 0.45, y + 2);
    ctx.bezierCurveTo(x + w - 2, y + 2, x + w - 2, y + h - 2, x + w * 0.45, y + h - 2);
    ctx.lineTo(x + 2, y + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawAnd(c: RenderComponent, stroke: string) {
    this.andBody(c, stroke);
    this.labelOn({ ...c, label: c.label || "AND" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private drawNand(c: RenderComponent, stroke: string) {
    this.andBody(c, stroke);
    this.outputBubble(c.x + c.width - 3, c.y + c.height / 2, stroke);
    this.labelOn({ ...c, label: c.label || "NAND" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private orBody(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 2);
    ctx.quadraticCurveTo(x + w * 0.55, y + 2, x + w - 2, y + h / 2);
    ctx.quadraticCurveTo(x + w * 0.55, y + h - 2, x + 4, y + h - 2);
    ctx.quadraticCurveTo(x + w * 0.28, y + h / 2, x + 4, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawOr(c: RenderComponent, stroke: string) {
    this.orBody(c, stroke);
    this.labelOn({ ...c, label: c.label || "OR" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private drawNor(c: RenderComponent, stroke: string) {
    this.orBody(c, stroke);
    this.outputBubble(c.x + c.width - 3, c.y + c.height / 2, stroke);
    this.labelOn({ ...c, label: c.label || "NOR" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private drawXor(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    // extra arc
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 3);
    ctx.quadraticCurveTo(x + w * 0.22, y + h / 2, x + 1, y + h - 3);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 2);
    ctx.quadraticCurveTo(x + w * 0.58, y + 2, x + w - 2, y + h / 2);
    ctx.quadraticCurveTo(x + w * 0.58, y + h - 2, x + 8, y + h - 2);
    ctx.quadraticCurveTo(x + w * 0.32, y + h / 2, x + 8, y + 2);
    ctx.closePath();
    ctx.fillStyle = colors.bodyFill;
    ctx.fill();
    ctx.stroke();
    this.labelOn({ ...c, label: c.label || "XOR" }, x + w * 0.48, y + h / 2);
  }

  private drawXnor(c: RenderComponent, stroke: string) {
    this.drawXor(c, stroke);
    // output bubble (negation)
    this.outputBubble(c.x + c.width - 3, c.y + c.height / 2, stroke);
    this.labelOn({ ...c, label: c.label || "XNOR" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private drawRegister(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    // clock edge mark
    ctx.beginPath();
    ctx.moveTo(c.x, c.y + c.height * 0.62);
    ctx.lineTo(c.x + 7, c.y + c.height * 0.72);
    ctx.lineTo(c.x, c.y + c.height * 0.82);
    ctx.strokeStyle = colors.bodyStroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    this.labelOn({ ...c, label: c.label || "REG" }, c.x + c.width / 2, c.y + c.height / 2 - 2);
    if (c.value === "0" || c.value === "1") {
      ctx.fillStyle = c.value === "1" ? colors.wire1 : colors.textMuted;
      ctx.font = "700 10px IBM Plex Mono, monospace";
      ctx.fillText(String(c.value), c.x + c.width / 2, c.y + c.height / 2 + 10);
    }
  }

  private drawFlipFlop(
    c: RenderComponent,
    stroke: string,
    kind: "D" | "T" | "JK",
    clkFrac: number,
  ) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    // edge-trigger wedge on the CLK input (level-sensitive parts draw none)
    const wedgeY = c.y + c.height * clkFrac;
    const half = c.height * 0.1;
    ctx.beginPath();
    ctx.moveTo(c.x, wedgeY - half);
    ctx.lineTo(c.x + 7, wedgeY);
    ctx.lineTo(c.x, wedgeY + half);
    ctx.strokeStyle = colors.bodyStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    this.labelOn({ ...c, label: c.label || kind }, c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawLatch(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.setLineDash([5, 3]); // dashed body: level-sensitive, transparent when EN=1
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    this.labelOn({ ...c, label: c.label || "D" }, c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawHex(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.wire1;
    ctx.font = "750 14px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.hexDigit ?? "0", c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawSevenSeg(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.fill();
    ctx.stroke();
    const segs = (c.segments ?? "0000000").padEnd(7, "0").slice(0, 7);
    const on = (i: number) => segs[i] === "1";
    const x = c.x + 8;
    const y = c.y + 6;
    const w = c.width - 16;
    const h = c.height - 12;
    const t = 3;
    const drawSeg = (x1: number, y1: number, x2: number, y2: number, active: boolean) => {
      ctx.strokeStyle = active ? colors.ledOn : "rgba(100,110,130,0.25)";
      ctx.lineWidth = t;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    // a b c d e f g
    drawSeg(x + 3, y, x + w - 3, y, on(0));
    drawSeg(x + w, y + 3, x + w, y + h / 2 - 2, on(1));
    drawSeg(x + w, y + h / 2 + 2, x + w, y + h - 3, on(2));
    drawSeg(x + 3, y + h, x + w - 3, y + h, on(3));
    drawSeg(x, y + h / 2 + 2, x, y + h - 3, on(4));
    drawSeg(x, y + 3, x, y + h / 2 - 2, on(5));
    drawSeg(x + 3, y + h / 2, x + w - 3, y + h / 2, on(6));
  }

  private drawCodeBlock(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 10);
    // soft code wash
    const g = ctx.createLinearGradient(c.x, c.y, c.x + c.width, c.y + c.height);
    g.addColorStop(0, "rgba(108, 140, 255, 0.14)");
    g.addColorStop(1, colors.bodyFill);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = c.selected ? 2.3 : 1.7;
    ctx.stroke();
    // title
    ctx.fillStyle = colors.text;
    ctx.font = "700 11px IBM Plex Sans, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const title = (c.label || "code").slice(0, 18);
    ctx.fillText(title, c.x + c.width / 2, c.y + 14);
    // faux code lines
    ctx.strokeStyle = colors.textMuted;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const y = c.y + 28 + i * 8;
      ctx.beginPath();
      ctx.moveTo(c.x + 14, y);
      ctx.lineTo(c.x + c.width - 14 - (i === 2 ? 24 : 0), y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // braces
    ctx.fillStyle = colors.componentHover;
    ctx.font = "700 12px IBM Plex Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText("{ }", c.x + 10, c.y + c.height - 12);
    // pin names inside body (CODE blocks grow with ports)
    if (c.pins && c.pins.length) {
      ctx.font = "600 9px IBM Plex Mono, monospace";
      ctx.fillStyle = colors.textMuted;
      for (const p of c.pins) {
        const isIn = p.dir === "in";
        ctx.textAlign = isIn ? "left" : "right";
        ctx.fillText(
          (p.name || p.id || "?").slice(0, 6),
          isIn ? c.x + 8 : c.x + c.width - 8,
          p.y + 3,
        );
      }
    }
  }

  private drawGeneric(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke);
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = colors.component;
    ctx.fill();
    ctx.stroke();
    this.labelOn(c, c.x + c.width / 2, c.y + c.height / 2);
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Rect with rounded left corners only — INPUT pad (flat right edge for the Y pin). */
function roundedLeftRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + rr, y);
  ctx.arcTo(x, y, x, y + h, rr);
  ctx.arcTo(x, y + h, x + w, y + h, rr);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

/** Arrow-head body — OUTPUT probe (flat left edge for the A pin, point facing the flow). */
function pointedRightRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + w - 9, y + 2);
  ctx.lineTo(x + w - 2, y + h / 2);
  ctx.lineTo(x + w - 9, y + h - 2);
  ctx.lineTo(x + 2, y + h - 2);
  ctx.closePath();
}
