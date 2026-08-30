import type { Point } from "@signal-foundry/core";
import type { Camera, LogicValue, RenderComponent, RenderPin, Scene } from "./types";
import { createSceneGraph, type SceneGraph } from "./sceneGraph";
import { SceneSpatialIndex, viewportWorldBounds } from "./spatialIndex";
import { FramePerformanceWindow, type FramePerformanceSnapshot } from "./framePerformance";
import { canvasGridPlan, type CanvasGridLevel } from "./canvasGrid";
import {
  labelFontWorldPx,
  portRadiusWorldPx,
  renderDetailForZoom,
  renderLabelsAt,
  renderPinNamesAt,
  type RenderDetail,
} from "./lod";
import {
  canvasThemeColors,
  componentFillColor,
  hasIntegratedInversionPort,
  portColor,
  signalColor,
  type CanvasThemeColors,
  type CanvasThemeName,
} from "./canvasTheme";

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private graph: SceneGraph;
  private spatialIndex: SceneSpatialIndex;
  private raf = 0;
  private dirty = true;
  private theme: CanvasThemeName = "dark";
  private colors: CanvasThemeColors = canvasThemeColors("dark");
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
    this.colors = canvasThemeColors(this.theme);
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
      ctx.strokeStyle = g.selected ? colors.componentSel : colors.groupStroke;
      ctx.lineWidth = (g.selected ? 1.5 : 0.75) / camera.zoom;
      ctx.setLineDash(
        g.selected ? [5 / camera.zoom, 4 / camera.zoom] : [4 / camera.zoom, 6 / camera.zoom],
      );
      roundRect(ctx, g.x, g.y, g.w, g.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      if (g.name && renderLabelsAt(detail, scene.showLabels !== false)) {
        ctx.fillStyle = colors.textMuted;
        if (!g.selected) ctx.globalAlpha *= 0.72;
        ctx.font = "600 10px IBM Plex Sans, Inter, system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.fillText(g.name, g.x + 6, g.y - 4);
      }
      ctx.restore();
    }

    for (const wire of visible.wires) {
      const col = wire.selected ? colors.wireSel : signalColor(colors, wire.value, colors.wire);
      const zoom = camera.zoom;
      const wireWidth =
        (wire.selected ? 2.25 : (wire.bitWidth ?? 1) > 1 ? 2.5 : wire.value === "1" ? 1.8 : 1.5) /
        zoom;
      const animate =
        !wire.layerDim &&
        ((!!scene.animateFlow && wire.value === "1") || (wire.flowT != null && wire.flowT >= 0));
      ctx.save();
      if (wire.layerDim) ctx.globalAlpha = 0.18;
      if (wire.selected) {
        this.drawWire(wire.points, colors.wireSelectionHalo, 5 / zoom, false);
      }
      this.drawWire(wire.points, col, wireWidth, animate, wire.flowT);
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
      ctx.fillStyle = colors.bodyFill;
      ctx.strokeStyle = junction.selected ? colors.componentSel : colors.wire;
      ctx.lineWidth = (junction.selected ? 1.6 : 1.15) / camera.zoom;
      ctx.beginPath();
      ctx.arc(junction.x, junction.y, (junction.selected ? 4 : 3.25) / camera.zoom, 0, Math.PI * 2);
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
      const zoom = camera.zoom;
      const inset = 3 / zoom;
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / zoom;
      roundRect(ctx, b.x - inset, b.y - inset, b.w + inset * 2, b.h + inset * 2, 5 / zoom);
      ctx.stroke();
      const handleSize = 6 / zoom;
      const handleRadius = 1.5 / zoom;
      const corners = [
        { x: b.x - inset, y: b.y - inset },
        { x: b.x + b.w + inset, y: b.y - inset },
        { x: b.x + b.w + inset, y: b.y + b.h + inset },
        { x: b.x - inset, y: b.y + b.h + inset },
      ];
      ctx.fillStyle = colors.bg;
      for (const corner of corners) {
        roundRect(
          ctx,
          corner.x - handleSize / 2,
          corner.y - handleSize / 2,
          handleSize,
          handleSize,
          handleRadius,
        );
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const handle of scene.wireHandles ?? []) {
      ctx.save();
      const size = 7 / camera.zoom;
      ctx.fillStyle = colors.bg;
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / camera.zoom;
      roundRect(ctx, handle.x - size / 2, handle.y - size / 2, size, size, 2 / camera.zoom);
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
    const plan = canvasGridPlan(grid, camera.zoom);
    if (!plan) return;
    if (plan.minor) this.drawGridLevel(w, h, camera, plan.minor, this.colors.grid, 0.8);
    this.drawGridLevel(w, h, camera, plan.major, this.colors.gridMajor, 1.15);
  }

  private drawGridLevel(
    w: number,
    h: number,
    camera: Camera,
    level: CanvasGridLevel,
    color: string,
    dotSize: number,
  ): void {
    const { ctx } = this;
    const firstWorldX = Math.floor(camera.x / level.worldStep) * level.worldStep;
    const firstWorldY = Math.floor(camera.y / level.worldStep) * level.worldStep;
    const firstScreenX = (firstWorldX - camera.x) * camera.zoom;
    const firstScreenY = (firstWorldY - camera.y) * camera.zoom;

    ctx.save();
    ctx.globalAlpha = level.opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let y = firstScreenY; y <= h; y += level.screenStep) {
      for (let x = firstScreenX; x <= w; x += level.screenStep) {
        ctx.moveTo(x + dotSize / 2, y);
        ctx.arc(x, y, dotSize / 2, 0, Math.PI * 2);
      }
    }
    ctx.fill();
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
      const zoom = this.graph.camera.zoom;
      ctx.setLineDash([6 / zoom, 6 / zoom]);
      const phase = flowT != null && flowT >= 0 ? -(flowT * 24) : -this.flowPhase;
      ctx.lineDashOffset = phase / zoom;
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
      const r = Math.min(6 / this.graph.camera.zoom, len1 / 2, len2 / 2);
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

    // Structural contract guide: reveal it only while explicitly selected.
    if (c.typeId === "C-CONTRACT") {
      if (!c.selected) {
        ctx.restore();
        return;
      }
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 1.5 / this.graph.camera.zoom;
      ctx.fillStyle = colors.group;
      ctx.setLineDash([6 / this.graph.camera.zoom, 4 / this.graph.camera.zoom]);
      roundRect(ctx, c.x, c.y, c.width, c.height, 12);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = colors.text;
      ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif";
      ctx.textBaseline = "top";
      const title = (c.label || "Contract").slice(0, 48);
      ctx.fillText(title, c.x + 12, c.y + 10);
      ctx.restore();
      return;
    }

    const stroke = colors.bodyStroke;

    // rotate around center if needed
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    if (c.rotation) {
      ctx.translate(cx, cy);
      ctx.rotate(((c.rotation % 360) * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    if ((c.selected || c.hovered) && !(c.selected && scene.selectionBounds)) {
      this.drawComponentInteraction(c);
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
      const suppressInversionPin = hasIntegratedInversionPort(c.typeId) && p.dir === "out";
      this.drawPin(
        p,
        !!scene.highlightPorts,
        renderPinNamesAt(detail, scene.showPinNames !== false),
        detail === "detail" && !!scene.showValues,
        suppressInversionPin,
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
    this.bodyStyle(stroke, c.typeId);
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

  private drawPin(
    p: RenderPin,
    highlight: boolean,
    showName: boolean,
    showValues = false,
    suppressBody = false,
  ): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    const r = portRadiusWorldPx(zoom, p.magnet ? 4.5 : highlight ? 3.6 : 3.1);
    const hasSignal = p.value != null && p.value !== "";
    if (!suppressBody || highlight || p.magnet) {
      ctx.beginPath();
      ctx.fillStyle = hasSignal ? portColor(colors, p.value) : colors.bodyFill;
      ctx.strokeStyle = hasSignal ? colors.bg : colors.pin;
      ctx.lineWidth = 1.15 / zoom;
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (p.magnet || highlight) {
      ctx.beginPath();
      ctx.strokeStyle = colors.componentHover;
      ctx.lineWidth = 1 / zoom;
      ctx.arc(p.x, p.y, r + 2 / zoom, 0, Math.PI * 2);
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
      ctx.fillStyle = colors.valueChip;
      const tw = Math.max(10, v.length * 6);
      roundRect(ctx, tx - tw / 2, ty - 6, tw, 12, 3);
      ctx.fill();
      ctx.fillStyle = portColor(colors, p.value);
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

  private bodyStyle(stroke: string, typeId?: string) {
    const { ctx, colors } = this;
    ctx.fillStyle = this.componentFill(typeId);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  private componentFill(typeId?: string): string {
    return componentFillColor(this.colors, typeId);
  }

  private drawComponentInteraction(c: RenderComponent): void {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    const selected = c.selected === true;
    const inset = (selected ? 3 : 2) / zoom;
    ctx.save();
    ctx.strokeStyle = selected ? colors.componentSel : colors.componentHover;
    ctx.globalAlpha *= selected ? 1 : 0.7;
    ctx.lineWidth = (selected ? 1.5 : 1) / zoom;
    roundRect(ctx, c.x - inset, c.y - inset, c.width + inset * 2, c.height + inset * 2, 6 / zoom);
    ctx.stroke();
    ctx.restore();
  }

  /** Negation bubble drawn on a complementary gate's output pin (NAND/NOR/XNOR). */
  private outputBubble(cx: number, cy: number, stroke: string) {
    const { ctx, colors } = this;
    const zoom = this.graph.camera.zoom;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.4 / zoom, 0, Math.PI * 2);
    ctx.fillStyle = colors.bg;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.stroke();
  }

  private drawIntegratedInversionPort(c: RenderComponent, stroke: string): void {
    this.outputBubble(c.x + c.width - 3 / this.graph.camera.zoom, c.y + c.height / 2, stroke);
  }

  private labelOn(c: RenderComponent, x: number, y: number, color?: string) {
    const { ctx, colors } = this;
    const label = c.label || c.typeId.replace(/^C-/, "");
    ctx.fillStyle = color ?? colors.text;
    ctx.font = `600 ${labelFontWorldPx(this.graph.camera.zoom)}px IBM Plex Sans, Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  }

  private drawInput(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    const on = c.value === "1";
    // A source is a friendly state card; direction comes from its output connector.
    roundRect(ctx, c.x, c.y, c.width, c.height, 7);
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.fill();
    ctx.stroke();
    // A compact explicit state control reads as a toggle, not an unexplained lamp.
    const cx = c.x + c.width * 0.42;
    const cy = c.y + c.height / 2;
    roundRect(ctx, cx - 8, cy - 9, 16, 18, 5);
    ctx.fillStyle = on ? "oklch(0.73 0.13 155 / 0.16)" : colors.valueChip;
    ctx.fill();
    ctx.strokeStyle = on ? colors.wire1 : colors.pin0;
    ctx.lineWidth = 1 / this.graph.camera.zoom;
    ctx.stroke();
    ctx.fillStyle = on ? colors.wire1 : colors.text;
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
    // Sink card mirrors the source without using a CAD-like arrowhead silhouette.
    roundRect(ctx, c.x, c.y, c.width, c.height, 7);
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.fill();
    ctx.stroke();
    const cx = c.x + c.width / 2;
    const cy = c.y + c.height / 2;
    roundRect(ctx, cx - 8, cy - 9, 16, 18, 5);
    ctx.fillStyle = on ? "oklch(0.73 0.13 155 / 0.16)" : colors.valueChip;
    ctx.fill();
    ctx.strokeStyle = on ? colors.wire1 : colors.pin0;
    ctx.lineWidth = 1 / this.graph.camera.zoom;
    ctx.stroke();
    ctx.fillStyle = on ? colors.wire1 : colors.text;
    ctx.font = "750 11px IBM Plex Mono, ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      c.value === "1" ? "1" : c.value === "0" ? "0" : c.value === "X" ? "X" : "·",
      cx,
      cy,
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
    const r = Math.min(c.width, c.height) * 0.2;
    // A neutral housing gives the signal lamp an object identity even while off.
    roundRect(ctx, c.x, c.y, c.width, c.height, 7);
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.fill();
    ctx.stroke();
    if (on) {
      const g = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r * 2.35);
      g.addColorStop(0, "oklch(0.97 0.04 175 / 0.98)");
      g.addColorStop(0.4, colors.ledOn);
      g.addColorStop(0.75, "oklch(0.76 0.13 175 / 0.3)");
      g.addColorStop(1, "oklch(0.5 0.08 175 / 0.06)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.fillStyle = on ? colors.ledOn : colors.ledOff;
    ctx.strokeStyle = on ? colors.wire1 : colors.pin0;
    ctx.lineWidth = 1.15 / this.graph.camera.zoom;
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = on
      ? "oklch(0.98 0.02 175 / 0.9)"
      : this.theme === "dark"
        ? "oklch(1 0 0 / 0.22)"
        : "oklch(1 0 0 / 0.6)";
    ctx.arc(cx - r * 0.32, cy - r * 0.32, Math.max(1, r * 0.2), 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = colors.valueChip;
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
    ctx.fillStyle = this.componentFill(c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    // triangle + bubble
    const bubbleX = x + w;
    const bubR = 3.6;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(bubbleX - bubR * 2, y + h / 2);
    ctx.lineTo(x + 2, y + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bubbleX, y + h / 2, bubR, 0, Math.PI * 2);
    ctx.fillStyle = this.componentFill(c.typeId);
    ctx.fill();
    ctx.stroke();
    this.labelOn({ ...c, label: "NOT" }, x + w * 0.32, y + h / 2, colors.text);
    if (c.label && c.label.toUpperCase() !== "NOT") {
      this.labelOn(c, x + w / 2 - 2, y - 8, colors.textMuted);
    }
  }

  private andBody(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke, c.typeId);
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
    this.drawIntegratedInversionPort(c, stroke);
    this.labelOn({ ...c, label: c.label || "NAND" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private orBody(c: RenderComponent, stroke: string) {
    const { ctx } = this;
    this.bodyStyle(stroke, c.typeId);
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
    this.drawIntegratedInversionPort(c, stroke);
    this.labelOn({ ...c, label: c.label || "NOR" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private xorBody(c: RenderComponent, stroke: string): void {
    const { ctx } = this;
    this.bodyStyle(stroke, c.typeId);
    const x = c.x;
    const y = c.y;
    const w = c.width;
    const h = c.height;
    // extra arc
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 3);
    ctx.quadraticCurveTo(x + w * 0.22, y + h / 2, x + 1, y + h - 3);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2 / this.graph.camera.zoom;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 2);
    ctx.quadraticCurveTo(x + w * 0.58, y + 2, x + w - 2, y + h / 2);
    ctx.quadraticCurveTo(x + w * 0.58, y + h - 2, x + 8, y + h - 2);
    ctx.quadraticCurveTo(x + w * 0.32, y + h / 2, x + 8, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawXor(c: RenderComponent, stroke: string) {
    this.xorBody(c, stroke);
    const { x, y, width: w, height: h } = c;
    this.labelOn({ ...c, label: c.label || "XOR" }, x + w * 0.48, y + h / 2);
  }

  private drawXnor(c: RenderComponent, stroke: string) {
    this.xorBody(c, stroke);
    // output bubble (negation)
    this.drawIntegratedInversionPort(c, stroke);
    this.labelOn({ ...c, label: c.label || "XNOR" }, c.x + c.width * 0.42, c.y + c.height / 2);
  }

  private drawRegister(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 6);
    ctx.setLineDash([5, 3]); // dashed body: level-sensitive, transparent when EN=1
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    this.labelOn({ ...c, label: c.label || "D" }, c.x + c.width / 2, c.y + c.height / 2);
  }

  private drawHex(c: RenderComponent, stroke: string) {
    const { ctx, colors } = this;
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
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
    this.bodyStyle(stroke, c.typeId);
    roundRect(ctx, c.x, c.y, c.width, c.height, 8);
    ctx.fillStyle = this.componentFill(c.typeId);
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
