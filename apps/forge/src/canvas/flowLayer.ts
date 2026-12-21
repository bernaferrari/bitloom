/**
 * Canvas layers for the 2D editor:
 *  - `wires` canvas (under the SVG): every wire, drawn in colour buckets with culling and level of detail.
 *  - `fx` canvas (over the SVG, pointer-events: none): flowing dashes on high wires, travelling packets,
 *    slow-motion pulses and delivery pops.
 *
 * The SVG keeps parts, pins and interaction. Wire hit testing is geometric (see scene.pickWire).
 */
import { manualJunctions } from "../model/manualJunctions";
import { addClockRuns, clockClearances, crossingCut, fitTunnel, groupTunnels, tunnelLipDepth, type Tunnel, CLOCK_SPACING, CLOCK_TICK_WIDTH } from "./wireTunnels";
import { WIRE_BEND } from "./wireHops2D";
import { busAppearance, busValueText, schematicWireWidth, ribbonPitch, ribbonVisible, RIBBON_SHEATH } from "../render/busAppearance";
import { G } from "../model/types";
import { mask } from "../model/library";
import { formatValue } from "../render/PartBody";
import type { Vec } from "../model/types";
import { nodeKey, isLod, pointAtLength, viewRect, visibleWires, type Rect, type Scene, type SceneNets, type WireInfo } from "./scene";
import { PacketSystem, packetPos, type Arrival } from "./packets";
import { emitDelivery, laneOf } from "./flowEvents";
import { BUS_WIDTH_FONT_SIZE, busWidthBadge } from "./signalLayout";
import { WIRE_TAGS, WIRE_TAG_HEX, type WireTag } from "../model/wireTags";
import { MARKER_FONT, MARKER_MIN_ZOOM, sceneMarkers, sleevePath } from "./wireTags2D";

export function focusedJunctions(scene: Scene, active: ReadonlySet<string>) {
  const routes = new Map<string, Vec[]>();
  const branches = [];
  for (const {wire, pts} of scene.wires) {
    if (!active.has(wire.id)) continue;
    routes.set(wire.id, pts);
    branches.push({id:wire.id, src:wire.from.part+":"+wire.from.pin, via:pts});
  }
  return manualJunctions(branches, routes);
}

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
  tags: Record<WireTag, string>;
  ink: string;
  markerRim: string;
  /** Paper of a name marker or value pill on the wire. */
  paper: string;
  /** Text on a value pill. */
  text: string;
  /** Critical path halo: warm, never a signal colour. */
  heat: string;
  /** A travelling 0 (workshop only) and quiet effect dust. */
  quiet: string;
}

const FALLBACK: Palette = {
  high: "#1fa971",
  low: "#c3c8d0",
  bus: "#2f7fd8",
  x: "#d98a00",
  err: "#e5484d",
  none: "#cdd1d8",
  accent: "#4f5bd5",
  accent2: "#4f5bd5",
  canvas: "#f7f5ef",
  tags: WIRE_TAG_HEX,
  ink: "#2c3442",
  markerRim: "#8a909a",
  paper: "#ffffff",
  text: "#1f2530",
  heat: "#f08a3c",
  quiet: "#9aa1ab",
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

/** Workshop floor colours: belts are light rubber on a paper floor, edged by a quiet rail. */
/** The pale blue inside a ribbon cable, so it still reads as a blue bus when every strand is 0. */
const RIBBON_CORE = "#dce8f7";
const BELT_BED = "#e2ded2";
const BELT_RAIL = "#c9c3b4";

/** Above this zoom a wire stops growing on screen, like the part outlines (clearBoard.css .cs-outline). */
const WIRE_SCREEN_ZOOM = 1.6;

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
  private isolate=false;
  private focusWires: ReadonlySet<string> | null = null;
  private hiddenWire: string | null = null;
  private slowmo = false;
  private reduced = false;
  private explaining = false;
  private pal: Palette = FALLBACK;
  private paths = new WeakMap<WireInfo, Path2D>();
  private strandPaths = new WeakMap<WireInfo, Path2D[]>();
  private hoverNet: number | null = null;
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
  /** The last wire assembly (bucketed paths), reused while only the camera position changes. */
  private assembly: {
    key: string;
    scene: Scene;
    nets: SceneNets;
    selection: ReadonlySet<string>;
    pal: unknown;
    explaining: boolean;
    buckets: Map<string, { color: string; width: number; dash: boolean; path: Path2D }>;
    sheaths: Map<number, Path2D>;
    cores: Map<number, Path2D>;
    strandPaths: Map<string, { color: string; width: number; path: Path2D }>;
    clockLines: Map<string, Path2D>;
    pills: { w: WireInfo; v: number; u: number; color: string }[];
    badges: Map<string, { w: WireInfo; color: string }>;
    flowWires: WireInfo[];
    flowCount: number;
  } | null = null;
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
      tags: Object.fromEntries(WIRE_TAGS.map((tag) => [tag, get(`--tag-${tag}`, WIRE_TAG_HEX[tag])])) as Record<WireTag, string>,
      ink: get("--part-stroke", FALLBACK.ink),
      markerRim: get("--pin-idle", FALLBACK.markerRim),
      paper: get("--marker-bg", FALLBACK.paper),
      text: get("--text", FALLBACK.text),
      heat: get("--board-heat", FALLBACK.heat),
      quiet: get("--text-3", FALLBACK.quiet),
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

  setFocusWires(ids: ReadonlySet<string> | null,isolate=false) {
    if (this.focusWires === ids && this.isolate===isolate) return;
    this.isolate=isolate;
    this.focusWires = ids;
    this.wiresDirty = true;
    this.assembly = null;
  }

  setHiddenWire(id: string | null) {
    if (id === this.hiddenWire) return;
    this.hiddenWire = id;
    this.wiresDirty = true;
    this.assembly = null;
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

  /** The pointed-at wire, or the net of a pointed-at pin: its whole signal is highlighted. */
  setHover(id: string | null, net: number | null = null) {
    if (id !== this.hover || net !== this.hoverNet) {
      this.hover = id;
      this.hoverNet = net;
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
    // On the plain board, BuildMotion2D owns build feedback (a seat, a snap ring, a shrink-fade);
    // sparks and smoke puffs are Workshop-floor juice.
    if (!this.factory) return;
    const color = opts.color ?? (kind === "spark" ? this.pal.accent2 : kind === "poof" ? this.pal.quiet : this.pal.quiet);
    this.bursts.push({ kind, x, y, w, h, t0: performance.now() + (opts.delay ?? 0), color, k: opts.k ?? 1 });
    this.schedule();
  }

  /** Floating text (e.g. "+3") rising from a world-px point. Ignored under reduced motion. */
  float(x: number, y: number, text: string, color = "#137a50") {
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
        // Only the factory moves items along belts. In a schematic a net holds one value everywhere at
        // once; a marker travelling a longer wire would falsely suggest that branch receives it later.
        this.packets.sync(this.nets, this.engine, now, { spawn: this.factory && !lod && !this.reduced && !this.explaining, view });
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

  /** One stroke width per conductor: a 1-bit wire is a line, a bus a thicker cable (see busAppearance). */
  private wireWidth(w: WireInfo, high: boolean) {
    const bus = w.width > 1;
    if (this.factory) return bus ? busAppearance(w.width).stroke * .85 : high ? 2.4 : 1.3;
    return schematicWireWidth(w.width, this.cam.zoom);
  }

  /** Offset copies of a small cable's centreline, one per bit (index 0 = least significant). */
  private strands(w: WireInfo): Path2D[] {
    let list = this.strandPaths.get(w);
    if (list) return list;
    const n = w.width;
    const pitch = ribbonPitch(n);
    // Follow the same soft corners as the painted cable, so strands stay inside its sheath.
    const rounded = roundCorners(w.px, WIRE_BEND, 6, w.square);
    list = [];
    for (let i = 0; i < n; i++) {
      // The most significant bit runs on the left of travel: on top of a cable that leaves its driver to the right.
      const pts = offsetPolyline(rounded, ((n - 1) / 2 - i) * pitch);
      const p = new Path2D();
      pts.forEach((q, k) => (k ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)));
      list.push(p);
    }
    this.strandPaths.set(w, list);
    return list;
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
    const view = viewRect(this.cam, this.w, this.h, 24);
    const tile = 160 / G / 2 ** Math.floor(Math.log2(z));
    const r: Rect = { x0: Math.floor(view.x0 / tile) * tile, y0: Math.floor(view.y0 / tile) * tile, x1: Math.ceil(view.x1 / tile) * tile, y1: Math.ceil(view.y1 / tile) * tile };
    let vis = visibleWires(scene, r).filter(wire => wire.wire.id !== this.hiddenWire);
    this.worldTransform(ctx);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const original = this.hiddenWire ? scene.wireById.get(this.hiddenWire) : undefined;
    if (original) {
      ctx.save();
      ctx.globalAlpha = .28;
      ctx.strokeStyle = this.pal.quiet;
      ctx.lineWidth = this.wireWidth(original, false);
      ctx.setLineDash([5 / z, 4 / z]);
      ctx.stroke(this.path(original));
      ctx.restore();
    }

    const val = (w: WireInfo) => {
      const net = nets.wire[w.idx]!;
      return net >= 0 && net < this.engine.v.length ? { v: this.engine.v[net]!, u: this.engine.u[net]! } : { v: 0, u: mask(w.width) };
    };
    const hoverWire = this.hover ? scene.wireById.get(this.hover) : undefined;
    const hoverNet = this.hoverNet ?? (hoverWire ? nets.wire[hoverWire.idx]! : null);

    // One quiet stroke keeps shared segments from getting darker for every
    // sink. Full hit testing still works on all of the original routes.
    if (this.focusWires) {
      const background = new Path2D();
      vis = vis.filter(w => {
        if (this.focusWires!.has(w.wire.id) || w.mismatch) return true;
        if(!this.isolate)background.addPath(this.path(w));
        return false;
      });
      ctx.save();
      // Use a solid blended ink so antialiased fan-out never looks active.
      ctx.strokeStyle = `color-mix(in srgb, ${this.pal.quiet} 36%, ${this.pal.canvas})`;
      ctx.lineWidth = Math.max(1, 1 / z);
      ctx.stroke(background);
      ctx.restore();
    }

    // Halos under the wires: critical path, the pointed-at signal (its whole net), then the selection.
    const halo = (pick: (w: WireInfo) => boolean, color: string, alpha: number, extra: number) => {
      const groups = new Map<number, Path2D>();
      for (const w of vis) {
        if (!pick(w)) continue;
        const width = Math.max(this.wireWidth(w, false) + extra, (extra * 0.6) / z);
        const key = Math.round(width * 4) / 4;
        let path = groups.get(key);
        if (!path) groups.set(key, (path = new Path2D()));
        path.addPath(this.path(w));
      }
      if (!groups.size) return;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      for (const [width, path] of groups) {
        ctx.lineWidth = width;
        ctx.stroke(path);
      }
      ctx.globalAlpha = 1;
    };
    if (this.critical) halo((w) => this.critical!.has(w.wire.from.part) && this.critical!.has(w.wire.to.part), this.pal.heat, 0.3, this.factory ? 11 : 4);
    if (hoverNet !== null && hoverNet >= 0 && !lod) halo((w) => nets.wire[w.idx] === hoverNet && !this.selection.has(w.wire.id), this.pal.accent, 0.16, 6 / z);
    if (this.selection.size) halo((w) => this.selection.has(w.wire.id), this.pal.accent, this.factory ? 0.6 : 0.3, this.factory ? 10 : 6);

    const belts = this.factory && !lod;
    if (belts) this.drawBeds(ctx, vis, val);
    // Wire tags: a coloured sleeve under each tagged wire's ends, so the live value stays on top.
    const tagged = lod || belts ? [] : vis.filter((w) => w.wire.tag || w.wire.label);
    if (tagged.length) this.drawSleeves(ctx, tagged, val);

    // Bucket wires by look so each bucket is a single stroke() call. Panning keeps the same buckets (the
    // cull rect snaps to coarse tiles): only the transform changes, so a pan frame is a few stroke() calls.
    const asmKey = `${r.x0},${r.y0},${r.x1},${r.y1},${z},${this.engine.version},${lod ? 1 : 0},${belts ? 1 : 0}`;
    const cached = this.assembly;
    let buckets: Map<string, { color: string; width: number; dash: boolean; path: Path2D }>;
    let sheaths: Map<number, Path2D>;
    let cores: Map<number, Path2D>;
    let strandPaths: Map<string, { color: string; width: number; path: Path2D }>;
    let clockLines: Map<string, Path2D>;
    let pills: { w: WireInfo; v: number; u: number; color: string }[];
    let badges: Map<string, { w: WireInfo; color: string }>;
    if (cached && cached.key === asmKey && cached.scene === scene && cached.nets === nets && cached.selection === this.selection && cached.pal === this.pal && cached.explaining === this.explaining) {
      ({ buckets, sheaths, cores, strandPaths, clockLines, pills, badges } = cached);
      this.flowWires = cached.flowWires;
      this.flowCount = cached.flowCount;
    } else {
      buckets = new Map<string, { color: string; width: number; dash: boolean; path: Path2D }>();
      const bucket = (color: string, width: number, dash: boolean) => {
        const key = `${color}|${width}|${dash ? 1 : 0}`;
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = { color, width, dash, path: new Path2D() }));
        return b;
      };
      // Ribbon cables: a blue sheath, a paper core, then one lit or dark strand per bit.
      sheaths = new Map<number, Path2D>();
      cores = new Map<number, Path2D>();
      strandPaths = new Map<string, { color: string; width: number; path: Path2D }>();
      clockLines = new Map<string, Path2D>();
      let clearances: ReturnType<typeof clockClearances> | undefined;
      pills = [];
      badges = new Map<string, { w: WireInfo; color: string }>();
      const px = 1 / z; // one screen pixel in world units
      for (const w of vis) {
        const { v, u } = val(w);
        const color = this.color(w, v, u);
        const bus = w.width > 1;
        const high = !bus && !u && v === 1;
        const allUnknown = u === mask(w.width);
        let width = this.wireWidth(w, high);
        if (lod) width = Math.min(width, (bus ? 2 : high ? 1.4 : 1) * px) * (this.factory ? 1.8 : 1);
        const dash = allUnknown && !w.mismatch;
        if (!lod && !belts && bus && !w.mismatch && !allUnknown && ribbonVisible(w.width, z)) {
          const sheath = sheaths.get(width) ?? new Path2D();
          sheaths.set(width, sheath);
          sheath.addPath(this.path(w));
          const core = cores.get(width) ?? new Path2D();
          cores.set(width, core);
          core.addPath(this.path(w));
          const lines = this.strands(w);
          const strandWidth = ribbonPitch(w.width) * 0.64;
          for (let i = 0; i < lines.length; i++) {
            const bit = (u >>> i) & 1 ? this.pal.x : (v >>> i) & 1 ? this.pal.high : this.pal.low;
            const key = `${bit}|${strandWidth}`;
            let sp = strandPaths.get(key);
            if (!sp) strandPaths.set(key, (sp = { color: bit, width: strandWidth, path: new Path2D() }));
            sp.path.addPath(lines[i]!);
          }
        } else bucket(color, width, dash).path.addPath(this.path(w));
        if (w.clock && !lod && !belts && !bus && !dash) {
          let ticks = clockLines.get(color);
          if (!ticks) clockLines.set(color, (ticks = new Path2D()));
          clearances ??= clockClearances(scene.junctions, scene.hops);
          addClockRuns(ticks, w.px, clearances);
        }
        if (!lod && this.flowCount < FLOW_CAP && !w.mismatch && (high || (belts && bus && !u && v !== 0))) {
          if (belts) this.flowWires.push(w);
          this.flowCount++;
        }
        // Calm canvas: a selected bus shows its value on the cable (hover uses the card), and a wrong one always does.
        if (!lod && w.mid && (w.mismatch || (this.selection.has(w.wire.id) && bus && z >= 0.5))) pills.push({ w, v, u, color });
        // One width mark per cable, next to its driver (fan-out branches share it).
        const src = `${w.wire.from.part}:${w.wire.from.pin}`;
        if (!lod && bus && z * BUS_WIDTH_FONT_SIZE >= 9.5 && w.len > 30 && !w.mismatch && w.from.part.props.display !== "bank" && !badges.has(src)) badges.set(src, { w, color });
      }
      this.assembly = { key: asmKey, scene, nets, selection: this.selection, pal: this.pal, explaining: this.explaining, buckets, sheaths, cores, strandPaths, clockLines, pills, badges, flowWires: this.flowWires, flowCount: this.flowCount };
    }
    // Wires end flush (butt) at the part's edge, in their own signal colour: no blob, no stub.
    ctx.lineCap = "butt";
    for (const b of buckets.values()) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.setLineDash(b.dash ? [3, 4] : []);
      ctx.stroke(b.path);
    }
    ctx.setLineDash([]);
    // Clock lines read like a railway: the same green/grey wire, crossed by short regular ticks.
    if (clockLines.size) {
      ctx.save();
      ctx.lineCap = "butt";
      ctx.lineJoin = "miter";
      ctx.lineWidth = Math.min(CLOCK_TICK_WIDTH, 9 / z);
      ctx.setLineDash([1, CLOCK_SPACING - 1]);
      for (const [color, ticks] of clockLines) {
        ctx.strokeStyle = color;
        ctx.stroke(ticks);
      }
      ctx.restore();
    }
    if (sheaths.size) {
      ctx.strokeStyle = this.pal.bus;
      for (const [width, path] of sheaths) {
        ctx.lineWidth = width;
        ctx.stroke(path);
      }
      ctx.strokeStyle = RIBBON_CORE;
      for (const [width, path] of cores) {
        ctx.lineWidth = width - RIBBON_SHEATH * 2;
        ctx.stroke(path);
      }
      ctx.lineCap = "butt";
      ctx.lineJoin = "miter";
      for (const sp of strandPaths.values()) {
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = sp.width;
        ctx.stroke(sp.path);
      }
      ctx.lineJoin = "round";
    }
    ctx.lineCap = "round";
    // A split never looks like a crossing, and a crossing never looks like a split.
    if (!lod) this.drawJoins(ctx, scene, val, r);
    // Reduced motion: belts keep their chevrons, frozen, so direction and "busy" still read without movement.
    if (belts && (this.reduced || this.explaining) && this.flowWires.length) this.drawChevrons(ctx, 0);

    // Classic bus notation: a slash with the width, just after the driver.
    for (const { w, color } of badges.values()) this.widthBadge(ctx, w, color);
    if (tagged.length) this.drawMarkers(ctx, scene, tagged);
    // Bus value pills (pointed-at or mismatched wires only): a small white card, never on top of a part.
    if (pills.length) {
      const size = Math.max(9, 11 / z);
      ctx.font = `600 ${size}px JetBrains Mono, ui-monospace, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const { w, v, u, color } of pills) {
        const m = w.mid!;
        const text = w.mismatch ? `${w.width} → ${w.toWidth}` : busValueText(v, u, w.width);
        const tw = Math.max(size * 2.6, ctx.measureText(text).width + size * 1.2);
        const th = size * 1.6;
        const cx = m.x * G;
        const cy = m.y * G;
        // Never hide the socket or a neighbouring pin behind a clipped value.
        // Short runs have the full value in the signal inspector.
        if (!w.mismatch && (w.wire.label || !w.pts.some((a,i) => {
          const b = w.pts[i+1];
          return b && a.y === m.y && b.y === m.y && Math.min(a.x,b.x)*G < cx-tw/2-9/z && Math.max(a.x,b.x)*G > cx+tw/2+9/z;
        }))) continue;
        roundRect(ctx, cx - tw / 2, cy - th / 2, tw, th, th / 4);
        ctx.fillStyle = this.pal.paper;
        ctx.fill();
        ctx.lineWidth = Math.max(1, 1.2 / z);
        ctx.strokeStyle = color;
        ctx.stroke();
        ctx.fillStyle = w.mismatch ? this.pal.err : color === this.pal.bus ? this.pal.bus : this.pal.text;
        ctx.fillText(text, cx, cy + 0.5);
      }
    }
  }

  /** Tag sleeves: a casing in the tag colour, a little wider than the wire, near each end. */
  private drawSleeves(ctx: CanvasRenderingContext2D, wires: WireInfo[], val: (w: WireInfo) => { v: number; u: number }) {
    const z = this.cam.zoom;
    const rim = Math.max(1.4, 1.4 / z);
    ctx.save();
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";
    for (const w of wires) {
      if (!w.wire.tag) continue;
      const { v, u } = val(w);
      ctx.strokeStyle = this.pal.tags[w.wire.tag];
      ctx.lineWidth = this.wireWidth(w, w.width === 1 && !u && v === 1) + rim * 2;
      ctx.stroke(sleevePath(w));
    }
    ctx.restore();
  }

  /** Name markers: a small paper tag on the wire, rimmed in the tag colour, upright text. */
  private drawMarkers(ctx: CanvasRenderingContext2D, scene: Scene, wires: WireInfo[]) {
    if (this.cam.zoom < MARKER_MIN_ZOOM) return;
    const font = `500 ${MARKER_FONT}px JetBrains Mono, ui-monospace, Menlo, monospace`;
    ctx.save();
    ctx.font = font;
    const overview=this.cam.zoom<1.25;
    const markers = sceneMarkers(scene, (text) => ctx.measureText(text).width,overview);
    if(overview)ctx.font=font.replace(MARKER_FONT+"px",MARKER_FONT*2+"px");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const z = this.cam.zoom;
    for (const w of wires) {
      const m = markers.get(w.wire.id);
      if (!m) continue;
      const rim = w.wire.tag ? this.pal.tags[w.wire.tag] : this.pal.markerRim;
      for (const spot of m.spots) {
        roundRect(ctx, spot.x - m.w / 2, spot.y - m.h / 2, m.w, m.h, overview?8:3);
        ctx.fillStyle = this.pal.paper;
        ctx.fill();
        ctx.lineWidth = Math.max(1, 1 / z);
        ctx.strokeStyle = rim;
        ctx.globalAlpha = w.wire.tag ? 1 : .48;
        ctx.stroke();
        ctx.globalAlpha = 1;
        // Place the flow cue inside a named marker. Feedback wires often run
        // right to left even when both terminal stubs point to the right.
        if (overview) {
          const i = w.cum.findIndex(distance => distance >= spot.s);
          const a = w.px[i-1], b = w.px[i];
          if (a && b) {
            ctx.save();
            ctx.translate(spot.x - m.w/2 + m.h*.58,spot.y);
            ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
            ctx.beginPath();
            ctx.moveTo(-6,0);ctx.lineTo(6,0);
            ctx.moveTo(1,-5);ctx.lineTo(6,0);ctx.lineTo(1,5);
            ctx.lineWidth=1.9;
            ctx.strokeStyle=w.width>1?this.pal.bus:this.pal.text;
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.fillStyle = this.pal.text;
        ctx.fillText(m.text, spot.x + (overview ? m.h/2 : 0), spot.y + 0.4);
      }
    }
    ctx.restore();
  }

  /** Junction dots where a signal branches, and little hops where two different signals cross. */
  private drawJoins(ctx: CanvasRenderingContext2D, scene: Scene, val: (w: WireInfo) => { v: number; u: number }, r: Rect) {
    const inside = (x: number, y: number) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
    const look = (id: string) => {
      const w = scene.wireById.get(id);
      if (!w || id === this.hiddenWire || (this.focusWires && !this.focusWires.has(id) && !w.mismatch)) return null;
      const { v, u } = val(w);
      const bus = w.width > 1;
      const high = !bus && !u && v === 1;
      return { color: this.color(w, v, u), width: this.wireWidth(w, high), bus };
    };
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Horizontal stays level. Vertical passes underneath and returns on the far side.
    // The same rule lifts the horizontal cable over the vertical one in 3D.
    if (!this.factory) this.drawUnderpasses(ctx, scene, look, inside);
    // A fan-out's original junction may belong to a now-muted branch.
    // Only draw dots where the highlighted branches actually meet.
    const joins = this.focusWires ? focusedJunctions(scene, this.focusWires) : scene.junctions;
    for (const j of joins) {
      if (!inside(j.x, j.y) || scene.forks.has(nodeKey(j.x, j.y))) continue;
      const l = look(j.wire);
      if (!l) continue;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      // A dot clearly wider than the wire: about twice its thickness, never smaller than a pin.
      ctx.arc(j.x * G, j.y * G, junctionDotRadius(l.width, this.cam.zoom), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Cut the lower track once, then lay each upper wire across it. */
  private drawUnderpasses(
    ctx: CanvasRenderingContext2D,
    scene: Scene,
    look: (id: string) => { color: string; width: number; bus: boolean } | null,
    inside: (x: number, y: number) => boolean,
  ) {
    if (!scene.hops.length) return;
    const z = this.cam.zoom;
    const holes = new Path2D();
    const decks = new Map<WireInfo, Path2D>();
    const seen = new Set<string>();
    const spans: Tunnel[] = [];
    for (const hop of scene.hops) {
      if (!inside(hop.x, hop.y)) continue;
      const key = hop.x + "," + hop.y;
      if (seen.has(key)) continue;
      const top = scene.wireById.get(hop.over),
        under = look(hop.under),
        l = top && look(hop.over);
      if (!top || !under || !l) continue;
      seen.add(key);
      const x = hop.x * G,
        y = hop.y * G;
      const bottom = scene.wireById.get(hop.under)!;
      const { left, width, depth: core } = crossingCut(x, l.width, under.width, bottom.clock, this.cam, this.dpr);
      const active = hop.under === this.hover || this.selection.has(hop.under);
      // Leave space for a lip on either side. On dense overview maps keep
      // just the separation between signals instead of a row of tiny icons.
      const span = z >= 0.64 || (active && z >= 0.48)
        ? fitTunnel(bottom.px, x, y, core, z, scene.junctions)
        : null;
      if (span) {
        spans.push({
          x,
          left,
          width,
          ...span,
          radius: under.width / 2,
          color: under.color,
          wire: hop.under,
          active,
        });
      } else holes.rect(left, y - core, width, core * 2);
      const deck = decks.get(top) ?? new Path2D();
      deck.rect(left, y - core, width, core * 2);
      decks.set(top, deck);
      if (seen.size >= 4000) break;
    }
    if (!decks.size) return;
    const tunnels = groupTunnels(spans, z, scene.wireById, scene.junctions);
    for (const t of tunnels) {
      holes.rect(t.left, t.top, t.width, t.bottom - t.top);
    }
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.fill(holes);
    ctx.restore();
    // Draw a single continuous recessed track beneath all the surface
    // wires. Multiplying the opacity per crossing creates visible bands.
    ctx.save();
    for (const t of tunnels) {
      ctx.globalAlpha = t.active ? 0.32 : 0.23;
      ctx.fillStyle = t.color;
      ctx.fillRect(t.x - t.radius, t.top, t.radius * 2, t.bottom - t.top);
    }
    ctx.restore();

    // A wire can be over one signal and under the next. Clipping to the
    // union of all gaps would bring its vertical sections back to the surface.
    for (const [w, deck] of decks) {
      ctx.save();
      ctx.clip(deck);
      const l = look(w.wire.id)!;
      const path = this.path(w);
      ctx.strokeStyle = l.color;
      ctx.lineWidth = l.width;
      ctx.stroke(path);
      if (l.bus && ribbonVisible(w.width, z) && l.color === this.pal.bus) {
        ctx.strokeStyle = RIBBON_CORE;
        ctx.lineWidth = l.width - RIBBON_SHEATH * 2;
        ctx.stroke(path);
        const nets = this.nets,
          net = nets ? nets.wire[w.idx]! : -1;
        const v = net >= 0 && net < this.engine.v.length ? this.engine.v[net]! : 0,
          u = net >= 0 && net < this.engine.u.length ? this.engine.u[net]! : 0;
        ctx.lineWidth = ribbonPitch(w.width) * 0.64;
        this.strands(w).forEach((strand, i) => {
          ctx.strokeStyle =
            (u >>> i) & 1 ? this.pal.x : (v >>> i) & 1 ? this.pal.high : this.pal.low;
          ctx.stroke(strand);
        });
      }
      ctx.restore();
    }
    // The cable covers the near rim and ends just inside the opening.
    // The far rim stays visible on the recessed side of each mouth.
    const depth = tunnelLipDepth(z);
    for (const t of tunnels) {
      const r = t.radius;
      for (const side of [-1, 1]) {
        const y = side < 0 ? t.top : t.bottom;
        ctx.beginPath();
        ctx.ellipse(t.x, y, r + depth * 0.9, depth, 0, 0, Math.PI * 2);
        ctx.fillStyle = this.pal.markerRim;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(t.x, y, r + depth * 0.58, depth * 0.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#202e46";
        ctx.fill();

        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.moveTo(t.x - r, y + side * depth);
        ctx.lineTo(t.x - r, y);
        ctx.quadraticCurveTo(t.x, y - side * depth * 0.5, t.x + r, y);
        ctx.lineTo(t.x + r, y + side * depth);
        ctx.fill();
      }
    }
  }

  /** Conveyor belt beds under the value strokes: rails, dark bed, static slats and a tint on busy belts. */
  private drawBeds(ctx: CanvasRenderingContext2D, vis: WireInfo[], val: (w: WireInfo) => { v: number; u: number }) {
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
    // A belt: a darker rail edge, then a light rubber bed under the value stroke.
    ctx.strokeStyle = BELT_RAIL;
    ctx.lineWidth = 6.6;
    ctx.stroke(single);
    ctx.lineWidth = 10;
    ctx.stroke(bus);
    ctx.strokeStyle = BELT_BED;
    ctx.lineWidth = 5;
    ctx.stroke(single);
    ctx.lineWidth = 8.4;
    ctx.stroke(bus);
    // busy belts glow from inside
    if (nHot) {
      ctx.strokeStyle = this.pal.high;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 5;
      ctx.stroke(hot);
    }
    if (nBusHot) {
      ctx.strokeStyle = this.pal.bus;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 8.4;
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
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.stroke(one);
    ctx.stroke(bus);
    ctx.restore();
  }

  private widthBadge(ctx: CanvasRenderingContext2D, w: WireInfo, color: string) {
    const { x, y, label, horizontal } = busWidthBadge(w);
    const half = busAppearance(w.width).stroke / 2 + 2.5;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(x - half * 0.6, y + half);
      ctx.lineTo(x + half * 0.6, y - half);
    } else {
      ctx.moveTo(x - half, y + half * 0.6);
      ctx.lineTo(x + half, y - half * 0.6);
    }
    ctx.stroke();
    ctx.font = `700 ${BUS_WIDTH_FONT_SIZE}px JetBrains Mono, ui-monospace, Menlo, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // A paper halo keeps the count legible where it meets the grid or a neighbouring wire.
    ctx.lineWidth = 3;
    ctx.strokeStyle = this.pal.canvas;
    ctx.strokeText(label.text, label.x, label.y);
    ctx.fillStyle = color;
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
      ctx.strokeStyle = this.pal.accent;
      for (const [id, t0] of this.pulses) {
        const k = (now - t0) / PULSE_MS;
        const w = this.scene.wireById.get(id);
        if (k >= 1 || !w) {
          this.pulses.delete(id);
          continue;
        }
        ctx.globalAlpha = 0.45 * (1 - k);
        ctx.lineWidth = 5 - 3 * k;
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
          const color = one ? this.pal.high : this.pal.quiet;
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
      ctx.fillStyle = "#1f5f9e";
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
    ctx.fillStyle = one ? "#137a50" : "#b4ab97";
    ctx.fillRect(x - r, y - r + D, r * 2, r * 2);
    ctx.fillStyle = one ? this.pal.high : "#f3efe4";
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (one) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(x - r + 0.7, y - r + 0.6, r * 2 - 1.4, 0.9);
    } else {
      ctx.strokeStyle = "#8a8170";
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
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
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
      const color = a.width > 1 ? this.pal.bus : a.v ? this.pal.high : this.pal.quiet;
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

/** A polyline shifted sideways by `o` (positive = right of travel), mitred at every corner. */
export function offsetPolyline(pts: readonly Vec[], o: number): Vec[] {
  const clean: Vec[] = [];
  for (const p of pts) {
    const last = clean[clean.length - 1];
    if (!last || Math.abs(last.x - p.x) > 1e-6 || Math.abs(last.y - p.y) > 1e-6) clean.push(p);
  }
  if (clean.length < 2 || o === 0) return clean.map((p) => ({ x: p.x, y: p.y }));
  const normal = (a: Vec, b: Vec) => {
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  };
  return clean.map((p, i) => {
    const n0 = i > 0 ? normal(clean[i - 1]!, p) : null;
    const n1 = i < clean.length - 1 ? normal(p, clean[i + 1]!) : null;
    if (!n0 || !n1) {
      const n = (n0 ?? n1)!;
      return { x: p.x + n.x * o, y: p.y + n.y * o };
    }
    const k = 1 + n0.x * n1.x + n0.y * n1.y;
    if (k < 0.2) return { x: p.x + n1.x * o, y: p.y + n1.y * o };
    return { x: p.x + ((n0.x + n1.x) / k) * o, y: p.y + ((n0.y + n1.y) / k) * o };
  });
}

/** A junction node: clearly wider than the wires that meet in it (bus included), the only dot on the board. */
export function junctionDotRadius(wireWidth: number, zoom: number) {
  return Math.max(3 * Math.min(1, WIRE_SCREEN_ZOOM / zoom), wireWidth * 0.75 + 1.4);
}

/** Sample every sharp corner of a polyline as a quarter arc of radius `r` (like roundedPath). */
export function roundCorners(points: readonly Vec[], r: number, steps = 6, square: readonly Vec[] = []): Vec[] {
  if (points.length < 3) return points.map((p) => ({ x: p.x, y: p.y }));
  const out: Vec[] = [{ x: points[0]!.x, y: points[0]!.y }];
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1]!, p1 = points[i]!, p2 = points[i + 1]!;
    const l1 = Math.hypot(p1.x - p0.x, p1.y - p0.y), l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const k = square.some((q) => Math.abs(q.x - p1.x) < 1e-6 && Math.abs(q.y - p1.y) < 1e-6) ? 0 : Math.min(r, l1 / 2, l2 / 2);
    if (k < 0.2 || !l1 || !l2) {
      out.push({ x: p1.x, y: p1.y });
      continue;
    }
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * k, y: p1.y - ((p1.y - p0.y) / l1) * k };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * k, y: p1.y + ((p2.y - p1.y) / l2) * k };
    // Quadratic Bézier through the corner, the same curve as the SVG path's Q command.
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      out.push({ x: u * u * a.x + 2 * u * t * p1.x + t * t * b.x, y: u * u * a.y + 2 * u * t * p1.y + t * t * b.y });
    }
  }
  const last = points[points.length - 1]!;
  out.push({ x: last.x, y: last.y });
  return out;
}
