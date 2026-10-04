import * as Y from "yjs";
import { SYSTEM_TRANSACTION_ORIGIN } from "./transactionOrigins";
import {
  createComponentId,
  createJunctionId,
  createWireId,
  type CircuitId,
  type ComponentId,
  type JunctionId,
  type Point,
  type Rotation,
  type WireId,
} from "@signal-foundry/core";

/** Named copper / logic floor (Shapez floors + PCB layers). */
export type CircuitLayer = {
  id: string;
  name: string;
  /** When false, floor is hidden (ghost still optional). */
  visible: boolean;
  locked?: boolean;
  /** Accent for stack UI / wire tint */
  color?: string;
  /**
   * World elevation for this floor (model units).
   * 2D canvas ignores Z today; a future 3D view uses (x, y, z) directly.
   * Default stack spacing is LAYER_Z_SPACING per floor index.
   */
  z?: number;
};

/** Vertical pitch between floors — stable contract for a future 3D camera. */
export const LAYER_Z_SPACING = 100;

export const DEFAULT_LAYERS: readonly CircuitLayer[] = [
  { id: "L0", name: "Logic", visible: true, locked: false, color: "#38bdf8", z: 0 },
  { id: "L1", name: "Control", visible: true, locked: false, color: "#a78bfa", z: LAYER_Z_SPACING },
  { id: "L2", name: "Power", visible: true, locked: false, color: "#fbbf24", z: LAYER_Z_SPACING * 2 },
] as const;

/** Map board (x,y) + layer → 3D-ready point. 2D renderers use x,y only. */
export function worldPoint3(
  x: number,
  y: number,
  layerId: string | undefined,
  layers: readonly CircuitLayer[],
): { x: number; y: number; z: number } {
  const i = Math.max(
    0,
    layers.findIndex((l) => l.id === (layerId ?? "L0")),
  );
  const layer = layers[i] ?? layers[0];
  const z = layer?.z ?? i * LAYER_Z_SPACING;
  return { x, y, z };
}

export type YComponent = {
  id: ComponentId;
  typeId: string;
  x: number;
  y: number;
  rotation: Rotation;
  label: string;
  variant?: string;
  locked?: boolean;
  groupId?: string;
  refCircuitId?: string;
  zIndex?: number;
  /** Source for C-CODE function blocks. */
  code?: string;
  /** Canonical MSB-first 0/1/X/Z source value for packed input components. */
  inputValue?: string;
  /** Floor id — default L0 Logic */
  layerId?: string;
};

export type YWire = {
  id: WireId;
  points: number[];
  start?: WireEndpoint;
  end?: WireEndpoint;
  junctionIds?: JunctionId[];
  busTap?: WireBusTap;
  bitWidth?: number;
  /** Optional net name shown on the wire. */
  label?: string;
  /** Floor id — default L0 Logic */
  layerId?: string;
};

export type WireEndpoint = {
  componentId: ComponentId;
  pinId: string;
  role: "source" | "target" | "inout";
};

export type WireBusTap = {
  sourceWidth: number;
  offset: number;
  width: number;
};

export type YJunction = {
  id: JunctionId;
  x: number;
  y: number;
  wireIds: WireId[];
};

export type CircuitBinding = {
  doc: Y.Doc;
  circuitId: CircuitId;
  name: string;
  components: Y.Map<Y.Map<unknown>>;
  wires: Y.Map<Y.Map<unknown>>;
  junctions: Y.Map<Y.Map<unknown>>;
  groups: Y.Map<Y.Map<unknown>>;
  threads: Y.Map<Y.Map<unknown>>;
  meta: Y.Map<unknown>;
};

type YMapLike = Y.Map<unknown>;

function asMap(v: unknown): YMapLike | null {
  return v instanceof Y.Map ? v : null;
}

export function createCircuitDoc(
  circuitId: CircuitId,
  name = "Main",
  options: { initialize?: boolean } = {},
): CircuitBinding {
  const doc = new Y.Doc();
  const root = doc.getMap("circuit");
  const components = new Y.Map<Y.Map<unknown>>();
  const wires = new Y.Map<Y.Map<unknown>>();
  const junctions = new Y.Map<Y.Map<unknown>>();
  const groups = new Y.Map<Y.Map<unknown>>();
  const threads = new Y.Map<Y.Map<unknown>>();
  const meta = new Y.Map<unknown>();
  // Snapshot readers must apply persisted state before creating root maps.
  // Fresh competing maps can win the Yjs merge and hide the saved circuit.
  if (options.initialize !== false) {
    root.set("id", circuitId);
    root.set("name", name);
    root.set("components", components);
    root.set("wires", wires);
    root.set("junctions", junctions);
    root.set("groups", groups);
    root.set("threads", threads);
    root.set("meta", meta);
  }
  return { doc, circuitId, name, components, wires, junctions, groups, threads, meta };
}

function readBindingMaps(binding: CircuitBinding) {
  // Recover maps if doc was loaded from IDB/update and binding was recreated loosely
  const root = binding.doc.getMap("circuit");
  const comps = asMap(root.get("components")) as Y.Map<Y.Map<unknown>> | null;
  const wires = asMap(root.get("wires")) as Y.Map<Y.Map<unknown>> | null;
  const junctions = asMap(root.get("junctions")) as Y.Map<Y.Map<unknown>> | null;
  const groups = asMap(root.get("groups")) as Y.Map<Y.Map<unknown>> | null;
  const threads = asMap(root.get("threads")) as Y.Map<Y.Map<unknown>> | null;
  const meta = asMap(root.get("meta"));
  if (comps) binding.components = comps;
  if (wires) binding.wires = wires;
  if (junctions) binding.junctions = junctions;
  if (groups) binding.groups = groups;
  if (threads) binding.threads = threads;
  if (meta) binding.meta = meta;
}

export function placeComponent(
  binding: CircuitBinding,
  typeId: string,
  position: Point,
  options: {
    rotation?: Rotation;
    label?: string;
    id?: ComponentId;
    origin?: string;
    variant?: string;
    locked?: boolean;
    groupId?: string;
    refCircuitId?: string;
    zIndex?: number;
    code?: string;
    inputValue?: string;
    layerId?: string;
  } = {},
): ComponentId {
  readBindingMaps(binding);
  const id = options.id ?? (createComponentId() as ComponentId);
  const origin = options.origin ?? "local";
  const z =
    options.zIndex ??
    (() => {
      let max = 0;
      binding.components.forEach((m) => {
        max = Math.max(max, Number(m.get("zIndex") ?? 0));
      });
      return max + 1;
    })();
  binding.doc.transact(() => {
    const m = new Y.Map<unknown>();
    m.set("id", id);
    m.set("typeId", typeId);
    m.set("x", position.x);
    m.set("y", position.y);
    m.set("rotation", options.rotation ?? 0);
    m.set("label", options.label ?? "");
    m.set("variant", options.variant ?? "default");
    m.set("locked", options.locked ?? false);
    m.set("zIndex", z);
    if (options.groupId) m.set("groupId", options.groupId);
    if (options.refCircuitId) m.set("refCircuitId", options.refCircuitId);
    if (options.code != null) m.set("code", options.code);
    if (options.inputValue != null) m.set("inputValue", options.inputValue);
    m.set("layerId", options.layerId ?? "L0");
    binding.components.set(id, m);
  }, origin);
  return id;
}

export function moveComponent(
  binding: CircuitBinding,
  id: ComponentId,
  position: Point,
  origin = "local",
): void {
  readBindingMaps(binding);
  const m = binding.components.get(id);
  if (!m) return;
  binding.doc.transact(() => {
    m.set("x", position.x);
    m.set("y", position.y);
  }, origin);
}

export function deleteComponent(binding: CircuitBinding, id: ComponentId, origin = "local"): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    binding.components.delete(id);
    // Kept external branches become open copper rather than dangling part references.
    binding.wires.forEach((wire) => {
      for (const side of ["start", "end"] as const) {
        const endpoint = wire.get(side) as WireEndpoint | undefined;
        if (endpoint?.componentId === id) wire.delete(side);
      }
    });
    // drop from groups
    binding.groups.forEach((g) => {
      const members = (g.get("memberIds") as string[] | undefined) ?? [];
      if (members.includes(id as string)) {
        g.set(
          "memberIds",
          members.filter((x) => x !== (id as string)),
        );
      }
    });
  }, origin);
}

export function addWire(
  binding: CircuitBinding,
  points: readonly Point[],
  options: {
    id?: WireId;
    origin?: string;
    bitWidth?: number;
    label?: string;
    layerId?: string;
    start?: WireEndpoint;
    end?: WireEndpoint;
    junctionIds?: readonly JunctionId[];
    busTap?: WireBusTap;
  } = {},
): WireId {
  readBindingMaps(binding);
  const id = options.id ?? (createWireId() as WireId);
  const flat = points.flatMap((p) => [p.x, p.y]);
  binding.doc.transact(() => {
    const m = new Y.Map<unknown>();
    m.set("id", id);
    m.set("points", flat);
    if (options.start) m.set("start", { ...options.start });
    if (options.end) m.set("end", { ...options.end });
    if (options.junctionIds?.length) m.set("junctionIds", [...options.junctionIds]);
    if (options.busTap) m.set("busTap", { ...options.busTap });
    if (options.bitWidth) m.set("bitWidth", options.bitWidth);
    if (options.label) m.set("label", options.label);
    m.set("layerId", options.layerId ?? "L0");
    binding.wires.set(id, m);
  }, options.origin ?? "local");
  return id;
}

export function deleteWire(binding: CircuitBinding, id: WireId, origin = "local"): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    binding.wires.delete(id);
    binding.junctions.forEach((junction, junctionId) => {
      const wireIds = (junction.get("wireIds") as WireId[] | undefined) ?? [];
      if (!wireIds.includes(id)) return;
      const retained = wireIds.filter((wireId) => wireId !== id);
      if (retained.length) junction.set("wireIds", retained);
      else deleteJunction(binding, junctionId as JunctionId, origin);
    });
  }, origin);
}

function mapToComponent(m: YMapLike): YComponent {
  const c: YComponent = {
    id: m.get("id") as ComponentId,
    typeId: String(m.get("typeId") ?? ""),
    x: Number(m.get("x") ?? 0),
    y: Number(m.get("y") ?? 0),
    rotation: Number(m.get("rotation") ?? 0) as Rotation,
    label: String(m.get("label") ?? ""),
    variant: String(m.get("variant") ?? "default"),
    locked: Boolean(m.get("locked") ?? false),
    zIndex: Number(m.get("zIndex") ?? 0),
    layerId: m.get("layerId") != null ? String(m.get("layerId")) : "L0",
  };
  const groupId = m.get("groupId") ? String(m.get("groupId")) : undefined;
  if (groupId !== undefined) c.groupId = groupId;
  const refCircuitId = m.get("refCircuitId") ? String(m.get("refCircuitId")) : undefined;
  if (refCircuitId !== undefined) c.refCircuitId = refCircuitId;
  if (m.get("code") != null) c.code = String(m.get("code"));
  if (m.get("inputValue") != null) c.inputValue = String(m.get("inputValue"));
  return c;
}

export function listComponents(binding: CircuitBinding): YComponent[] {
  readBindingMaps(binding);
  const out: YComponent[] = [];
  binding.components.forEach((m) => out.push(mapToComponent(m)));
  return out.sort((a, b) => {
    const z = (a.zIndex ?? 0) - (b.zIndex ?? 0);
    if (z !== 0) return z;
    return (a.id as string).localeCompare(b.id as string);
  });
}

export function listWires(binding: CircuitBinding): YWire[] {
  readBindingMaps(binding);
  const out: YWire[] = [];
  binding.wires.forEach((m) => {
    const points = (m.get("points") as number[] | undefined) ?? [];
    const w: YWire = {
      id: m.get("id") as WireId,
      points: [...points],
      layerId: m.get("layerId") != null ? String(m.get("layerId")) : "L0",
    };
    const start = m.get("start");
    if (start && typeof start === "object") w.start = normalizeWireEndpoint(start);
    const end = m.get("end");
    if (end && typeof end === "object") w.end = normalizeWireEndpoint(end);
    const junctionIds = m.get("junctionIds");
    if (Array.isArray(junctionIds)) w.junctionIds = junctionIds.map(String) as JunctionId[];
    const busTap = m.get("busTap");
    if (busTap && typeof busTap === "object") {
      const candidate = busTap as Partial<WireBusTap>;
      if ([candidate.sourceWidth, candidate.offset, candidate.width].every(Number.isSafeInteger)) {
        w.busTap = {
          sourceWidth: Number(candidate.sourceWidth),
          offset: Number(candidate.offset),
          width: Number(candidate.width),
        };
      }
    }
    if (m.get("bitWidth") != null) w.bitWidth = Number(m.get("bitWidth"));
    if (m.get("label") != null) w.label = String(m.get("label"));
    out.push(w);
  });
  return out.sort((a, b) => (a.id as string).localeCompare(b.id as string));
}

function normalizeWireEndpoint(value: object): WireEndpoint {
  const endpoint = value as Partial<WireEndpoint>;
  return {
    componentId: String(endpoint.componentId) as ComponentId,
    pinId: String(endpoint.pinId ?? ""),
    role:
      endpoint.role === "source" || endpoint.role === "target" || endpoint.role === "inout"
        ? endpoint.role
        : "inout",
  };
}

export function listJunctions(binding: CircuitBinding): YJunction[] {
  readBindingMaps(binding);
  const out: YJunction[] = [];
  binding.junctions.forEach((m) => {
    out.push({
      id: m.get("id") as JunctionId,
      x: Number(m.get("x") ?? 0),
      y: Number(m.get("y") ?? 0),
      wireIds: Array.isArray(m.get("wireIds"))
        ? ((m.get("wireIds") as string[]).map(String) as WireId[])
        : [],
    });
  });
  return out.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

export function addJunction(
  binding: CircuitBinding,
  position: Point,
  wireIds: readonly WireId[] = [],
  options: { id?: JunctionId; origin?: string } = {},
): JunctionId {
  readBindingMaps(binding);
  const id = options.id ?? (createJunctionId() as JunctionId);
  binding.doc.transact(() => {
    const m = new Y.Map<unknown>();
    m.set("id", id);
    m.set("x", position.x);
    m.set("y", position.y);
    m.set("wireIds", [...wireIds]);
    binding.junctions.set(id, m);
    for (const wireId of wireIds) {
      const wire = binding.wires.get(wireId);
      if (!wire) continue;
      const existing = Array.isArray(wire.get("junctionIds"))
        ? [...(wire.get("junctionIds") as string[])]
        : [];
      if (!existing.includes(id)) wire.set("junctionIds", [...existing, id]);
    }
  }, options.origin ?? "local");
  return id;
}

export function moveJunction(
  binding: CircuitBinding,
  id: JunctionId,
  position: Point,
  origin = "local",
): void {
  readBindingMaps(binding);
  const junction = binding.junctions.get(id);
  if (!junction) return;
  binding.doc.transact(() => {
    junction.set("x", position.x);
    junction.set("y", position.y);
  }, origin);
}

export function deleteJunction(binding: CircuitBinding, id: JunctionId, origin = "local"): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    binding.junctions.delete(id);
    binding.wires.forEach((wire) => {
      const ids = Array.isArray(wire.get("junctionIds"))
        ? (wire.get("junctionIds") as string[])
        : [];
      if (ids.includes(id))
        wire.set(
          "junctionIds",
          ids.filter((candidate) => candidate !== id),
        );
    });
  }, origin);
}

export function setComponentFields(
  binding: CircuitBinding,
  id: string,
  fields: Partial<YComponent>,
  origin = "local",
): void {
  readBindingMaps(binding);
  const m = binding.components.get(id);
  if (!m) return;
  binding.doc.transact(() => {
    if (fields.typeId !== undefined) m.set("typeId", fields.typeId);
    if (fields.x !== undefined) m.set("x", fields.x);
    if (fields.y !== undefined) m.set("y", fields.y);
    if (fields.rotation !== undefined) m.set("rotation", fields.rotation);
    if (fields.label !== undefined) m.set("label", fields.label);
    if (fields.variant !== undefined) m.set("variant", fields.variant);
    if (fields.locked !== undefined) m.set("locked", fields.locked);
    if (fields.layerId !== undefined) m.set("layerId", fields.layerId);
    if (fields.groupId !== undefined) {
      if (fields.groupId) m.set("groupId", fields.groupId);
      else m.delete("groupId");
    }
    if (fields.refCircuitId !== undefined) {
      if (fields.refCircuitId) m.set("refCircuitId", fields.refCircuitId);
      else m.delete("refCircuitId");
    }
    if (fields.zIndex !== undefined) m.set("zIndex", fields.zIndex);
    if (fields.code !== undefined) {
      if (fields.code != null) m.set("code", fields.code);
      else m.delete("code");
    }
    if (fields.inputValue !== undefined) {
      if (fields.inputValue) m.set("inputValue", fields.inputValue);
      else m.delete("inputValue");
    }
  }, origin);
}

function maxZ(binding: CircuitBinding): number {
  let max = 0;
  binding.components.forEach((m) => {
    max = Math.max(max, Number(m.get("zIndex") ?? 0));
  });
  return max;
}

function minZ(binding: CircuitBinding): number {
  let min = Number.POSITIVE_INFINITY;
  binding.components.forEach((m) => {
    min = Math.min(min, Number(m.get("zIndex") ?? 0));
  });
  return Number.isFinite(min) ? min : 0;
}

export function bringToFront(binding: CircuitBinding, ids: string[], origin = "local"): void {
  readBindingMaps(binding);
  let z = maxZ(binding) + 1;
  binding.doc.transact(() => {
    for (const id of ids) {
      const m = binding.components.get(id);
      if (m) m.set("zIndex", z++);
    }
  }, origin);
}

export function sendToBack(binding: CircuitBinding, ids: string[], origin = "local"): void {
  readBindingMaps(binding);
  let z = minZ(binding) - ids.length;
  binding.doc.transact(() => {
    for (const id of ids) {
      const m = binding.components.get(id);
      if (m) m.set("zIndex", z++);
    }
  }, origin);
}

export function bringForward(binding: CircuitBinding, ids: string[], origin = "local"): void {
  readBindingMaps(binding);
  const all = listComponents(binding);
  const idSet = new Set(ids);
  binding.doc.transact(() => {
    for (const id of ids) {
      const idx = all.findIndex((c) => (c.id as string) === id);
      if (idx < 0 || idx >= all.length - 1) continue;
      const cur = all[idx]!;
      const next = all[idx + 1]!;
      if (idSet.has(next.id as string)) continue;
      const mCur = binding.components.get(id);
      const mNext = binding.components.get(next.id as string);
      if (!mCur || !mNext) continue;
      const zc = Number(mCur.get("zIndex") ?? idx);
      const zn = Number(mNext.get("zIndex") ?? idx + 1);
      mCur.set("zIndex", zn);
      mNext.set("zIndex", zc);
      // swap in local array for multi-select consistency
      all[idx] = next;
      all[idx + 1] = cur;
    }
  }, origin);
}

export function sendBackward(binding: CircuitBinding, ids: string[], origin = "local"): void {
  readBindingMaps(binding);
  const all = listComponents(binding);
  const idSet = new Set(ids);
  binding.doc.transact(() => {
    for (const id of [...ids].reverse()) {
      const idx = all.findIndex((c) => (c.id as string) === id);
      if (idx <= 0) continue;
      const cur = all[idx]!;
      const prev = all[idx - 1]!;
      if (idSet.has(prev.id as string)) continue;
      const mCur = binding.components.get(id);
      const mPrev = binding.components.get(prev.id as string);
      if (!mCur || !mPrev) continue;
      const zc = Number(mCur.get("zIndex") ?? idx);
      const zp = Number(mPrev.get("zIndex") ?? idx - 1);
      mCur.set("zIndex", zp);
      mPrev.set("zIndex", zc);
      all[idx] = prev;
      all[idx - 1] = cur;
    }
  }, origin);
}

export function snapshotCircuit(binding: CircuitBinding): {
  circuitId: string;
  name: string;
  components: YComponent[];
  wires: YWire[];
  junctions: YJunction[];
  layers?: CircuitLayer[];
  activeLayerId?: string;
} {
  readBindingMaps(binding);
  return {
    circuitId: binding.circuitId as string,
    name: binding.name,
    components: listComponents(binding),
    wires: listWires(binding),
    junctions: listJunctions(binding),
    layers: listLayers(binding),
    activeLayerId: getActiveLayerId(binding),
  };
}

export function restoreSnapshot(
  binding: CircuitBinding,
  snap: {
    components?: Array<Partial<YComponent> & { typeId: string; x: number; y: number }>;
    wires?: Array<{
      id?: string;
      points: number[] | Point[];
      bitWidth?: number;
      label?: string;
      layerId?: string;
      start?: WireEndpoint;
      end?: WireEndpoint;
      junctionIds?: string[];
      busTap?: WireBusTap;
    }>;
    junctions?: Array<{ id?: string; x: number; y: number; wireIds?: string[] }>;
    name?: string;
    layers?: CircuitLayer[];
    activeLayerId?: string;
  },
  origin = "local",
): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    // clear
    for (const key of [...binding.components.keys()]) binding.components.delete(key);
    for (const key of [...binding.wires.keys()]) binding.wires.delete(key);
    for (const key of [...binding.junctions.keys()]) binding.junctions.delete(key);
    if (snap.name) {
      binding.name = snap.name;
      binding.doc.getMap("circuit").set("name", snap.name);
    }
    if (snap.layers?.length) {
      binding.meta.set(
        "layers",
        snap.layers.map((l, i) => ({
          id: l.id,
          name: l.name,
          visible: l.visible !== false,
          locked: !!l.locked,
          color: l.color,
          z: l.z ?? i * LAYER_Z_SPACING,
        })),
      );
    }
    if (snap.activeLayerId) binding.meta.set("activeLayerId", snap.activeLayerId);
    for (const c of snap.components ?? []) {
      const id = (c.id as ComponentId | undefined) ?? (createComponentId() as ComponentId);
      const m = new Y.Map<unknown>();
      m.set("id", id);
      m.set("typeId", c.typeId);
      m.set("x", c.x);
      m.set("y", c.y);
      m.set("rotation", c.rotation ?? 0);
      m.set("label", c.label ?? "");
      m.set("variant", c.variant ?? "default");
      m.set("locked", c.locked ?? false);
      m.set("zIndex", c.zIndex ?? 0);
      m.set("layerId", c.layerId ?? "L0");
      if (c.groupId) m.set("groupId", c.groupId);
      if (c.refCircuitId) m.set("refCircuitId", c.refCircuitId);
      if (c.code != null) m.set("code", c.code);
      if (c.inputValue != null) m.set("inputValue", c.inputValue);
      binding.components.set(id as string, m);
    }
    for (const w of snap.wires ?? []) {
      const id = (w.id as WireId | undefined) ?? (createWireId() as WireId);
      const pts = Array.isArray(w.points)
        ? typeof w.points[0] === "number"
          ? (w.points as number[])
          : (w.points as Point[]).flatMap((p) => [p.x, p.y])
        : [];
      const m = new Y.Map<unknown>();
      m.set("id", id);
      m.set("points", pts);
      if (w.start) m.set("start", { ...w.start });
      if (w.end) m.set("end", { ...w.end });
      if (w.junctionIds?.length) m.set("junctionIds", [...w.junctionIds]);
      if (w.busTap) m.set("busTap", { ...w.busTap });
      if (w.bitWidth) m.set("bitWidth", w.bitWidth);
      if (w.label) m.set("label", w.label);
      m.set("layerId", w.layerId ?? "L0");
      binding.wires.set(id as string, m);
    }
    for (const junction of snap.junctions ?? []) {
      const id = (junction.id ?? (createJunctionId() as JunctionId)) as JunctionId;
      const m = new Y.Map<unknown>();
      m.set("id", id);
      m.set("x", junction.x);
      m.set("y", junction.y);
      m.set("wireIds", [...(junction.wireIds ?? [])]);
      binding.junctions.set(id, m);
    }
  }, origin);
}

/** Re-attach map handles after Y.applyUpdate / IDB load. */
export function rebindCircuitDoc(binding: CircuitBinding): CircuitBinding {
  const root = binding.doc.getMap("circuit");
  const ensureMap = (key: string) => {
    let m = root.get(key);
    if (!(m instanceof Y.Map)) {
      m = new Y.Map();
      root.set(key, m);
    }
    return m as Y.Map<Y.Map<unknown>>;
  };
  binding.components = ensureMap("components");
  binding.wires = ensureMap("wires");
  binding.junctions = ensureMap("junctions");
  binding.groups = ensureMap("groups");
  binding.threads = ensureMap("threads");
  const meta = root.get("meta");
  binding.meta = meta instanceof Y.Map ? (meta as Y.Map<unknown>) : new Y.Map();
  if (!(meta instanceof Y.Map)) root.set("meta", binding.meta);
  const name = root.get("name");
  if (typeof name === "string") binding.name = name;
  return binding;
}

export function mergeDocs(a: Y.Doc, b: Y.Doc): void {
  const ua = Y.encodeStateAsUpdate(a);
  const ub = Y.encodeStateAsUpdate(b);
  Y.applyUpdate(a, ub);
  Y.applyUpdate(b, ua);
}

export function ensureDefaultLayers(
  binding: CircuitBinding,
  origin = SYSTEM_TRANSACTION_ORIGIN,
): CircuitLayer[] {
  readBindingMaps(binding);
  const raw = binding.meta.get("layers");
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((x) => {
      const o = x as CircuitLayer;
      const idx = Number(String(o.id ?? "L0").replace(/\D/g, "")) || 0;
      const layer: CircuitLayer = {
        id: String(o.id ?? "L0"),
        name: String(o.name ?? o.id ?? "Layer"),
        visible: o.visible !== false,
        locked: !!o.locked,
        z: o.z != null ? Number(o.z) : idx * LAYER_Z_SPACING,
      };
      if (o.color) layer.color = String(o.color);
      return layer;
    });
  }
  const layers = DEFAULT_LAYERS.map((l) => ({ ...l }));
  binding.doc.transact(() => {
    binding.meta.set(
      "layers",
      layers.map((l) => ({ ...l })),
    );
    if (!binding.meta.get("activeLayerId")) binding.meta.set("activeLayerId", "L0");
  }, origin);
  return layers;
}

export function listLayers(binding: CircuitBinding): CircuitLayer[] {
  return ensureDefaultLayers(binding);
}

export function setLayers(binding: CircuitBinding, layers: CircuitLayer[], origin = "local"): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    binding.meta.set(
      "layers",
      layers.map((l, i) => ({
        id: l.id,
        name: l.name,
        visible: l.visible !== false,
        locked: !!l.locked,
        color: l.color,
        z: l.z ?? i * LAYER_Z_SPACING,
      })),
    );
  }, origin);
}

export function getActiveLayerId(binding: CircuitBinding): string {
  readBindingMaps(binding);
  ensureDefaultLayers(binding);
  return String(binding.meta.get("activeLayerId") ?? "L0");
}

export function setActiveLayerId(binding: CircuitBinding, id: string, origin = "local"): void {
  readBindingMaps(binding);
  binding.doc.transact(() => {
    binding.meta.set("activeLayerId", id);
  }, origin);
}

export function setWireFields(
  binding: CircuitBinding,
  id: string,
  fields: Partial<Omit<YWire, "bitWidth" | "junctionIds" | "busTap">> & {
    bitWidth?: number | null;
    junctionIds?: readonly JunctionId[];
    busTap?: WireBusTap | null;
  },
  origin = "local",
): void {
  readBindingMaps(binding);
  const m = binding.wires.get(id);
  if (!m) return;
  binding.doc.transact(() => {
    if (fields.points !== undefined) m.set("points", [...fields.points]);
    if (fields.start !== undefined) m.set("start", { ...fields.start });
    if (fields.end !== undefined) m.set("end", { ...fields.end });
    if (fields.junctionIds !== undefined) m.set("junctionIds", [...fields.junctionIds]);
    if (fields.busTap !== undefined) {
      if (fields.busTap == null) m.delete("busTap");
      else m.set("busTap", { ...fields.busTap });
    }
    if (fields.bitWidth !== undefined) {
      if (fields.bitWidth == null) m.delete("bitWidth");
      else m.set("bitWidth", fields.bitWidth);
    }
    if (fields.label !== undefined) {
      if (fields.label) m.set("label", fields.label);
      else m.delete("label");
    }
    if (fields.layerId !== undefined) m.set("layerId", fields.layerId);
  }, origin);
}

export function addLayer(binding: CircuitBinding, name?: string, origin = "local"): CircuitLayer {
  const layers = listLayers(binding);
  const n = layers.length;
  const layer: CircuitLayer = {
    id: `L${n}`,
    name: name ?? `Floor ${n}`,
    visible: true,
    color: ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399", "#f472b6"][n % 5] ?? "#38bdf8",
    z: n * LAYER_Z_SPACING,
  };
  setLayers(binding, [...layers, layer], origin);
  return layer;
}
