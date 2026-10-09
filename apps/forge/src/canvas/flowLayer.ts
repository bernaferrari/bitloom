/**
 * Canvas layers for the 2D editor:
 *  - `wires` canvas (under the SVG): every wire, drawn in colour buckets with culling and level of detail.
 *  - `fx` canvas (over the SVG, pointer-events: none): flowing dashes on high wires, travelling packets,
 *    slow-motion pulses and delivery pops.
 *
 * The SVG keeps parts, pins and interaction. Wire hit testing is geometric (see scene.pickWire).
 */
import { G } from "../model/types";
import { mask } from "../model/library";
import { formatValue } from "../render/PartBody";
import { isLod, viewRect, visibleWires, type Rect, type Scene, type SceneNets, type WireInfo } from "./scene";
import { PacketSystem, packetPos, type Arrival } from "./packets";
import { emitDelivery, laneOf } from "./flowEvents";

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
  private pal: Palette = FALLBACK;
  private paths = new WeakMap<WireInfo, Path2D>();
  private packets = new PacketSystem();
  private pulses = new Map<string, number>();
  private pops: Pop[] = [];
  private sprites = new Map<string, HTMLCanvasElement>();
  private wiresDirty = true;
  private engineDirty = false;
  private flowPath: Path2D | null = null;
  private flowCount = 0;
  private fxClear = true;
  private raf = 0;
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

  setSlowmo(on: boolean) {
    this.slowmo = on;
    if (!on) this.pulses.clear();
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
        this.packets.sync(this.nets, this.engine, now, { spawn: !lod && !this.reduced, view });
        if (this.packets.changed) this.wiresDirty = true;
        if (this.slowmo && this.engine.lastWave.size) {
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
    this.flowPath = null;
    this.flowCount = 0;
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
        ctx.lineWidth = Math.max(7, 3 / z);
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
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = Math.max(6, 3 / z);
        ctx.stroke(sel);
        ctx.globalAlpha = 1;
      }
    }

    // Bucket wires by look so each bucket is a single stroke() call.
    const buckets = new Map<string, { color: string; width: number; dash: boolean; path: Path2D }>();
    const flow = new Path2D();
    const pills: { w: WireInfo; v: number; u: number; color: string }[] = [];
    const px = 1 / z; // one screen pixel in world units
    for (const w of vis) {
      const { v, u } = val(w);
      const color = this.color(w, v, u);
      const bus = w.width > 1;
      const high = !bus && !u && v === 1;
      const hovered = this.hover === w.wire.id;
      let width = bus ? 3.6 : high ? 2.3 : 1.8;
      if (hovered) width += 0.9;
      if (lod) width = Math.min(width, (bus ? 2 : high ? 1.4 : 1) * px);
      const dash = u === mask(w.width) && !w.mismatch;
      const key = `${color}|${width}|${dash ? 1 : 0}`;
      let b = buckets.get(key);
      if (!b) {
        b = { color, width, dash, path: new Path2D() };
        buckets.set(key, b);
      }
      b.path.addPath(this.path(w));
      if (high && !lod && this.flowCount < FLOW_CAP) {
        flow.addPath(this.path(w));
        this.flowCount++;
      }
      if (!lod && w.mid && z >= 0.6) pills.push({ w, v, u, color });
    }
    for (const b of buckets.values()) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.setLineDash(b.dash ? [3, 4] : []);
      ctx.stroke(b.path);
    }
    ctx.setLineDash([]);
    if (this.flowCount) this.flowPath = flow;

    // Bus value pills and width badges.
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
        // Classic bus notation: a slash with the width, just after the driver.
        if (z >= 0.8 && w.len > 40 && !w.mismatch) this.widthBadge(ctx, w, color);
      }
    }
  }

  private widthBadge(ctx: CanvasRenderingContext2D, w: WireInfo, color: string) {
    const a = w.px[0]!;
    const b = w.px[1] ?? a;
    const horiz = Math.abs(b.y - a.y) < 0.01;
    const sx = horiz ? Math.sign(b.x - a.x) || 1 : 0;
    const sy = horiz ? 0 : Math.sign(b.y - a.y) || 1;
    const d = Math.min(12, (w.cum[1] ?? 12) * 0.5);
    const x = a.x + sx * d;
    const y = a.y + sy * d;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 3.5);
    ctx.lineTo(x + 3, y - 3.5);
    ctx.stroke();
    ctx.font = "700 6.5px JetBrains Mono, ui-monospace, Menlo, monospace";
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.9;
    ctx.fillText(String(w.width), x + (horiz ? 0 : 7), y + (horiz ? -8 : 0));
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
    const flowing = !!this.flowPath && !this.reduced && !lod;
    const busy = this.packets.packets.length > 0 || this.pops.length > 0 || hasPulses || flowing;
    if (!busy && this.fxClear) return false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
    this.fxClear = !busy;
    if (!busy) return false;
    this.worldTransform(ctx);
    const z = this.cam.zoom;

    if (flowing) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#d8ffee";
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([1.5, 14]);
      ctx.lineDashOffset = -((now / 900) * 15.5) % 15.5;
      ctx.shadowColor = this.pal.high;
      ctx.shadowBlur = this.flowCount < 200 ? 3 * z * this.dpr : 0;
      ctx.stroke(this.flowPath!);
      ctx.restore();
    }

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
      const showText = z >= 0.9;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 6.5px JetBrains Mono, ui-monospace, Menlo, monospace";
      for (const p of this.packets.packets) {
        const w = p.wire;
        if (w.x1 < r.x0 || w.x0 > r.x1 || w.y1 < r.y0 || w.y0 > r.y1) continue;
        const { pos, t } = packetPos(p, now);
        const alpha = t < 0.08 ? t / 0.08 : t > 0.85 ? (1 - t) / 0.15 : 1;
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
    return true;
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
