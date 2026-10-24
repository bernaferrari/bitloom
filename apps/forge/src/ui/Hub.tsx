import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { tx } from "../i18n";
import {
  ORDERS,
  TINY_OPS,
  lanesFor,
  orderById,
  program,
  completeHubOrder,
  creditHubDeliveries,
  readHub,
  throughputChallengeEligible,
  writeHub,
  type Order,
} from "../game/hub";
import {
  endlessOrder,
  extraLanes,
  factory,
  mysteryTable,
  produce,
  readFactory,
  recordLine,
  setRetool,
  speedFactor,
  writeFactory,
} from "../game/factory";
import {
  CLK_ID,
  HubSim,
  inId,
  laneCone,
  laneCost,
  outId,
  tickMs,
  type LaneStatus,
} from "../game/hubsim";
import {
  HUB_INPUT_X as X_IN,
  HUB_OUTPUT_X as X_OUT,
  dieRect,
  laneHeight,
  laneTop,
  workshopLaneFits,
} from "../game/workshopLayout";
import {
  validateWorkshopOrder,
  workshopValidator,
  type WorkshopValidation,
} from "../game/workshopValidation";
import { clearWorkshopLanes, removeWidthIssues, workshopWidthIssues } from "../game/hubRepair";
import { startExperiment } from "../state/experiments";
import { blueprintCost, blueprintFor, instantiate, type Blueprint } from "../game/blueprints";
import { clearGhost, dies, ghost } from "../game/ghost";
import { INSIGHTS, dismissInsight, insightStore, reveal } from "../game/insights";
import { tx as txt } from "../i18n";
import { unlockedParts } from "../game/research";
import { chipBoundary } from "../model/library";
import { makeChipFromSelection, toast } from "../state/editor";
import { NODES, researchState, useResearchVersion, type ResearchNode } from "../game/research";
import { partGeom } from "../model/library";
import type { Circuit, Part, PinRef, Project, Wire } from "../model/types";
import { activeCircuit, commit, editor, engine, requestFit } from "../state/editor";
import { createStore, uid, useStore } from "../state/store";
const DISPLAY_COLORS = [
  "var(--forge-pixel-black)",
  "var(--forge-pixel-blue)",
  "var(--forge-pixel-green)",
  "var(--forge-pixel-cyan)",
  "var(--forge-pixel-red)",
  "var(--forge-pixel-magenta)",
  "var(--forge-pixel-yellow)",
  "var(--forge-pixel-white)",
];
import { celebrate } from "./Overlays";
import { ObjectivesList, notifyProgress } from "./Objectives";
import { ambient, pluck, sfx } from "./sound";
import { useT } from "./useT";
import { FactoryCard } from "./Factory";
import { showCompletion } from "./OrderComplete";
import { hubLive } from "../game/hubLive";
import { Gallery, ShareBlueprint, type ImportedBlueprint } from "./social";
import { isConfigured } from "../net/api";

/* ---------- Which order is active ---------- */

/** Items a re-tooled line must deliver before its new rate counts. */
export const RETOOL_AMOUNT = 120;

export function currentOrder(): Order | null {
  const st = researchState();
  const f = readFactory();
  const done = new Set(readHub().completed);
  const re = f.retool ? orderById(f.retool) : undefined;
  if (re && done.has(re.id)) return { ...re, amount: RETOOL_AMOUNT };
  const story = ORDERS.find((o) => !done.has(o.id) && st.get(`o-${o.id}`) === "available");
  if (story) return story;
  // after the story: procedurally generated orders, forever
  if (ORDERS.every((o) => done.has(o.id))) return endlessOrder(f.endless + 1);
  return null;
}

/**
 * Before its first order opens, the Workshop has nothing to build: it shows what it is and the one
 * step that opens it (the first unmet requirement of the first order, a puzzle when there is one).
 */
export function workshopUnlock(state = researchState()): { locked: boolean; needs?: ResearchNode } {
  const first = ORDERS[0];
  const node = first ? NODES.find((n) => n.kind === "order" && n.ref === first.id) : undefined;
  if (!node || state.get(node.id) !== "locked" || readHub().completed.length > 0) return { locked: false };
  const unmet = node.deps.map((id) => NODES.find((n) => n.id === id)).filter((n): n is ResearchNode => !!n && state.get(n.id) !== "done");
  return { locked: true, needs: unmet.find((n) => n.kind === "level") ?? unmet[0] };
}

/** Is the Workshop on screen and still waiting for its first order to open? */
export function useWorkshopLocked() {
  const rv = useResearchVersion();
  const workshop = useStore(editor, (s) => !!s.project.workshop);
  return useMemo(() => workshop && workshopUnlock().locked, [workshop, rv]);
}

/** Lanes for the hub: earned by finishing orders, plus any bought with upgrades. */
export function hubLanes() {
  return Math.min(12, lanesFor(readHub().completed.length) + extraLanes());
}

export const isRetool = (o: Order) => readFactory().retool === o.id;

/** The compact HUD and details panel share one captured, cancellable behavior-check action. */
export const productionCheckStore = createStore<{
  request: { project: Project; orderId: string } | null;
  busy: boolean;
}>({ request: null, busy: false });

export function checkCurrentProductionLine() {
  const order = currentOrder();
  if (
    !order ||
    isRetool(order) ||
    order.id.startsWith("endless-") ||
    productionCheckStore.get().busy
  )
    return false;
  productionCheckStore.set({ request: { project: editor.get().project, orderId: order.id } });
  return true;
}

export { dieRect, laneTop };

/** Does everything feeding this lane sit inside its die? */
export function laneFits(o: Order, lane: number, lanes: number) {
  return workshopLaneFits(editor.get().project, o, lane, lanes);
}

/** Make the workshop's locked hub terminals match the current order and lane count. */
export function syncHubParts(o: Order | null, lanes: number, withClock = false) {
  const s = editor.get();
  const c = s.project.circuits[s.project.main]!;
  const want = new Map<string, Part>();
  if (o) {
    if (withClock)
      want.set(CLK_ID, {
        id: CLK_ID,
        kind: "switch",
        x: X_IN,
        y: laneTop(o, 0, lanes) - 4,
        rot: 0,
        props: {},
        label: "CLK",
        locked: true,
      });
    for (let l = 0; l < lanes; l++) {
      const top = laneTop(o, l, lanes);
      o.inputs.forEach((io, i) => {
        const id = inId(l, io.label);
        want.set(id, {
          id,
          kind: io.bits > 1 ? "number" : "switch",
          x: X_IN,
          y: top + i * 3,
          rot: 0,
          props: io.bits > 1 ? { bits: io.bits } : {},
          label: `${io.label}${lanes > 1 ? l + 1 : ""}`,
          locked: true,
        });
      });
      o.outputs.forEach((io, i) => {
        const id = outId(l, io.label);
        want.set(id, {
          id,
          kind: io.bits > 1 ? "probe" : "led",
          x: X_OUT,
          y: top + i * 3,
          rot: 0,
          props: io.bits > 1 ? { bits: io.bits } : {},
          label: `${io.label}${lanes > 1 ? l + 1 : ""}`,
          locked: true,
        });
      });
    }
  }
  const existing = c.parts.filter((p) => p.id.startsWith("hub_"));
  const same =
    existing.length === want.size &&
    existing.every((p) => {
      const w = want.get(p.id);
      return (
        w &&
        w.kind === p.kind &&
        w.x === p.x &&
        w.y === p.y &&
        w.label === p.label &&
        JSON.stringify(w.props) === JSON.stringify(p.props)
      );
    });
  if (same) return;
  const keep = new Set(want.keys());
  const parts = [...c.parts.filter((p) => !p.id.startsWith("hub_")), ...want.values()];
  const ids = new Set(parts.map((p) => p.id));
  const wires = c.wires.filter(
    (w) =>
      ids.has(w.from.part) &&
      ids.has(w.to.part) &&
      (!w.from.part.startsWith("hub_") || keep.has(w.from.part)),
  );
  // Not an undoable edit: the hub owns these terminals.
  editor.set({
    project: {
      ...s.project,
      circuits: { ...s.project.circuits, [c.id]: { ...c, parts, wires } },
      updatedAt: Date.now(),
    },
  });
  requestFit();
}

/* ---------- Auto-wiring (the blueprint feeling) ---------- */

function matchPins(part: Part, o: Order) {
  const g = partGeom(part, editor.get().project);
  const ins = g.pins.filter((p) => p.dir === "in");
  const outs = g.pins.filter((p) => p.dir === "out");
  const pick = (list: typeof ins, label: string, i: number) =>
    list.find((p) => (p.label ?? "").toLowerCase() === label.toLowerCase()) ??
    (list.every(
      (p) =>
        !p.label ||
        !o.inputs.concat(o.outputs).some((io) => io.label.toLowerCase() === p.label!.toLowerCase()),
    )
      ? list[i]
      : undefined);
  return {
    ins: o.inputs.map((io, i) => pick(ins, io.label, i)),
    outs: o.outputs.map((io, i) => pick(outs, io.label, i)),
  };
}

/** Wire a part's pins to one hub lane, matching pin names (A, B, Y…). */
export function wireToLane(partId: string, lane: number, o: Order) {
  const c = activeCircuit();
  const part = c.parts.find((p) => p.id === partId);
  if (!part) return false;
  const m = matchPins(part, o);
  if (m.ins.some((p) => !p) || m.outs.some((p) => !p)) return false;
  const add: Wire[] = [];
  o.inputs.forEach((io, i) =>
    add.push({
      id: uid("w_"),
      from: { part: inId(lane, io.label), pin: "o" },
      to: { part: partId, pin: m.ins[i]!.id },
    }),
  );
  o.outputs.forEach((io, i) =>
    add.push({
      id: uid("w_"),
      from: { part: partId, pin: m.outs[i]!.id },
      to: { part: outId(lane, io.label), pin: "i" },
    }),
  );
  const drivenKey = (r: PinRef) => `${r.part}:${r.pin}`;
  const replaced = new Set(add.map((w) => drivenKey(w.to)));
  commit((cc) => ({
    ...cc,
    wires: [...cc.wires.filter((w) => !replaced.has(drivenKey(w.to))), ...add],
  }));
  return true;
}

function laneConnected(c: Circuit, o: Order, lane: number) {
  return o.outputs.every((io) => c.wires.some((w) => w.to.part === outId(lane, io.label)));
}

/** Remove a lane's wiring and any parts that only served that lane (re-tooling for a new order). */
export function clearLane(lane: number, keep: string) {
  const c = activeCircuit();
  const mine = (id: string) => id.startsWith(`hub_i${lane}_`) || id.startsWith(`hub_o${lane}_`);
  const touched = new Set<string>();
  for (const w of c.wires) {
    if (mine(w.to.part) && !w.from.part.startsWith("hub_")) touched.add(w.from.part);
    if (mine(w.from.part) && !w.to.part.startsWith("hub_")) touched.add(w.to.part);
  }
  touched.delete(keep);
  // only remove parts whose every wire goes to this lane's terminals
  const removable = [...touched].filter((id) =>
    c.wires.every(
      (w) => (w.from.part !== id && w.to.part !== id) || mine(w.from.part) || mine(w.to.part),
    ),
  );
  const gone = new Set(removable);
  commit((cc) => ({
    ...cc,
    parts: cc.parts.filter((p) => !gone.has(p.id)),
    wires: cc.wires.filter(
      (w) =>
        !gone.has(w.from.part) &&
        !gone.has(w.to.part) &&
        !(mine(w.to.part) && w.from.part === keep) &&
        !mine(w.to.part),
    ),
  }));
}

/** Copy the selected part into every empty lane and wire each copy — scale-out in one click.
 *  Lanes listed in `rebuild` (e.g. lanes producing wrong results) are cleared and re-stamped. */
export function replicateAcrossLanes(
  partId: string,
  o: Order,
  lanes: number,
  rebuild: number[] = [],
) {
  for (const l of rebuild) clearLane(l, partId);
  const c = activeCircuit();
  const src = c.parts.find((p) => p.id === partId);
  if (!src) return 0;
  const g = partGeom(src, editor.get().project);
  // Copies form a tidy column between the supply and delivery buildings, one per lane.
  const colX = o.die
    ? dieRect(o, 0, lanes)!.x + Math.max(0, Math.round((o.die.w - g.w) / 2))
    : Math.round((X_IN + 6 + X_OUT) / 2 - g.w / 2);
  const rowY = (l: number) =>
    o.die
      ? dieRect(o, l, lanes)!.y + Math.max(0, Math.round((o.die.h - g.h) / 2))
      : laneTop(o, l, lanes) + Math.round((laneHeight(o) - 3 - g.h) / 2);
  let placed = 0;
  const wiredTo = c.wires.find((w) => w.from.part === partId && w.to.part.startsWith("hub_o"));
  if (wiredTo) {
    // already serving a lane: tidy it into that lane's slot (inside the die, if any)
    const lane = Number(wiredTo.to.part.match(/^hub_o(\d+)_/)?.[1] ?? 0);
    commit((cc) => ({
      ...cc,
      parts: cc.parts.map((p) => (p.id === partId ? { ...p, x: colX, y: rowY(lane) } : p)),
    }));
  } else {
    const lane = [...Array(lanes).keys()].find((l) => !laneConnected(activeCircuit(), o, l));
    if (lane !== undefined) {
      commit((cc) => ({
        ...cc,
        parts: cc.parts.map((p) => (p.id === partId ? { ...p, x: colX, y: rowY(lane) } : p)),
      }));
      if (wireToLane(partId, lane, o)) placed++;
    }
  }
  for (let l = 0; l < lanes; l++) {
    if (laneConnected(activeCircuit(), o, l)) continue;
    const id = uid("n_");
    commit((cc) => ({
      ...cc,
      parts: [...cc.parts, { ...src, id, x: colX, y: rowY(l), locked: false }],
    }));
    if (wireToLane(id, l, o)) placed++;
  }
  return placed;
}

/* ---------- The running factory ---------- */

/* ---------- Design records (personal bests) ---------- */

/** An empty project, so par comes from the reference recipe and never from your own chips. */
const PAR_PROJECT = {
  id: "par",
  name: "par",
  main: "m",
  circuits: { m: { id: "m", name: "m", parts: [], wires: [], notes: [] } },
  updatedAt: 0,
} as Project;

const REC_KEY = "forge:hub:records";
export interface DesignRecord {
  gatesPerLane: number;
  critical: number;
  lanes: number;
  at: number;
}
export function readRecords(): Record<string, DesignRecord> {
  try {
    return JSON.parse(localStorage.getItem(REC_KEY) ?? "{}");
  } catch {
    return {};
  }
}
/** Score: lower is better. Area × delay, the classic hardware efficiency metric. */
export const designScore = (gates: number, critical: number) => Math.max(1, gates) * (critical + 1);

/** Your design = your best working lane, measured on just the parts that feed it. */
function liveDesign(lanes: number, status: LaneStatus[]) {
  const project = editor.get().project;
  const c = project.circuits[project.main]!;
  const lanesToMeasure = [...Array(lanes).keys()].filter((l) =>
    status.length ? status[l] === "ok" : c.wires.some((w) => w.to.part.startsWith(`hub_o${l}_`)),
  );
  let best: { gatesPerLane: number; critical: number } | null = null;
  for (const l of lanesToMeasure) {
    const cost = laneCost(project, l);
    const d = { gatesPerLane: cost.gates, critical: cost.critical };
    if (
      !best ||
      designScore(d.gatesPerLane, d.critical) < designScore(best.gatesPerLane, best.critical)
    )
      best = d;
  }
  return best ?? { gatesPerLane: 0, critical: 0 };
}

function recordDesign(o: Order, lanes: number, status: LaneStatus[] = []) {
  const d = liveDesign(lanes, status);
  const all = readRecords();
  const prev = all[o.id];
  if (
    !prev ||
    designScore(d.gatesPerLane, d.critical) < designScore(prev.gatesPerLane, prev.critical)
  ) {
    all[o.id] = { ...d, lanes, at: Date.now() };
    try {
      localStorage.setItem(REC_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }
}

/** Correctness completion and actual stock are separate; both routes keep the same ceremony. */
function finishWorkshopOrder(
  order: Order,
  lanes: number,
  status: LaneStatus[],
  rate: number,
  seconds: number,
) {
  const progress = readHub();
  if (progress.completed.includes(order.id)) return;
  const endless = order.id.startsWith("endless-");
  writeHub(completeHubOrder(progress, order.id));
  const mine = liveDesign(lanes, status);
  const workingLanes = status.flatMap((state, lane) => (state === "ok" ? [lane] : []));
  const parBp = blueprintFor(order, PAR_PROJECT, unlockedParts());
  showCompletion({
    orderId: order.id,
    seconds,
    gatesPerLane: mine.gatesPerLane,
    critical: mine.critical,
    rate,
    lanes: workingLanes.length,
    workingLanes,
    par: parBp
      ? (({ gates, critical }) => ({ gates, critical }))(blueprintCost(parBp, order, PAR_PROJECT))
      : null,
  });
  recordDesign(order, lanes, status);
  recordLine(order.id, rate);
  if (endless) writeFactory({ endless: readFactory().endless + 1 });
  else reveal(`order:${order.id}`);
  reveal("mech:lines");
  sfx("success");
  celebrate();
  notifyProgress();
}

/* ---------- Blueprint building ---------- */

function blueprintColumn(o: Order, lanes: number, bp: Blueprint, lane: number) {
  const minDy = Math.min(0, ...bp.parts.map((p) => p.dy));
  const maxDx = Math.max(0, ...bp.parts.map((p) => p.dx));
  const d = dieRect(o, lane, lanes);
  if (d) return { x: d.x + 1, y: d.y + 1 - minDy };
  return {
    x: Math.round((X_IN + 6 + X_OUT) / 2 - maxDx / 2 - 3),
    y: laneTop(o, lane, lanes) - minDy + 1,
  };
}

export function ghostFor(o: Order, lanes: number, bp: Blueprint, lanesToFill: number[]) {
  const parts: Part[] = [];
  const wires: Wire[] = [];
  for (const l of lanesToFill) {
    const pos = blueprintColumn(o, lanes, bp, l);
    const inst = instantiate(bp, l, pos.x, pos.y, "ghost_");
    parts.push(...inst.parts);
    wires.push(...inst.wires);
  }
  return { parts, wires };
}

/**
 * Leftovers attached to a lane: parts connected (through other parts) to the lane's terminals
 * that don't feed any lane's outputs — e.g. an old design after the order changed.
 */
export function laneLeftovers(lane: number, lanes: number) {
  const project = editor.get().project;
  const c = project.circuits[project.main]!;
  const used = new Set<string>();
  for (let l = 0; l < lanes; l++) for (const id of laneCone(project, l)) used.add(id);
  const adj = new Map<string, string[]>();
  const link = (a: string, b: string) => adj.set(a, [...(adj.get(a) ?? []), b]);
  for (const w of c.wires) {
    link(w.from.part, w.to.part);
    link(w.to.part, w.from.part);
  }
  const mine = (id: string) => id.startsWith(`hub_i${lane}_`) || id.startsWith(`hub_o${lane}_`);
  const seen = new Set<string>();
  const stack = c.parts.filter((p) => mine(p.id)).flatMap((p) => adj.get(p.id) ?? []);
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id) || id.startsWith("hub_") || used.has(id)) continue;
    seen.add(id);
    stack.push(...(adj.get(id) ?? []));
  }
  const locked = new Set(c.parts.filter((p) => p.locked).map((p) => p.id));
  return [...seen].filter((id) => !locked.has(id));
}

export function buildBlueprint(o: Order, lanes: number, bp: Blueprint, lanesToFill: number[]) {
  for (const l of lanesToFill) clearLane(l, "");
  const gone = new Set(lanesToFill.flatMap((l) => laneLeftovers(l, lanes)));
  if (gone.size)
    commit((c) => ({
      ...c,
      parts: c.parts.filter((p) => !gone.has(p.id)),
      wires: c.wires.filter((w) => !gone.has(w.from.part) && !gone.has(w.to.part)),
    }));
  let n = 0;
  for (const l of lanesToFill) {
    const pos = blueprintColumn(o, lanes, bp, l);
    const inst = instantiate(bp, l, pos.x, pos.y, `bp${Date.now().toString(36)}_`);
    commit((c) => ({
      ...c,
      parts: [...c.parts, ...inst.parts],
      wires: [
        ...c.wires.filter(
          (w) => !inst.wires.some((x) => x.to.part === w.to.part && x.to.pin === w.to.pin),
        ),
        ...inst.wires,
      ],
    }));
    n++;
  }
  return n;
}

/** Whether one click may build this blueprint: your own chip, or an order you already finished. */
export function canAutoBuild(order: Order, bp: Blueprint | null) {
  return !!bp && (bp.source === "chip" || readHub().completed.includes(order.id));
}

export type WorkshopRepair = "rebuild" | "clear" | "wires";

/**
 * Fix lanes wired for an older order (e.g. 4-bit supply into 1-bit gates) in one undoable edit.
 * "wires" removes only the wires that do not fit; "clear" empties the broken lanes; "rebuild"
 * clears them and builds the blueprint there. Healthy lanes and hub terminals are never touched.
 */
export function repairWorkshop(mode: WorkshopRepair, order: Order, lanes: number) {
  const project = editor.get().project;
  const report = workshopWidthIssues(project, lanes);
  if (!report.issues.length) return null;
  const bp = mode === "rebuild" ? blueprintFor(order, project, unlockedParts()) : null;
  if (mode === "rebuild" && !canAutoBuild(order, bp)) return null;
  const prefix = `bp${Date.now().toString(36)}_`;
  const loose = { ...report, issues: report.issues.filter((issue) => issue.lane === null) };
  commit(
    (c) => {
      if (mode === "wires") return removeWidthIssues(c, report);
      let next = removeWidthIssues(clearWorkshopLanes(c, report.lanes, lanes), loose);
      if (bp)
        for (const lane of report.lanes) {
          const pos = blueprintColumn(order, lanes, bp, lane);
          const inst = instantiate(bp, lane, pos.x, pos.y, prefix);
          next = {
            ...next,
            parts: [...next.parts, ...inst.parts],
            wires: [
              ...next.wires.filter(
                (w) => !inst.wires.some((x) => x.to.part === w.to.part && x.to.pin === w.to.pin),
              ),
              ...inst.wires,
            ],
          };
        }
      return next;
    },
    { selection: [] },
  );
  return { lanes: report.lanes.length, wires: report.issues.length };
}

/** The blueprint ghost on the floor; the order card and the details panel share one switch. */
export const hubGhostStore = createStore<{ show: boolean }>({ show: false });

/** Package a multi-part selection as a reusable chip whose pins are named like the hub (A, B → Y). */
export function packageSelection(o: Order) {
  const name = `${o.symbol} unit`;
  const chipId = makeChipFromSelection(name);
  if (!chipId) return null;
  const s = editor.get();
  const chip = s.project.circuits[chipId]!;
  const strip = (label?: string) => (label ? label.replace(/^([A-Za-z]+)\d+$/, "$1") : label);
  const renamed = {
    ...chip,
    parts: chip.parts.map((p) =>
      chipBoundary(chip)
        .inputs.concat(chipBoundary(chip).outputs)
        .some((b) => b.partId === p.id)
        ? { ...p, label: strip(p.label) }
        : p,
    ),
  };
  editor.set({ project: { ...s.project, circuits: { ...s.project.circuits, [chipId]: renamed } } });
  return chipId;
}

/** Whether the hub offers a clock terminal: unlocked once you've built a flip-flop. */
export function hubHasClock() {
  return researchState().get("lv-flipflop") === "done";
}

function useHubController(order: Order | null, lanes: number, withClock: boolean) {
  const running = useStore(editor, (s) => s.running);
  const project = useStore(editor, (s) => s.project);
  const [status, setStatus] = useState<LaneStatus[]>([]);
  const [hub, setHub] = useState(readHub);
  const [rate, setRate] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const recent = useRef<number[]>([]);
  const sim = useRef<HubSim | null>(null);
  const frame = useRef(new Uint8Array(256));
  const painted = useRef(new Set<number>());
  // Your slowest connected lane sets how fast the hub can tick (leftover experiments don't count).
  const critical = useMemo(() => {
    const c = project.circuits[project.main];
    if (!c) return 0;
    let worst = 0;
    for (let l = 0; l < lanes; l++)
      if (c.wires.some((w) => w.to.part.startsWith(`hub_o${l}_`)))
        worst = Math.max(worst, laneCost(project, l).critical);
    return worst;
  }, [project, lanes]);
  const speedUps = useStore(
    factory,
    (f) => f.upgrades.filter((u) => u.startsWith("up-speed")).length,
  );
  const period = tickMs(critical) * speedFactor();
  const session = useRef(0);
  const startedAt = useRef(performance.now());
  void speedUps;

  useEffect(() => {
    // Between orders keep the old terminals so your factory stays wired up.
    if (order) syncHubParts(order, lanes, withClock);
  }, [order, lanes, withClock]);

  useEffect(() => {
    dies.set({
      rects: order?.die
        ? Array.from({ length: lanes }, (_, l) => ({
            ...dieRect(order, l, lanes)!,
            lane: l,
            fits: true,
          }))
        : [],
    });
    return () => dies.set({ rects: [] });
  }, [order?.id, lanes]);

  useEffect(() => {
    sim.current = order ? new HubSim(order, lanes) : null;
    frame.current = new Uint8Array(256);
    painted.current = new Set();
    session.current = 0;
    startedAt.current = performance.now();
    recent.current = [];
    setStatus([]);
    setRate(0);
    setHistory([]);
  }, [order?.id, lanes]);

  // Finished lines keep producing in the background while the factory runs.
  const hasLines = useStore(factory, (f) => Object.keys(f.lines).length > 0);
  useEffect(() => {
    if (!running || !hasLines) return;
    let last = performance.now();
    const iv = setInterval(() => {
      const now = performance.now();
      const made = produce(Math.min(5, (now - last) / 1000));
      last = now;
      if (Object.keys(made).length) setHub(readHub());
    }, 1000);
    return () => clearInterval(iv);
  }, [running, hasLines]);

  const soundOn = useStore(editor, (st) => st.sound);
  useEffect(() => {
    ambient(running && soundOn);
    return () => ambient(false);
  }, [running, soundOn]);

  useEffect(() => {
    if (!order || !running) {
      setStatus([]);
      return;
    }
    const iv = setInterval(() => {
      const s = sim.current;
      if (!s) return;
      const c = activeCircuit();
      const linked = Array.from({ length: lanes }, (_, l) => laneConnected(c, order, l));
      const fits = Array.from({ length: lanes }, (_, l) => !linked[l] || laneFits(order, l, lanes));
      const connected = linked.map((x, l) => x && fits[l]!);
      const hasClock = withClock && c.wires.some((w) => w.from.part === CLK_ID);
      const r = s.tick(engine, connected, hasClock);
      fits.forEach((f, l) => {
        if (!f) r.status[l] = "big";
      });
      if (order.die)
        dies.set({
          rects: Array.from({ length: lanes }, (_, l) => ({
            ...dieRect(order, l, lanes)!,
            lane: l,
            fits: fits[l]!,
          })),
        });
      setStatus(r.status);
      if (r.status.some((st2, i) => st2 === "ok" && (s.lanes[i]?.latency ?? 0) > 0))
        reveal("mech:pipeline");
      let good = 0;
      for (const d of r.delivered) {
        if (order.scan) {
          if (painted.current.has(d.k)) continue;
          painted.current.add(d.k);
          frame.current[d.k] = d.got[0]! & 7;
        }
        good++;
      }
      const now = performance.now();
      recent.current.push(...Array(good).fill(now));
      recent.current = recent.current.filter((t) => now - t < 2000);
      const r2 = Math.min(recent.current.length / 2, (lanes * 1000) / period);
      setRate(r2);
      setHistory((h) => [...h.slice(-59), r2]);
      if (good) {
        const h = creditHubDeliveries(readHub(), order.id, good);
        session.current += good;
        if (isRetool(order) && session.current >= order.amount) {
          // re-tooled line: keep the faster rate, then go back to the story
          writeHub(h);
          const better = recordLine(order.id, r2);
          recordDesign(order, lanes, r.status);
          setRetool(null);
          toast(
            better ? `${txt(order.title, editor.get().locale)}: ${r2.toFixed(1)}/s` : "✓",
            "ok",
          );
          sfx("success");
          if (better) celebrate();
          notifyProgress();
        } else if (h.delivered[order.id]! >= order.amount && !h.completed.includes(order.id)) {
          writeHub(h);
          finishWorkshopOrder(
            order,
            lanes,
            r.status,
            r2,
            (performance.now() - startedAt.current) / 1000,
          );
        } else {
          writeHub(h);
          pluck(r.delivered[0]?.lane ?? 0);
        }
        setHub(readHub());
      }
      const h2 = readHub();
      hubLive.set((st) => ({
        orderId: order.id,
        status: r.status,
        rate: r2,
        progress: Math.min(
          order.amount,
          isRetool(order) ? session.current : (h2.delivered[order.id] ?? 0),
        ),
        seq: st.seq + 1,
        lanesDelivered: r.delivered.map((d) => d.lane),
      }));
    }, period);
    return () => clearInterval(iv);
  }, [order, lanes, running, period, withClock]);

  return {
    status,
    hub,
    rate,
    frame: frame.current,
    painted: painted.current,
    critical,
    period,
    sim: sim.current,
    history,
    session: session.current,
    seconds: () => (performance.now() - startedAt.current) / 1000,
    refreshProgress: () => setHub(readHub()),
  };
}

/* ---------- Community ---------- */

/** Modals live on <body>: the hub panel's backdrop blur would trap fixed positioning. */
function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return createPortal(
    <div className="hub-modal" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>,
    document.body,
  );
}

/** Add a downloaded design's chips to your project; the hub then offers it as a blueprint. */
function importBlueprint(bp: ImportedBlueprint) {
  const s = editor.get();
  editor.set({
    project: {
      ...s.project,
      circuits: { ...s.project.circuits, ...bp.circuits },
      updatedAt: Date.now(),
    },
  });
  toast(bp.title, "ok");
  sfx("unlock");
}

/* ---------- HUD ---------- */

export function HubPanel() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const selection = useStore(editor, (s) => s.selection);
  const running = useStore(editor, (s) => s.running);
  const rv = useResearchVersion();
  const completedCount = readHub().completed.length;
  const fkey = useStore(factory, (f) => `${f.endless}|${f.retool}|${f.upgrades.length}`);
  const order = useMemo(() => currentOrder(), [completedCount, rv, fkey]);
  const lanes = useMemo(() => hubLanes(), [completedCount, fkey]);
  const withClock = useMemo(() => hubHasClock(), [rv]);
  const {
    status,
    hub,
    rate,
    frame,
    painted,
    critical,
    period,
    sim,
    history,
    session,
    seconds,
    refreshProgress,
  } = useHubController(order, lanes, withClock);
  const project = useStore(editor, (st) => st.project);
  const checking = useStore(productionCheckStore, (state) => state.busy);
  const checkRequest = useStore(productionCheckStore, (state) => state.request);
  const setChecking = (busy: boolean) => productionCheckStore.set({ busy });
  const [checkFailed, setCheckFailed] = useState(false);
  const [experimentError, setExperimentError] = useState<string | null>(null);
  const pendingCheck = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    setChecking(false);
    setCheckFailed(false);
    setExperimentError(null);
    return () => {
      if (pendingCheck.current !== null) clearTimeout(pendingCheck.current);
      pendingCheck.current = null;
      productionCheckStore.set({ request: null, busy: false });
    };
  }, [order?.id, project]);
  const requestCheck = (onPassed: (report: WorkshopValidation, source: Project) => void) => {
    if (!order || checking) return;
    const captured = project;
    const capturedOrder = order;
    setChecking(true);
    setCheckFailed(false);
    setExperimentError(null);
    // Let the pressed/loading state paint before the bounded simulation begins.
    pendingCheck.current = setTimeout(() => {
      pendingCheck.current = null;
      if (editor.get().project !== captured || currentOrder()?.id !== capturedOrder.id) {
        setChecking(false);
        return;
      }
      const report = validateWorkshopOrder(captured, capturedOrder, {
        speedMultiplier: speedFactor(),
      });
      setChecking(false);
      if (report.pass) onPassed(report, captured);
      else setCheckFailed(true);
    }, 0);
  };
  useEffect(() => {
    if (!checkRequest) return;
    productionCheckStore.set({ request: null });
    if (!order || checkRequest.project !== project || checkRequest.orderId !== order.id) return;
    requestCheck((report) => {
      const checkedStatus = Array.from({ length: lanes }, (_, lane): LaneStatus =>
        report.workingLanes.includes(lane) ? "ok" : "idle",
      );
      finishWorkshopOrder(order, lanes, checkedStatus, report.rate, seconds());
      refreshProgress();
    });
  }, [checkRequest]);
  const bp = useMemo(
    () => (order ? blueprintFor(order, project, unlockedParts()) : null),
    [order, project, rv],
  );
  const par = useMemo(() => (order && bp ? blueprintCost(bp, order, project) : null), [order, bp]);
  // the first orders show the ghost on the floor by default — the same hint as the first level
  const novice = completedCount < 2;
  const showGhost = useStore(hubGhostStore, (st) => st.show);
  const setShowGhost = (show: boolean) => hubGhostStore.set({ show });
  useEffect(() => {
    if (novice) setShowGhost(true);
  }, [order?.id, novice]);
  const speedMatters =
    !!order &&
    (withClock ||
      ORDERS.indexOf(order) >= ORDERS.findIndex((o) => o.id === "add4") ||
      order.id.startsWith("endless-"));
  const todo = status.length
    ? status.map((st, i) => (st === "ok" ? -1 : i)).filter((i) => i >= 0)
    : [...Array(lanes).keys()].filter(
        (l) => !laneConnected(activeCircuit(), order ?? ORDERS[0]!, l),
      );
  useEffect(() => {
    if (showGhost && order && bp && todo.length) ghost.set(ghostFor(order, lanes, bp, todo));
    else clearGhost();
    return () => clearGhost();
  }, [showGhost, order?.id, bp, lanes, todo.join(",")]);
  const multi = selection.length > 1;
  const [open, setOpen] = useState(true);
  const [showFactory, setShowFactory] = useState(false);
  const [social, setSocial] = useState<"gallery" | "share" | null>(null);
  const selPart =
    selection.length === 1
      ? activeCircuit().parts.find((p) => p.id === selection[0] && !p.locked)
      : undefined;

  if (!open)
    return (
      <button className="hub-mini" onClick={() => setOpen(true)}>
        {order
          ? `${Math.min(order.amount, isRetool(order) ? session : (hub.delivered[order.id] ?? 0))}/${order.amount}`
          : "Hub"}
      </button>
    );

  if (!order)
    return (
      <div className="hub">
        <div className="hub-head">
          <span>{t("hub.order")}</span>
          <button className="icon-btn" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>
        <InsightCard />
        <p className="w-note">
          {hub.completed.length >= ORDERS.length ? t("hub.allDone") : t("hub.waiting")}
        </p>
        <div className="hub-total">
          <b>{hub.total.toLocaleString()}</b> {t("hub.lifetime")}
        </div>
        <FactoryCard />
        <ObjectivesList />
      </div>
    );

  const delivered = Math.min(
    order.amount,
    isRetool(order) ? session : (hub.delivered[order.id] ?? 0),
  );
  const pct = (delivered / order.amount) * 100;
  const working = status.filter((s) => s === "ok").length;
  const retooling = isRetool(order);
  const hasConnectedLane = Array.from({ length: lanes }, (_, lane) =>
    laneConnected(project.circuits[project.main]!, order, lane),
  ).some(Boolean);
  const canCheckConcept =
    !retooling && !order.id.startsWith("endless-") && !hub.completed.includes(order.id);
  const mystery = mysteryTable(order);
  return (
    <div className="hub">
      <div className="hub-head">
        <span>
          {retooling
            ? t("fac.retool")
            : order.id.startsWith("endless-")
              ? t("fac.endless", { n: order.id.slice(8) })
              : `${t("hub.order")} ${ORDERS.indexOf(order) + 1}`}
        </span>
        <button className="icon-btn" onClick={() => setOpen(false)}>
          ×
        </button>
      </div>
      <InsightCard />
      <div className="hub-order">
        <div className="hub-symbol">{order.symbol}</div>
        <div>
          <b>{tx(order.title, locale)}</b>
          <span className="mono">
            {order.inputs.map((i) => `${i.label}${i.bits > 1 ? `[${i.bits}]` : ""}`).join(", ")} →{" "}
            {order.outputs.map((i) => `${i.label}${i.bits > 1 ? `[${i.bits}]` : ""}`).join(", ")}
          </span>
          {mystery && (
            <span className="hub-mystery" title={t("fac.mystery")}>
              {mystery.map((y, i) => (
                <i key={i} className={y ? "on" : ""}>
                  {y}
                </i>
              ))}
            </span>
          )}
          {order.die && (
            <span className="hub-die">{t("hub.die", { w: order.die.w, h: order.die.h })}</span>
          )}
        </div>
      </div>
      {retooling && (
        <div className="hub-retool">
          {t("fac.retoolHint", { n: RETOOL_AMOUNT })}
          <button className="btn xs" onClick={() => setRetool(null)}>
            {t("fac.cancel")}
          </button>
        </div>
      )}
      <div className="hub-bar">
        <i
          className="forge-layout-width"
          style={{ "--forge-layout-width": layoutLength(`${pct}%`) } as CSSProperties}
        />
        <span>
          {delivered} / {order.amount}
        </span>
      </div>
      {canCheckConcept && (
        <div className="cs-hub-check">
          <div className="hub-actions">
            <button
              className="btn sm primary"
              disabled={checking || !hasConnectedLane}
              aria-busy={checking}
              title={t("hub.checkLineHelp")}
              onClick={checkCurrentProductionLine}
            >
              {checking ? t("hub.checkingLine") : t("hub.checkLine")}
            </button>
          </div>
          <p className="hub-hint">{t("hub.checkLineHelp")}</p>
        </div>
      )}
      {checkFailed && (
        <p className="hub-hint" role="status">
          {t("hub.checkFailed")}
        </p>
      )}
      {experimentError && (
        <p className="hub-hint" role="alert">
          {t(`experiment.${experimentError}`)}
        </p>
      )}
      <div className="hub-lanes">
        {Array.from({ length: lanes }, (_, l) => (
          <span key={l} className={`hub-lane ${status[l] ?? "idle"}`} title={`Lane ${l + 1}`}>
            {l + 1}
          </span>
        ))}
        <span className="hub-rate">
          <b>{rate.toFixed(1)}</b>/s · {t("hub.max")} {((lanes * 1000) / period).toFixed(1)}/s
        </span>
      </div>
      {/* progressive disclosure: timing appears when speed starts to matter, the graph once there are lanes to compare */}
      {speedMatters && (
        <div className={`hub-speed${critical >= 6 ? " deep" : ""}`} title={t("hub.speedWhy")}>
          {t("hub.critical", { n: critical })} → {Math.round(period)} ms / {t("hub.item")}
        </div>
      )}
      {!!order.minRate && (
        <details className="hub-hint">
          <summary>{t("hub.optionalThroughput", { n: order.minRate })}</summary>
          <p>{t("hub.optionalThroughputHelp", { n: order.minRate })}</p>
          <div className="hub-actions">
            <button
              className="btn sm"
              disabled={checking || !hasConnectedLane}
              title={t("hub.optionalThroughputHelp", { n: order.minRate })}
              onClick={() =>
                requestCheck((report, source) => {
                  if (!throughputChallengeEligible(order, report.workingLanes)) return;
                  reveal("mech:rush");
                  const launched = startExperiment("faster", {
                    label: tx(order.title, locale),
                    sourceProject: source,
                    check: workshopValidator(order.id, report.workingLanes, speedFactor()),
                    targetRate: order.minRate,
                  });
                  if (!launched.ok) setExperimentError(launched.reason);
                })
              }
            >
              {checking ? t("hub.checkingLine") : t("hub.tryThroughput")}
            </button>
          </div>
        </details>
      )}
      {lanes > 1 && <Sparkline values={history} max={(lanes * 1000) / period} />}
      <LaneDiagnosis order={order} sim={sim} status={status} />
      <DesignCard order={order} par={par} lanes={lanes} status={status} />
      {bp && todo.length > 0 && (
        <div className="hub-bp">
          <button
            className={`btn sm${showGhost ? " on" : ""}`}
            aria-pressed={showGhost}
            onClick={() => setShowGhost(!showGhost)}
          >
            {t("hub.blueprint")}: {bp.name}
          </button>
          {/* auto-build only copies what you already know how to make (your chip, or an order you finished) */}
          {canAutoBuild(order, bp) && (
            <button
              className="btn sm primary"
              onClick={() => {
                const n = buildBlueprint(order, lanes, bp, todo);
                setShowGhost(false);
                sfx(n ? "unlock" : "fail");
              }}
            >
              {t("hub.buildIt")} ×{todo.length}
            </button>
          )}
        </div>
      )}
      {isConfigured() && (
        <button className="btn sm" onClick={() => setSocial("gallery")}>
          {t("hub.community")}
        </button>
      )}
      {social === "gallery" && (
        <Modal onClose={() => setSocial(null)}>
          <Gallery order={order.id} onImport={importBlueprint} onClose={() => setSocial(null)} />
        </Modal>
      )}
      {social === "share" && selPart?.kind === "chip" && (
        <Modal onClose={() => setSocial(null)}>
          <ShareBlueprint
            project={project}
            chipId={String(selPart.props.circuit)}
            order={order.id}
            onClose={() => setSocial(null)}
          />
        </Modal>
      )}
      {multi && (
        <button
          className="btn sm"
          onClick={() => {
            const id = packageSelection(order);
            if (id) {
              toast(t("hub.packaged"), "ok");
              reveal("mech:package");
              sfx("unlock");
            }
          }}
        >
          {t("hub.package")}
        </button>
      )}
      {order.feed && sim && <ProgramView sim={sim} ok={status[0] === "ok"} />}
      {order.scan && (
        <div className="hub-frame">
          {Array.from(frame).map((c, i) => (
            <i
              key={i}
              className={painted.has(i) ? "on forge-layout-background" : ""}
              style={
                painted.has(i)
                  ? ({
                      "--forge-layout-background": c
                        ? DISPLAY_COLORS[c]!
                        : "var(--forge-paint-empty-pixel)",
                    } as CSSProperties)
                  : undefined
              }
            />
          ))}
        </div>
      )}
      {!running && <p className="hub-hint">{t("hub.paused")}</p>}
      {running && working === 0 && (
        <p className="hub-hint">{status.includes("warm") ? t("hub.signalsSettling") : t("hub.howTo")}</p>
      )}
      {running && working > 0 && working < lanes && <p className="hub-hint">{t("hub.scale")}</p>}
      {running && working > 0 && !!order.minRate && (
        <p className="hub-hint">{t("hub.productionAccepted")}</p>
      )}
      {running && withClock && critical >= 6 && working > 0 && (
        <p className="hub-hint">{t("hub.pipeline")}</p>
      )}
      {selPart && (
        <div className="hub-actions">
          <button
            className="btn sm"
            onClick={() => {
              const free =
                [...Array(lanes).keys()].find((l) => !laneConnected(activeCircuit(), order, l)) ??
                0;
              if (wireToLane(selPart.id, free, order)) sfx("connect");
              else sfx("fail");
            }}
          >
            {t("hub.wireLane")}
          </button>
          {selPart.kind === "chip" && isConfigured() && (
            <button className="btn sm" onClick={() => setSocial("share")}>
              {t("hub.share")}
            </button>
          )}
          {(lanes > 1 || status.includes("bad")) && (
            <button
              className="btn sm primary"
              onClick={() => {
                const wrong = status.map((st, i) => (st === "bad" ? i : -1)).filter((i) => i >= 0);
                const n = replicateAcrossLanes(selPart.id, order, lanes, wrong);
                sfx(n ? "unlock" : "fail");
                if (n > 1) reveal("mech:replicate");
              }}
            >
              {status.includes("bad") ? t("hub.rebuild") : `${t("hub.replicate")} ×${lanes}`}
            </button>
          )}
        </div>
      )}
      <div className="hub-total">
        <b>{hub.total.toLocaleString()}</b> {t("hub.lifetime")} · {lanes} {t("hub.lanes")}
        <button
          className={`btn xs fac-toggle${showFactory ? " on" : ""}`}
          onClick={() => setShowFactory(!showFactory)}
        >
          {t("fac.title")}
        </button>
      </div>
      {showFactory && <FactoryCard compact />}
      <ObjectivesList />
    </div>
  );
}

/** The CPU order's program memory, with the instruction lane 1 is running highlighted. */
function ProgramView({ sim, ok }: { sim: HubSim; ok: boolean }) {
  const lane = sim.lanes[0]!;
  const rom = program(Math.floor(Math.max(0, lane.session - 1) / 48));
  const pc = lane.session > 0 ? (lane.state[0] ?? 0) : -1;
  return (
    <div className={`hub-prog${ok ? " ok" : ""}`}>
      <div className="hub-prog-head">
        <span>ROM</span>
        <span>
          PC <b>{pc >= 0 ? pc : "–"}</b> · ACC <b>{lane.state[1] ?? 0}</b>
        </span>
      </div>
      <ol>
        {rom.map((w, i) => (
          <li key={i} className={i === pc ? "pc" : ""}>
            <i>{i.toString(16).toUpperCase()}</i>
            <b>{TINY_OPS[w >> 4]}</b>
            <span>{w & 15}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Like a copilot: says exactly what a red lane did wrong, or what a warming lane is doing. */
function LaneDiagnosis({
  order,
  sim,
  status,
}: {
  order: Order;
  sim: HubSim | null;
  status: LaneStatus[];
}) {
  const t = useT();
  if (!sim) return null;
  const big = status.findIndex((s) => s === "big");
  if (big >= 0)
    return (
      <div className="hub-why bad">
        {t("hub.tooBig", { n: big + 1, w: order.die?.w ?? 0, h: order.die?.h ?? 0 })}
      </div>
    );
  const bad = status.findIndex((s) => s === "bad");
  const warm = status.findIndex((s) => s === "warm");
  const piped = sim.lanes
    .map((l, i) => ({ i, lat: l.latency }))
    .filter((x) => status[x.i] === "ok" && (x.lat ?? 0) > 0);
  if (bad >= 0) {
    const lb = sim.lanes[bad]!.lastBad;
    if (!lb) return null;
    const fmt = (vals: number[], ios: { label: string }[]) =>
      ios.map((io, i) => `${io.label}=${vals[i] === -1 ? "?" : vals[i]}`).join(" ");
    return (
      <div className="hub-why bad">
        <b>
          {t("hub.lane")} {bad + 1}:
        </b>{" "}
        {fmt(lb.ins, order.inputs)} → {t("hub.wanted")}{" "}
        <span className="good">{fmt(lb.want, order.outputs)}</span>, {t("hub.got")}{" "}
        <span className="bad-text">{fmt(lb.got, order.outputs)}</span>
        {lb.got.some((g) => g === -1) && <div className="w-note">{t("hub.floating")}</div>}
      </div>
    );
  }
  if (warm >= 0) return <div className="hub-why">{t("hub.signalsSettling")}</div>;
  if (piped.length)
    return (
      <div className="hub-why ok">{t("hub.piped", { n: piped.length, l: piped[0]!.lat! })}</div>
    );
  return null;
}

function Sparkline({ values, max }: { values: number[]; max: number }) {
  if (values.length < 2) return null;
  const W = 276;
  const H = 34;
  const m = Math.max(max, 0.1);
  const pts = values.map((v, i) => `${(i / 59) * W},${H - (v / m) * (H - 4) - 2}`).join(" ");
  return (
    <svg className="hub-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <line x1={0} y1={2} x2={W} y2={2} className="cap" />
      <polyline
        points={`0,${H} ${pts} ${((values.length - 1) / 59) * W},${H}`}
        className="forge-fill"
      />
      <polyline points={pts} className="line" />
    </svg>
  );
}

/** Keep working designs and personal records visible; reference comparisons are an invitation. */
function DesignCard({
  order,
  par,
  lanes,
  status,
}: {
  order: Order;
  par: { gates: number; critical: number } | null;
  lanes: number;
  status: LaneStatus[];
}) {
  const t = useT();
  const working = status.filter((x) => x === "ok").length;
  if (!working && !readRecords()[order.id]) return null;
  const live = liveDesign(lanes, status);
  const rec = readRecords()[order.id];
  return (
    <div className="hub-design">
      {working > 0 && (
        <div>
          {t("hub.yourDesign")}: <b>{live.gatesPerLane}</b> {t("hub.gatesLane")} ·{" "}
          <b>{live.critical}</b> {t("hub.delays")}
        </div>
      )}
      {rec && (
        <div className="w-note">
          {t("hub.best")}: {rec.gatesPerLane} {t("hub.gatesLane")} · {rec.critical}{" "}
          {t("hub.delays")}
        </div>
      )}
      {working > 0 && par && (
        <details className="cs-completion-details">
          <summary>{t("hub.exploreDesignChoices")}</summary>
          <div>
            {t("hub.referenceDesign")}: <b>{par.gates}</b> {t("hub.gatesLane")} ·{" "}
            <b>{par.critical}</b> {t("hub.delays")}
          </div>
          <p className="w-note">{t("hub.designChoicesHelp")}</p>
        </details>
      )}
    </div>
  );
}

/** "You just learned…" — appears after the player has already done the thing. */
function InsightCard() {
  const t = useT();
  const locale = useStore(editor, (st) => st.locale);
  const key = useStore(insightStore, (st) => st.current);
  if (!key) return null;
  const ins = INSIGHTS[key]!;
  return (
    <div className="hub-insight">
      <div>{txt(ins.text, locale)}</div>
      <div className="hub-insight-actions">
        {ins.topic && (
          <button
            className="btn sm ghost"
            onClick={() => {
              dismissInsight();
              editor.set({ screen: "course", courseTopic: ins.topic!, fromCourse: false });
            }}
          >
            {t("hub.learnMore")} →
          </button>
        )}
        <button className="btn sm" onClick={dismissInsight}>
          {t("hub.nice")}
        </button>
      </div>
    </div>
  );
}
