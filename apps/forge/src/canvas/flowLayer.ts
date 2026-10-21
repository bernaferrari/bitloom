/**
 * Canvas layers for the 2D editor:
 *  - `wires` canvas (under the SVG): every wire, drawn in colour buckets with culling and level of detail.
 *  - `fx` canvas (over the SVG, pointer-events: none): flowing dashes on high wires, travelling packets,
 *    slow-motion pulses and delivery pops.
 *
 * The SVG keeps parts, pins and interaction. Wire hit testing is geometric (see scene.pickWire).
 */
import { busAppearance } from "../render/busAppearance";
import { G } from "../model/types";
import { mask } from "../model/library";
import { formatValue } from "../render/PartBody";
import { isLod, pointAtLength, viewRect, visibleWires, type Rect, type Scene, type SceneNets, type WireInfo } from "./scene";
import { PacketSystem, packetPos, type Arrival } from "./packets";
import { emitDelivery, laneOf } from "./flowEvents";
import { BUS_WIDTH_FONT_SIZE, busWidthBadge } from "./signalLayout";

interface Cam {
  x: number;
  y: number;
  zoom: number;
}

interface Palette {
  high: string;
  low: string;
  bus: string;
  x: string;
  err: string;
  none: string;
  accent: string;
  accent2: string;
  canvas: string;
}

const FALLBACK: Palette = {
  high: "#34f5a0",
  low: "#3a4a6a",
  bus: "#5ac8fa",
  x: "#f5a524",
  err: "#ff5a5f",
  none: "#475069",
  accent: "#7c8cff",
  accent2: "#a5b0ff",
  canvas: "#0b0d12",
};

interface Pop {
  x: number;
  y: number;
  t0: number;
  color: string;
  hub: boolean;
}

/** One-shot effects ("juice"): placement dust, connection spark, deletion poof. */
export type JuiceKind = "dust" | "spark" | "poof";

interface Burst {
  kind: JuiceKind;
  x: number;
  y: number;
  w: number;
  h: number;
  t0: number;
  color: string;
  /** 0..1 — the plain editor gets a quieter version. */
  k: number;
}

interface Floater {
  x: number;
  y: number;
  t0: number;
  color: string;
  text: string;
}

const BURST_MS: Record<JuiceKind, number> = { dust: 480, spark: 380, poof: 560 };
const FLOAT_MS = 1000;
const FLOAT_CAP = 14;
/** Belt chevrons: spacing (world px) and speed (world px / s). */
const CHEVRON_GAP = 11;
const CHEVRON_SPEED = 32;
/** Above this many active belts (or when zoomed out) chevrons fall back to cheaper moving slats. */
const CHEVRON_CAP = 420;
/** Static belt slats (a dashed stroke) only when at most this many belts are visible. */

const PULSE_MS = 520;
const POP_MS = 460;
const HUB_POP_MS = 700;
const FLOW_CAP = 900;

export interface EngineLike {
  v: Uint32Array;
  u: Uint32Array;
  nodes: unknown[];
  lastWave: Set<number>;
  version: number;
  subscribe(fn: () => void): () => void;
}

export class FlowLayer {
  private wctx: CanvasRenderingContext2D | null;
  private fctx: CanvasRenderingContext2D | null;
  private scene: Scene | null = null;
  private nets: SceneNets | null = null;
  private netsNodes: unknown = null;
  private cam: Cam = { x: 0, y: 0, zoom: 1 };
  private w = 0;
  private h = 0;
  private dpr = 1;
  private selection: ReadonlySet<string> = new Set();
  private critical: ReadonlySet<string> | null = null;
  private hover: string | null = null;
  private slowmo = false;
  private reduced = false;
  private explaining = false;
  private pal: Palette = FALLBACK;
  private paths = new WeakMap<WireInfo, Path2D>();
  private packets = new PacketSystem();
  private pulses = new Map<string, number>();
  private pops: Pop[] = [];
  private sprites = new Map<string, HTMLCanvasElement>();
  private wiresDirty = true;
  private engineDirty = false;
  private flowCount = 0;
  private fxClear = true;
  private raf = 0;
  private factory = false;
  private flowWires: WireInfo[] = [];
  private bursts: Burst[] = [];
  private floats: Floater[] = [];
  private unsub: () => void;
  private mq: MediaQueryList | null = null;
  /** Called when a packet lands on a hub terminal (the canvas uses it to flash the terminal). */
  onHubArrival: ((partId: string, color: string) => void) | null = null;

  constructor(
    private wireCanvas: HTMLCanvasElement,
    private fxCanvas: HTMLCanvasElement,
    private engine: EngineLike,
  ) {
    this.wctx = wireCanvas.getContext("2d");
    this.fctx = fxCanvas.getContext("2d");
    this.unsub = engine.subscribe(this.onEngine);
    if (typeof matchMedia === "function") {
      this.mq = matchMedia("(prefers-reduced-motion: reduce)");
      this.reduced = this.mq.matches;
      this.mq.addEventListener?.("change", this.onMotion);
    }
  }

  dispose() {
    this.unsub();
    this.mq?.removeEventListener?.("change", this.onMotion);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private onMotion = () => {
    this.reduced = !!this.mq?.matches;
    if (this.reduced) this.packets.clear();
    this.schedule();
  };

  private onEngine = () => {
    this.engineDirty = true;
    this.schedule();
  };

  /** Re-read theme colours from CSS custom properties. */
  readPalette(el: Element) {
    const cs = getComputedStyle(el);
    const get = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
    this.pal = {
      high: get("--sig-high", FALLBACK.high),
      low: get("--sig-low", FALLBACK.low),
      bus: get("--sig-bus", FALLBACK.bus),
      x: get("--sig-x", FALLBACK.x),
      err: get("--sig-err", FALLBACK.err),
      none: get("--sig-none", FALLBACK.none),
      accent: get("--accent", FALLBACK.accent),
      accent2: get("--accent-2", FALLBACK.accent2),
      canvas: get("--canvas", FALLBACK.canvas),
    };
    this.sprites.clear();
    this.wiresDirty = true;
  }

  setScene(scene: Scene, nets: SceneNets) {
    if (scene === this.scene && nets === this.nets) return;
    const fresh = nets !== this.nets;
    this.scene = scene;
    this.nets = nets;
    this.netsNodes = this.engine.nodes;
    this.packets.setScene(scene);
    if (fresh) this.engineDirty = true;
    this.wiresDirty = true;
  }

  setView(cam: Cam, w: number, h: number) {
    const dpr = Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
    if (w !== this.w || h !== this.h || dpr !== this.dpr) {
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      for (const c of [this.wireCanvas, this.fxCanvas]) {
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
      }
      this.wiresDirty = true;
    }
    if (cam.x !== this.cam.x || cam.y !== this.cam.y || cam.zoom !== this.cam.zoom) {
      this.cam = cam;
      this.wiresDirty = true;
    }
  }

  setSelection(sel: ReadonlySet<string>) {
    if (sel !== this.selection) {
      this.selection = sel;
      this.wiresDirty = true;
    }
  }

  setCritical(c: ReadonlySet<string> | null) {
    if (c !== this.critical) {
      this.critical = c;
      this.wiresDirty = true;
    }
  }

  setHover(id: string | null) {
    if (id !== this.hover) {
      this.hover = id;
      this.wiresDirty = true;
      this.schedule();
    }
  }

  /** Workshop look: wires become conveyor belts and packets become little crates. */
  setFactory(on: boolean) {
    if (on !== this.factory) {
      this.factory = on;
      this.wiresDirty = true;
    }
  }

  /** Fire a one-shot effect at a world-px rect (x, y, w, h). Ignored under reduced motion. */
  juice(kind: JuiceKind, x: number, y: number, w = 0, h = 0, opts: { delay?: number; color?: string; k?: number } = {}) {
    if (this.reduced || this.bursts.length > 160) return;
    const color = opts.color ?? (kind === "spark" ? this.pal.accent2 : kind === "poof" ? "#a3adc2" : "#aab4c8");
    this.bursts.push({ kind, x, y, w, h, t0: performance.now() + (opts.delay ?? 0), color, k: opts.k ?? 1 });
    this.schedule();
  }

  /** Floating text (e.g. "+3") rising from a world-px point. Ignored under reduced motion. */
  float(x: number, y: number, text: string, color = "#7dffc8") {
    if (this.reduced || this.floats.length >= FLOAT_CAP) return;
    this.floats.push({ x, y, t0: performance.now(), color, text });
    this.schedule();
  }

  setSlowmo(on: boolean) {
    this.slowmo = on;
    if (!on) this.pulses.clear();
  }

  /** Numeric observations replace decorative traffic while the teaching layer is enabled. */
  setExplaining(on: boolean) {
    if (on === this.explaining) return;
    this.explaining = on;
    this.packets.clear();
    this.pulses.clear();
    this.pops.length = 0;
    this.wiresDirty = true;
  }

  /** Draw now (used from React layout effects so the canvas never lags the SVG by a frame). */
  flush() {
    this.frame(performance.now(), true);
  }

  private schedule() {
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.frame(t, false));
  }

  private frame(_t: number, sync: boolean) {
    if (!sync) this.raf = 0;
    const now = performance.now();
    const lod = isLod(this.cam.zoom);
    if (this.engineDirty && this.scene && this.nets) {
      this.engineDirty = false;
      if (this.netsNodes !== this.engine.nodes) {
        // Recompiled and React has not handed us fresh nets yet: repaint, but do not diff stale net ids.
        this.wiresDirty = true;
      } else {
        const view = viewRect(this.cam, this.w, this.h, 40);
        this.packets.sync(this.nets, this.engine, now, { spawn: !lod && !this.reduced && !this.explaining, view });
        if (this.packets.changed) this.wiresDirty = true;
        if (this.slowmo && !this.reduced && !this.explaining && this.engine.lastWave.size) {
          for (const w of this.scene.wires) {
            const net = this.nets.wire[w.idx]!;
            if (net >= 0 && this.engine.lastWave.has(net)) this.pulses.set(w.wire.id, now);
          }
        }
      }
    }
    if (this.wiresDirty) {
      this.wiresDirty = false;
      this.drawWires(lod);
    }
    const animating = this.drawFx(now, lod);
    if (animating) this.schedule();
  }

  /* ---------- Wires ---------- */

  private color(w: WireInfo, v: number, u: number) {
    const p = this.pal;
    if (w.mismatch) return p.err;
    if (u === mask(w.width)) return p.x;
    if (w.width > 1) return p.bus;
    return v ? p.high : p.low;
  }

  private path(w: WireInfo) {
    let p = this.paths.get(w);
    if (!p) {
      p = new Path2D(w.d);
      this.paths.set(w, p);
    }
    return p;
  }

  private worldTransform(ctx: CanvasRenderingContext2D) {
    const { zoom, x, y } = this.cam;
    const k = zoom * this.dpr;
    ctx.setTransform(k, 0, 0, k, -x * k, -y * k);
  }

  private drawWires(lod: boolean) {
    const ctx = this.wctx;
    const scene = this.scene;
    const nets = this.nets;
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.wireCanvas.width, this.wireCanvas.height);
    this.flowCount = 0;
    this.flowWires = [];
    if (!scene || !nets) {
      return;
    }
    const z = this.cam.zoom;
    const r: Rect = viewRect(this.cam, this.w, this.h, 24);
    const vis = visibleWires(scene, r);
    this.worldTransform(ctx);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const val = (w: WireInfo) => {
      const net = nets.wire[w.idx]!;
      return net >= 0 && net < this.engine.v.length ? { v: this.engine.v[net]!, u: this.engine.u[net]! } : { v: 0, u: mask(w.width) };
    };

    // Halos: critical path, then selection.
    if (this.critical) {
      const crit = new Path2D();
      let any = false;
      for (const w of vis)
        if (this.critical.has(w.wire.from.part) && this.critical.has(w.wire.to.part)) {
          crit.addPath(this.path(w));
          any = true;
        }
      if (any) {
        ctx.strokeStyle = "rgba(255, 159, 67, 0.35)";
        ctx.lineWidth = Math.max(this.factory ? 14 : 7, 3 / z);
        ctx.stroke(crit);
      }
    }
    if (this.selection.size) {
      const sel = new Path2D();
      let any = false;
      for (const w of vis)
        if (this.selection.has(w.wire.id)) {
          sel.addPath(this.path(w));
          any = true;
        }
      if (any) {
        ctx.strokeStyle = this.pal.accent;
        ctx.globalAlpha = this.factory ? 0.7 : 0.45;
        ctx.lineWidth = Math.max(this.factory ? 13 : 6, 3 / z);
        ctx.stroke(sel);
        ctx.globalAlpha = 1;
      }
    }

    const belts = this.factory && !lod;
    if (belts) this.drawBeds(ctx, vis, val, z);

    // Bucket wires by look so each bucket is a single stroke() call.
    const buckets = new Map<string, { color: string; width: number; dash: boolean; path: Path2D }>();
    const pills: { w: WireInfo; v: number; u: number; color: string }[] = [];
    const badges: { w: WireInfo; color: string }[] = [];
    const px = 1 / z; // one screen pixel in world units
    for (const w of vis) {
      const { v, u } = val(w);
      const color = this.color(w, v, u);
      const bus = w.width > 1;
      const high = !bus && !u && v === 1;
      const hovered = this.hover === w.wire.id;
      let width = bus ? busAppearance(w.width).stroke * (belts ? .85 : 1) : belts ? high ? 2.4 : 1.3 : high ? 2.3 : 1.8;
      if (hovered) width += 0.9;
      if (lod) width = Math.min(width, (bus ? 2 : high ? 1.4 : 1) * px) * (this.factory ? 1.8 : 1);
      const dash = u === mask(w.width) && !w.mismatch;
      const key = `${color}|${width}|${dash ? 1 : 0}`;
      let b = buckets.get(key);
      if (!b) {
        b = { color, width, dash, path: new Path2D() };
        buckets.set(key, b);
      }
      b.path.addPath(this.path(w));
      if (!lod && this.flowCount < FLOW_CAP && !w.mismatch && (high || (belts && bus && !u && v !== 0))) {
        if (belts) this.flowWires.push(w);
        this.flowCount++;
      }
      // Calm canvas: a bus shows its value when you point at it (or when it's wrong), not all the time.
      if (!lod && w.mid && (w.mismatch || ((hovered || this.selection.has(w.wire.id)) && z >= 0.5))) pills.push({ w, v, u, color });
      else if (!lod && bus && z >= 1 && w.len > 40 && !w.mismatch) badges.push({ w, color });
    }
    for (const b of buckets.values()) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.setLineDash(b.dash ? [3, 4] : []);
      ctx.stroke(b.path);
    }
    ctx.setLineDash([]);
    // A split never looks like a crossing, and a crossing never looks like a split.
    if (!lod) this.drawJoins(ctx, scene, val, r);
    // Reduced motion: belts keep their chevrons, frozen, so direction and "busy" still read without movement.
    if (belts && (this.reduced || this.explaining) && this.flowWires.length) this.drawChevrons(ctx, 0);

    // Classic bus notation: a slash with the width, just after the driver.
    for (const { w, color } of badges) this.widthBadge(ctx, w, color);
    // Bus value pills (pointed-at or mismatched wires only).
    if (pills.length) {
      ctx.font = "600 8px JetBrains Mono, ui-monospace, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const { w, v, u, color } of pills) {
        const m = w.mid!;
        const text = w.mismatch ? `${w.width}≠${w.toWidth}` : formatValue(v, u, w.width, w.width > 4 ? "hex" : "dec");
        const tw = Math.max(28, ctx.measureText(text).width + 10);
        const cx = m.x * G;
        const cy = m.y * G;
        roundRect(ctx, cx - tw / 2, cy - 7, tw, 14, 7);
        ctx.fillStyle = this.pal.canvas;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = color;
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillText(text, cx, cy + 0.5);
      }
    }
  }

  /** Junction dots where a signal branches, and little hops where two different signals cross. */
  private drawJoins(ctx: CanvasRenderingContext2D, scene: Scene, val: (w: WireInfo) => { v: number; u: number }, r: Rect) {
    const inside = (x: number, y: number) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
    const look = (id: string) => {
      const w = scene.wireById.get(id);
      if (!w) return null;
      const { v, u } = val(w);
      const bus = w.width > 1;
      const high = !bus && !u && v === 1;
      const width = bus ? busAppearance(w.width).stroke * (this.factory ? .85 : 1) : this.factory ? high ? 2.4 : 1.3 : high ? 2.3 : 1.8;
      return { color: this.color(w, v, u), width: width + (this.hover === id ? .9 : 0), bus };
    };
    const gap = this.factory ? "#0d1118" : this.pal.canvas;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const w of scene.wires) {
      if (!w.bridges.length || w.x1 < r.x0 || w.x0 > r.x1 || w.y1 < r.y0 || w.y0 > r.y1) continue;
      const over = look(w.wire.id);
      if (!over) continue;
      // Separate only the actual crossing underneath. Outlining the whole raised span
      // adds dark shoulders and round end caps that look like an attached fitting.
      for (const bridge of w.bridges) {
        const xs = bridge.map(point => point.x), ys = bridge.map(point => point.y);
        for (const hop of scene.hops) {
          if (hop.over !== w.wire.id || Math.abs(hop.y * G - bridge[0]!.y) > .001 || hop.x * G < Math.min(...xs) || hop.x * G > Math.max(...xs)) continue;
          const under = look(hop.under);
          const half = (under?.width ?? 1.8) / 2 + .6;
          ctx.save();
          ctx.beginPath();
          ctx.rect(hop.x * G - half, Math.min(...ys) - over.width - 2, half * 2, Math.max(...ys) - Math.min(...ys) + over.width * 2 + 4);
          ctx.clip();
          ctx.beginPath();
          bridge.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
          ctx.strokeStyle = gap;
          ctx.lineWidth = over.width + 1.2;
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        bridge.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
        ctx.strokeStyle = over.color;
        ctx.lineWidth = over.width;
        ctx.stroke();
      }
    }
    for (const j of scene.junctions) {
      if (!inside(j.x, j.y)) continue;
      const l = look(j.wire);
      if (!l) continue;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(j.x * G, j.y * G, l.bus ? 3.8 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Conveyor belt beds under the value strokes: rails, dark bed, static slats and a tint on busy belts. */
  private drawBeds(ctx: CanvasRenderingContext2D, vis: WireInfo[], val: (w: WireInfo) => { v: number; u: number }, z: number) {
    const single = new Path2D();
    const bus = new Path2D();
    const hot = new Path2D();
    const busHot = new Path2D();
    let nHot = 0;
    let nBusHot = 0;
    for (const w of vis) {
      const p = this.path(w);
      const { v, u } = val(w);
      if (w.width > 1) {
        bus.addPath(p);
        if (!u && v) {
          busHot.addPath(p);
          nBusHot++;
        }
      } else {
        single.addPath(p);
        if (!u && v === 1) {
          hot.addPath(p);
          nHot++;
        }
      }
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // One quiet channel under each trace (DESIGN.md: depth without decoration).
    ctx.strokeStyle = "#0d1118";
    ctx.lineWidth = 5.4;
    ctx.stroke(single);
    ctx.lineWidth = 8.6;
    ctx.stroke(bus);
    // busy belts glow from inside
    if (nHot) {
      ctx.strokeStyle = this.pal.high;
      ctx.globalAlpha = 0.14;
      ctx.lineWidth = 5.4;
      ctx.stroke(hot);
    }
    if (nBusHot) {
      ctx.strokeStyle = this.pal.bus;
      ctx.globalAlpha = 0.1;
      ctx.lineWidth = 8.6;
      ctx.stroke(busHot);
    }
    ctx.restore();
  }

  /** Moving chevrons on active belts, pointing in the direction of flow. */
  private drawChevrons(ctx: CanvasRenderingContext2D, now: number) {
    const z = this.cam.zoom;
    const speed = this.slowmo ? CHEVRON_SPEED * 0.3 : CHEVRON_SPEED;
    // zoomed out, chevrons spread apart so they stay readable and cheap
    const gap = z < 0.6 ? CHEVRON_GAP * 2 : CHEVRON_GAP;
    const phase = ((now / 1000) * speed) % gap;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const one = new Path2D();
    const bus = new Path2D();
    const n = Math.min(this.flowWires.length, CHEVRON_CAP);
    for (let wi = 0; wi < n; wi++) {
      const w = this.flowWires[wi]!;
      const out = w.width > 1 ? bus : one;
      const a = w.width > 1 ? 3.2 : 2.1; // half-width of the chevron
      const end = w.len - 4;
      for (let s = 4 + phase; s < end; s += gap) {
        const point = pointAtLength(w, s);
        const before = pointAtLength(w, s - .6), after = pointAtLength(w, s + .6);
        const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
        const dx = (after.x - before.x) / length, dy = (after.y - before.y) / length;
        out.moveTo(point.x - dx * 1.4 + dy * a, point.y - dy * 1.4 - dx * a);
        out.lineTo(point.x + dx * 1.4, point.y + dy * 1.4);
        out.lineTo(point.x - dx * 1.4 - dy * a, point.y - dy * 1.4 + dx * a);
      }
    }
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = "rgba(225,255,242,0.85)";
    ctx.shadowColor = this.pal.high;
    ctx.shadowBlur = this.flowWires.length < 120 ? 3 * z * this.dpr : 0;
    ctx.stroke(one);
    ctx.strokeStyle = "rgba(210,240,255,0.8)";
    ctx.shadowColor = this.pal.bus;
    ctx.stroke(bus);
    ctx.restore();
  }

  private widthBadge(ctx: CanvasRenderingContext2D, w: WireInfo, color: string) {
    const { x, y, label } = busWidthBadge(w);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 3.5);
    ctx.lineTo(x + 3, y - 3.5);
    ctx.stroke();
    ctx.font = `700 ${BUS_WIDTH_FONT_SIZE}px JetBrains Mono, ui-monospace, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.9;
    ctx.fillText(label.text, label.x, label.y);
    ctx.restore();
  }

  /* ---------- Effects ---------- */

  private sprite(color: string, size: number) {
    const key = `${color}|${size}`;
    let s = this.sprites.get(key);
    if (!s) {
      s = document.createElement("canvas");
      const px = Math.ceil(size * 2);
      s.width = s.height = px;
      const c = s.getContext("2d")!;
      const g = c.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2);
      g.addColorStop(0, color);
      g.addColorStop(0.25, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.globalAlpha = 0.55;
      c.fillRect(0, 0, px, px);
      this.sprites.set(key, s);
    }
    return s;
  }

  /** Returns true while something is still animating. */
  private drawFx(now: number, lod: boolean): boolean {
    const ctx = this.fctx;
    if (!ctx) return false;
    const arrivals = this.packets.step(now);
    if (arrivals.length) this.arrive(arrivals, now);
    const hasPulses = this.pulses.size > 0;
    // Nothing loops forever (DESIGN.md): packets show each change; lit wires simply stay lit.
    const busy = this.packets.packets.length > 0 || this.pops.length > 0 || hasPulses || this.bursts.length > 0 || this.floats.length > 0;
    if (!busy && this.fxClear) return false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
    this.fxClear = !busy;
    if (!busy) return false;
    this.worldTransform(ctx);

    if (hasPulses && this.scene) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#ffffff";
      for (const [id, t0] of this.pulses) {
        const k = (now - t0) / PULSE_MS;
        const w = this.scene.wireById.get(id);
        if (k >= 1 || !w) {
          this.pulses.delete(id);
          continue;
        }
        ctx.globalAlpha = 0.95 * (1 - k);
        ctx.lineWidth = 6 - 4 * k;
        ctx.stroke(this.path(w));
      }
      ctx.restore();
    }

    if (this.packets.packets.length && !lod) {
      const r = viewRect(this.cam, this.w, this.h, 20);
      // Packets are a feeling of flow, not data: no text, and only 1s travel (a wire going to 0 simply dims).
      const showText = false;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 6.5px JetBrains Mono, ui-monospace, Menlo, monospace";
      for (const p of this.packets.packets) {
        const w = p.wire;
        if (w.x1 < r.x0 || w.x0 > r.x1 || w.y1 < r.y0 || w.y0 > r.y1) continue;
        const { pos, t } = packetPos(p, now);
        const alpha = t < 0.08 ? t / 0.08 : t > 0.85 ? (1 - t) / 0.15 : 1;
        if (p.width === 1 && (p.u || p.v !== 1)) continue;
        if (this.factory) {
          this.crate(ctx, p.v, p.u, p.width, pos.x, pos.y, alpha, showText);
          continue;
        }
        if (p.width > 1) {
          const text = showText ? formatValue(p.v, p.u, p.width, "hex").replace(/^0x/, "") : "";
          const tw = text ? Math.max(12, ctx.measureText(text).width + 7) : 9;
          const th = text ? 9 : 5.5;
          ctx.globalAlpha = alpha * 0.9;
          ctx.drawImage(this.sprite(this.pal.bus, 10), pos.x - 10, pos.y - 10, 20, 20);
          ctx.globalAlpha = alpha;
          roundRect(ctx, pos.x - tw / 2, pos.y - th / 2, tw, th, th / 2);
          ctx.fillStyle = this.pal.bus;
          ctx.fill();
          if (text) {
            ctx.fillStyle = "#04121c";
            ctx.fillText(text, pos.x, pos.y + 0.3);
          }
        } else {
          const one = p.v === 1;
          const color = one ? this.pal.high : "#9aa8c7";
          // soft trail
          for (let i = 3; i >= 1; i--) {
            const back = packetPos({ ...p, t0: p.t0 + i * 22 }, now);
            ctx.globalAlpha = alpha * (one ? 0.22 : 0.12) * (1 - i / 4);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(back.pos.x, back.pos.y, (one ? 2.2 : 1.6) * (1 - i * 0.15), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = alpha * (one ? 1 : 0.6);
          ctx.drawImage(this.sprite(color, one ? 9 : 6), pos.x - (one ? 9 : 6), pos.y - (one ? 9 : 6), one ? 18 : 12, one ? 18 : 12);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = one ? "#eafff5" : color;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, one ? 2.4 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    if (this.pops.length) {
      let k = 0;
      for (const pop of this.pops) {
        const dur = pop.hub ? HUB_POP_MS : POP_MS;
        const e = (now - pop.t0) / dur;
        if (e >= 1) continue;
        this.pops[k++] = pop;
        const ease = 1 - (1 - e) * (1 - e);
        ctx.strokeStyle = pop.color;
        ctx.fillStyle = pop.color;
        if (pop.hub) {
          ctx.globalAlpha = 0.9 * (1 - e);
          ctx.lineWidth = 2 * (1 - e) + 0.5;
          ctx.beginPath();
          ctx.arc(pop.x, pop.y, 4 + 16 * ease, 0, Math.PI * 2);
          ctx.stroke();
          // sparks
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.4;
            const d = 5 + 14 * ease;
            ctx.beginPath();
            ctx.arc(pop.x + Math.cos(a) * d, pop.y + Math.sin(a) * d, 1.3 * (1 - e) + 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 0.5 * (1 - e) * (1 - e);
          ctx.drawImage(this.sprite(pop.color, 14), pop.x - 14, pop.y - 14, 28, 28);
        } else {
          ctx.globalAlpha = 0.45 * (1 - e);
          ctx.drawImage(this.sprite(pop.color, 7), pop.x - 7 - 3 * ease, pop.y - 7 - 3 * ease, 14 + 6 * ease, 14 + 6 * ease);
        }
      }
      this.pops.length = k;
      ctx.globalAlpha = 1;
    }
    if (this.bursts.length) this.drawBursts(ctx, now);
    if (this.floats.length) this.drawFloats(ctx, now);
    return true;
  }

  /** A packet in the workshop: a little crate riding the belt. 1 = bright filled cube, 0 = dim hollow cube. */
  private crate(ctx: CanvasRenderingContext2D, v: number, u: number, width: number, x: number, y: number, alpha: number, showText: boolean) {
    const D = 1.8; // side face height
    if (width > 1) {
      const text = showText ? formatValue(v, u, width, "hex").replace(/^0x/, "") : "";
      const tw = text ? Math.max(12, ctx.measureText(text).width + 7) : 9;
      const th = text ? 9 : 6;
      ctx.globalAlpha = alpha * 0.7;
      ctx.drawImage(this.sprite(this.pal.bus, 10), x - 10, y - 10, 20, 20);
      ctx.globalAlpha = alpha;
      roundRect(ctx, x - tw / 2, y - th / 2 + D, tw, th, 2);
      ctx.fillStyle = "#1c6a8f";
      ctx.fill();
      roundRect(ctx, x - tw / 2, y - th / 2, tw, th, 2);
      ctx.fillStyle = this.pal.bus;
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x - tw / 2 + 1.5, y - th / 2 + 0.7, tw - 3, 0.8);
      if (text) {
        ctx.fillStyle = "#04121c";
        ctx.fillText(text, x, y + 0.6);
      }
      return;
    }
    const one = !u && v === 1;
    const r = one ? 3.3 : 2.6;
    if (one) {
      ctx.globalAlpha = alpha * 0.85;
      ctx.drawImage(this.sprite(this.pal.high, 11), x - 11, y - 11, 22, 22);
    }
    ctx.globalAlpha = alpha * (one ? 1 : 0.85);
    ctx.fillStyle = one ? "#0e8f5a" : "#0a0d14";
    ctx.fillRect(x - r, y - r + D, r * 2, r * 2);
    ctx.fillStyle = one ? "#7dffc8" : "#1a2130";
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (one) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(x - r + 0.7, y - r + 0.6, r * 2 - 1.4, 0.9);
    } else {
      ctx.strokeStyle = "#9aa8c7";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(x - r + 0.4, y - r + 0.4, r * 2 - 0.8, r * 2 - 0.8);
    }
  }

  private drawBursts(ctx: CanvasRenderingContext2D, now: number) {
    let k = 0;
    ctx.save();
    ctx.lineCap = "round";
    for (const b of this.bursts) {
      const e = (now - b.t0) / BURST_MS[b.kind];
      if (e >= 1) continue;
      this.bursts[k++] = b;
      if (e < 0) continue; // delayed (staggered builds)
      const out = 1 - (1 - e) * (1 - e) * (1 - e);
      const fade = 1 - e;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      ctx.fillStyle = b.color;
      ctx.strokeStyle = b.color;
      if (b.kind === "dust") {
        // a ring of puffs kicked out from the footprint, plus a shock ring on the floor
        const rx = b.w / 2 + 1;
        const ry = b.h / 2 + 1;
        ctx.globalAlpha = 0.5 * fade * b.k;
        ctx.lineWidth = 1.4 * fade + 0.3;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, rx + 10 * out, ry + 7 * out, 0, 0, Math.PI * 2);
        ctx.stroke();
        const n = 12;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + 0.3;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const d = 3 + 9 * out * (0.7 + 0.3 * ((i * 7) % 3));
          ctx.globalAlpha = 0.42 * fade * fade * b.k;
          ctx.beginPath();
          ctx.arc(cx + ca * (rx + d), cy + 2 + sa * (ry + d * 0.7), 1.2 + 2.6 * out, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.kind === "spark") {
        ctx.globalAlpha = 0.9 * fade * b.k;
        ctx.drawImage(this.sprite(b.color, 8), cx - 8 - 4 * out, cy - 8 - 4 * out, 16 + 8 * out, 16 + 8 * out);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "#fff6cf";
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + (i % 2) * 0.25;
          const r0 = 2 + 8 * out;
          const r1 = r0 + (i % 2 ? 3 : 5) * fade + 1;
          ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        }
        ctx.stroke();
        ctx.globalAlpha = fade * b.k;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy, 2.4 * fade + 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // poof: a puff of smoke and a few flying bits
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + i * 0.7;
          const d = (4 + 12 * out) * (0.6 + ((i * 5) % 4) * 0.15);
          ctx.globalAlpha = 0.45 * fade * fade * b.k;
          ctx.fillStyle = "#a3adc2";
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d - 6 * out, 2.5 + 4.5 * out, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = b.color;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.5;
          const d = 4 + 18 * out;
          const x = cx + Math.cos(a) * d;
          const y = cy + Math.sin(a) * d + 10 * e * e;
          ctx.globalAlpha = 0.9 * fade * b.k;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(e * 6 + i);
          ctx.fillRect(-1.5, -1.5, 3, 3);
          ctx.restore();
        }
      }
    }
    this.bursts.length = k;
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  /** Floating "+1" numbers over delivery terminals. */
  private drawFloats(ctx: CanvasRenderingContext2D, now: number) {
    let k = 0;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    for (const f of this.floats) {
      const e = (now - f.t0) / FLOAT_MS;
      if (e >= 1) continue;
      this.floats[k++] = f;
      const rise = 1 - (1 - e) * (1 - e);
      const pop = e < 0.12 ? 0.6 + (e / 0.12) * 0.7 : e < 0.25 ? 1.3 - ((e - 0.12) / 0.13) * 0.3 : 1;
      ctx.globalAlpha = e < 0.6 ? 1 : (1 - e) / 0.4;
      ctx.font = `800 ${(10 * pop).toFixed(2)}px Inter, ui-sans-serif, system-ui, sans-serif`;
      const y = f.y - 8 - 20 * rise;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(4,10,8,0.85)";
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, y);
    }
    this.floats.length = k;
    ctx.restore();
  }

  private arrive(arrivals: Arrival[], now: number) {
    if (this.reduced) return;
    for (const a of arrivals) {
      const end = a.wire.px[a.wire.px.length - 1]!;
      const color = a.width > 1 ? this.pal.bus : a.v ? this.pal.high : "#9aa8c7";
      if (a.wire.toHub) {
        if (this.pops.length < 200) this.pops.push({ x: end.x, y: end.y, t0: now, color, hub: true });
        const to = a.wire.wire.to;
        this.onHubArrival?.(to.part, color);
        emitDelivery({ part: to.part, pin: to.pin, lane: laneOf(to.part), value: a.v, width: a.width });
      } else if ((a.v || a.width > 1) && this.pops.length < 120) {
        this.pops.push({ x: end.x, y: end.y, t0: now, color, hub: false });
      }
    }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
