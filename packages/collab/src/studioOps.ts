import * as Y from "yjs";
import {
  listComponents,
  moveComponent,
  snapshotCircuit,
  type CircuitBinding,
  type YComponent,
  type YWire,
} from "./circuitDoc";
import type { AwarenessLike } from "./awareness";

export type YGroup = {
  id: string;
  name: string;
  memberIds: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
};

export type YThread = {
  id: string;
  body: string;
  x: number;
  y: number;
  resolved: boolean;
  createdAt: string;
  replies: { id: string; body: string; createdAt: string }[];
};

export type CircuitDiff = {
  added: string[];
  removed: string[];
  moved: string[];
  changed: string[];
  wireAdded: string[];
  wireRemoved: string[];
};

function readMaps(binding: CircuitBinding) {
  const root = binding.doc.getMap("circuit");
  const groups = root.get("groups");
  const threads = root.get("threads");
  if (groups instanceof Y.Map) binding.groups = groups as Y.Map<Y.Map<unknown>>;
  if (threads instanceof Y.Map) binding.threads = threads as Y.Map<Y.Map<unknown>>;
}

type GroupSizeResolver = (component: YComponent) => Readonly<{ w: number; h: number }>;

function boundsOf(members: readonly YComponent[], sizeOf?: GroupSizeResolver) {
  if (!members.length) return { x: 0, y: 0, w: 40, h: 28 };
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const c of members) {
    const size = sizeOf?.(c) ?? { w: 48, h: 40 };
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x + size.w);
    maxY = Math.max(maxY, c.y + size.h);
  }
  return { x: minX - 8, y: minY - 8, w: maxX - minX + 16, h: maxY - minY + 16 };
}

export function groupComponents(
  binding: CircuitBinding,
  ids: string[],
  label?: string,
  origin = "local",
): YGroup | null {
  readMaps(binding);
  if (!ids.length) return null;
  const comps = listComponents(binding).filter((c) => ids.includes(c.id as string));
  if (!comps.length) return null;
  const id = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const b = boundsOf(comps);
  binding.doc.transact(() => {
    const m = new Y.Map<unknown>();
    m.set("id", id);
    m.set("name", label ?? "Group");
    m.set("memberIds", [...ids]);
    m.set("x", b.x);
    m.set("y", b.y);
    m.set("w", b.w);
    m.set("h", b.h);
    binding.groups.set(id, m);
    for (const cid of ids) {
      const cm = binding.components.get(cid);
      if (cm) cm.set("groupId", id);
    }
  }, origin);
  return {
    id,
    name: label ?? "Group",
    memberIds: [...ids],
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
    ...(label !== undefined ? { label } : {}),
  };
}

export function ungroup(binding: CircuitBinding, id: string, origin = "local"): void {
  readMaps(binding);
  const g = binding.groups.get(id);
  const members = listComponents(binding).filter((component) => component.groupId === id);
  binding.doc.transact(() => {
    for (const component of members) {
      if (!component.locked) binding.components.get(component.id)?.delete("groupId");
    }
    const retained = members.filter((component) => component.locked).map((component) => component.id);
    if (!retained.length) binding.groups.delete(id);
    else g?.set("memberIds", retained);
  }, origin);
}

export function listGroups(
  binding: CircuitBinding,
  sizeOf?: GroupSizeResolver,
  comps: readonly YComponent[] = listComponents(binding),
): YGroup[] {
  readMaps(binding);
  const memberships = new Map<string, YComponent[]>();
  for (const component of comps) {
    if (!component.groupId) continue;
    const members = memberships.get(component.groupId) ?? [];
    members.push(component);
    memberships.set(component.groupId, members);
  }
  return [...memberships].map(([id, members]) => {
    const name = String(binding.groups.get(id)?.get("name") ?? "Group");
    return {
      id,
      name,
      memberIds: members.map((component) => component.id),
      ...boundsOf(members, sizeOf),
      label: name,
    };
  }).sort((a, b) => a.id.localeCompare(b.id));
}

export function moveGroup(
  binding: CircuitBinding,
  id: string,
  dx: number,
  dy: number,
  origin = "local",
): void {
  readMaps(binding);
  const g = binding.groups.get(id);
  const members = listComponents(binding)
    .filter((component) => component.groupId === id && !component.locked);
  if (!members.length) return;
  binding.doc.transact(() => {
    for (const component of members) {
      const cm = binding.components.get(component.id);
      if (!cm) continue;
      cm.set("x", Number(cm.get("x") ?? 0) + dx);
      cm.set("y", Number(cm.get("y") ?? 0) + dy);
    }
    if (g) {
      g.set("x", Number(g.get("x") ?? 0) + dx);
      g.set("y", Number(g.get("y") ?? 0) + dy);
    }
  }, origin);
  // keep moveComponent path consistent for observers
  for (const member of members) {
    const c = listComponents(binding).find((x) => x.id === member.id);
    if (c) moveComponent(binding, c.id, { x: c.x, y: c.y }, origin);
  }
}

export function createThread(
  binding: CircuitBinding,
  body: string,
  pos?: { x?: number; y?: number },
  origin = "local",
): YThread {
  readMaps(binding);
  const id = `th_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = new Date().toISOString();
  const thread: YThread = {
    id,
    body,
    x: pos?.x ?? 0,
    y: pos?.y ?? 0,
    resolved: false,
    createdAt,
    replies: [],
  };
  binding.doc.transact(() => {
    const m = new Y.Map<unknown>();
    m.set("id", id);
    m.set("body", body);
    m.set("x", thread.x);
    m.set("y", thread.y);
    m.set("resolved", false);
    m.set("createdAt", createdAt);
    m.set("replies", [] as { id: string; body: string; createdAt: string }[]);
    binding.threads.set(id, m);
  }, origin);
  return thread;
}

export function deleteThread(binding: CircuitBinding, id: string, origin = "local"): void {
  readMaps(binding);
  binding.doc.transact(() => {
    binding.threads.delete(id);
  }, origin);
}

export function replyToThread(
  binding: CircuitBinding,
  id: string,
  body: string,
  origin = "local",
): { id: string; body: string; createdAt: string } | null {
  readMaps(binding);
  const m = binding.threads.get(id);
  if (!m) return null;
  const reply = {
    id: `rp_${Date.now().toString(36)}`,
    body,
    createdAt: new Date().toISOString(),
  };
  binding.doc.transact(() => {
    const replies = ((m.get("replies") as (typeof reply)[]) ?? []).slice();
    replies.push(reply);
    m.set("replies", replies);
  }, origin);
  return reply;
}

export function resolveThread(binding: CircuitBinding, id: string, origin = "local"): void {
  readMaps(binding);
  const m = binding.threads.get(id);
  if (!m) return;
  binding.doc.transact(() => {
    m.set("resolved", true);
  }, origin);
}

export function listThreads(binding: CircuitBinding): YThread[] {
  readMaps(binding);
  const out: YThread[] = [];
  binding.threads.forEach((m) => {
    out.push({
      id: String(m.get("id") ?? ""),
      body: String(m.get("body") ?? ""),
      x: Number(m.get("x") ?? 0),
      y: Number(m.get("y") ?? 0),
      resolved: Boolean(m.get("resolved") ?? false),
      createdAt: String(m.get("createdAt") ?? ""),
      replies: ((m.get("replies") as YThread["replies"]) ?? []).slice(),
    });
  });
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function listPeers(
  awareness?: AwarenessLike | null,
): { id: string; name?: string; color?: string }[] {
  if (!awareness) return [];
  const states = awareness.getStates?.() ?? new Map();
  const out: { id: string; name?: string; color?: string }[] = [];
  states.forEach((state, clientId) => {
    const s = state as { user?: { name?: string; color?: string }; name?: string; color?: string };
    const name = s.user?.name ?? s.name;
    const color = s.user?.color ?? s.color;
    out.push({
      id: String(clientId),
      ...(name ? { name } : {}),
      ...(color ? { color } : {}),
    });
  });
  return out;
}

function wireKey(w: YWire): string {
  return w.points.join(",");
}

function compSignature(c: YComponent): string {
  return [
    c.typeId,
    c.x,
    c.y,
    c.rotation,
    c.label,
    c.variant ?? "",
    c.locked ? 1 : 0,
    c.refCircuitId ?? "",
  ].join("|");
}

function asPlainCircuit(x: { components: YComponent[]; wires: YWire[] } | CircuitBinding): {
  components: YComponent[];
  wires: YWire[];
} {
  const maybe = x as { components?: unknown; wires?: unknown };
  if (Array.isArray(maybe.components) && Array.isArray(maybe.wires)) {
    return { components: maybe.components as YComponent[], wires: maybe.wires as YWire[] };
  }
  return snapshotCircuit(x as CircuitBinding);
}

export function diffCircuits(
  a: { components: YComponent[]; wires: YWire[] } | CircuitBinding,
  b: { components: YComponent[]; wires: YWire[] } | CircuitBinding,
): CircuitDiff {
  const left = asPlainCircuit(a);
  const right = asPlainCircuit(b);
  const aComps = new Map(left.components.map((c) => [c.id as string, c]));
  const bComps = new Map(right.components.map((c) => [c.id as string, c]));
  const added: string[] = [];
  const removed: string[] = [];
  const moved: string[] = [];
  const changed: string[] = [];
  for (const [id, c] of bComps) {
    const prev = aComps.get(id);
    if (!prev) added.push(id);
    else if (prev.x !== c.x || prev.y !== c.y) moved.push(id);
    else if (compSignature(prev) !== compSignature(c)) changed.push(id);
  }
  for (const id of aComps.keys()) {
    if (!bComps.has(id)) removed.push(id);
  }
  const aWires = new Map(left.wires.map((w) => [w.id as string, w]));
  const bWires = new Map(right.wires.map((w) => [w.id as string, w]));
  const wireAdded: string[] = [];
  const wireRemoved: string[] = [];
  for (const [id, w] of bWires) {
    const prev = aWires.get(id);
    if (!prev) wireAdded.push(id);
    else if (wireKey(prev) !== wireKey(w)) {
      wireRemoved.push(id);
      wireAdded.push(id);
    }
  }
  for (const id of aWires.keys()) {
    if (!bWires.has(id)) wireRemoved.push(id);
  }
  return { added, removed, moved, changed, wireAdded, wireRemoved };
}

export function diffProposalDraft(
  base: { components: YComponent[]; wires: YWire[] } | CircuitBinding,
  draft: { components: YComponent[]; wires: YWire[] } | CircuitBinding,
): CircuitDiff {
  return diffCircuits(base, draft);
}

/** Local multi-tab provider via BroadcastChannel — real sync, no server required. */
export function bindYjsProvider(
  doc: Y.Doc,
  roomUrl = "circuit-studio-local",
): { destroy: () => void; awareness: null; room: string } {
  const room = roomUrl.includes("://")
    ? roomUrl.split("/").pop() || "circuit-studio-local"
    : roomUrl;
  const channel =
    typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(`cs-yjs:${room}`) : null;
  let destroyed = false;

  const onDoc = (update: Uint8Array, origin: unknown) => {
    if (destroyed || origin === "remote-bc" || !channel) return;
    channel.postMessage({ type: "update", update: Array.from(update) });
  };
  doc.on("update", onDoc);

  const onMsg = (ev: Event) => {
    if (destroyed) return;
    const data = (ev as MessageEvent).data as {
      type?: string;
      update?: number[];
      state?: number[];
    };
    if (data?.type === "update" && data.update) {
      Y.applyUpdate(doc, new Uint8Array(data.update), "remote-bc");
    } else if (data?.type === "sync-request" && channel) {
      channel.postMessage({
        type: "sync-response",
        state: Array.from(Y.encodeStateAsUpdate(doc)),
      });
    } else if (data?.type === "sync-response" && data.state) {
      Y.applyUpdate(doc, new Uint8Array(data.state), "remote-bc");
    }
  };
  channel?.addEventListener("message", onMsg);
  channel?.postMessage({ type: "sync-request" });

  return {
    room,
    awareness: null,
    destroy() {
      destroyed = true;
      doc.off("update", onDoc);
      channel?.removeEventListener("message", onMsg);
      channel?.close();
    },
  };
}
