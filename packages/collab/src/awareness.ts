import type * as Y from "yjs";

/** Presence fields — never persisted into durable Yjs snapshots. */
export type AwarenessState = {
  user: { id: string; name: string; color: string };
  cursor: { x: number; y: number } | null;
  selection: string[];
  viewport: { x: number; y: number; zoom: number } | null;
  softLock: string | null;
};

export type AwarenessLike = {
  clientID: number;
  setLocalStateField: (field: string, value: unknown) => void;
  getLocalState: () => Record<string, unknown> | null;
  getStates: () => Map<number, Record<string, unknown>>;
  on: (event: "change", cb: () => void) => void;
  off: (event: "change", cb: () => void) => void;
};

const COLORS = ["#6c8cff", "#3dd68c", "#f5c542", "#ff6b7a", "#c084fc", "#22d3ee"];

export function defaultAwarenessState(name?: string): AwarenessState {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `user_${Math.random().toString(36).slice(2, 10)}`;
  const color = COLORS[Math.floor(Math.random() * COLORS.length)]!;
  return {
    user: { id, name: name ?? `Guest ${id.slice(0, 4)}`, color },
    cursor: null,
    selection: [],
    viewport: null,
    softLock: null,
  };
}

/** Minimal in-process awareness for single-tab + BroadcastChannel multi-tab. */
export class LocalAwareness {
  clientID = Math.floor(Math.random() * 0x7fffffff);
  private local: Record<string, unknown> = {};
  private states = new Map<number, Record<string, unknown>>();
  private listeners = new Set<() => void>();

  constructor() {
    this.states.set(this.clientID, this.local);
  }

  setLocalStateField(field: string, value: unknown): void {
    this.local[field] = value;
    this.states.set(this.clientID, { ...this.local });
    this.emit();
  }

  /** Several fields in one change, so a network provider sends one presence message, not one per field. */
  setLocalFields(fields: Readonly<Record<string, unknown>>): void {
    Object.assign(this.local, fields);
    this.states.set(this.clientID, { ...this.local });
    this.emit();
  }

  getLocalState(): Record<string, unknown> | null {
    return { ...this.local };
  }

  getStates(): Map<number, Record<string, unknown>> {
    return new Map(this.states);
  }

  /** Merge remote peer state (from BroadcastChannel). */
  applyRemote(clientID: number, state: Record<string, unknown> | null): void {
    if (clientID === this.clientID) return;
    if (!state) this.states.delete(clientID);
    else this.states.set(clientID, state);
    this.emit();
  }

  /** Replace every remote peer at once (one change event for a whole room, not one per peer). */
  replaceRemoteStates(remote: ReadonlyMap<number, Record<string, unknown>>): void {
    const next = new Map<number, Record<string, unknown>>([[this.clientID, { ...this.local }]]);
    remote.forEach((state, clientID) => {
      if (clientID !== this.clientID) next.set(clientID, state);
    });
    this.states = next;
    this.emit();
  }

  clearRemoteStates(): void {
    let changed = false;
    for (const clientID of this.states.keys()) {
      if (clientID === this.clientID) continue;
      this.states.delete(clientID);
      changed = true;
    }
    if (changed) this.emit();
  }

  on(event: "change", cb: () => void): void {
    if (event === "change") this.listeners.add(cb);
  }

  off(event: "change", cb: () => void): void {
    if (event === "change") this.listeners.delete(cb);
  }

  private emit() {
    for (const l of this.listeners) l();
  }
}

export type AwarenessCamera = Readonly<{ x: number; y: number; zoom: number }>;

export type RemoteCursor = Readonly<{
  clientID: number;
  name: string;
  color: string;
  x: number;
  y: number;
}>;

export type RemoteSelection = Readonly<{
  clientID: number;
  selection: readonly string[];
}>;

export function projectWorldToViewport(
  point: Readonly<{ x: number; y: number }>,
  camera: AwarenessCamera,
): { x: number; y: number } {
  return {
    x: (point.x - camera.x) * camera.zoom,
    y: (point.y - camera.y) * camera.zoom,
  };
}

export function worldFromViewport(
  point: Readonly<{ x: number; y: number }>,
  camera: AwarenessCamera,
): { x: number; y: number } {
  return {
    x: point.x / camera.zoom + camera.x,
    y: point.y / camera.zoom + camera.y,
  };
}

function asPoint(value: unknown): { x: number; y: number } | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { x?: unknown; y?: unknown };
  if (typeof candidate.x !== "number" || typeof candidate.y !== "number") return null;
  return { x: candidate.x, y: candidate.y };
}

function asCamera(value: unknown): AwarenessCamera | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { x?: unknown; y?: unknown; zoom?: unknown };
  if (
    typeof candidate.x !== "number" ||
    typeof candidate.y !== "number" ||
    typeof candidate.zoom !== "number" ||
    candidate.zoom === 0
  ) {
    return null;
  }
  return { x: candidate.x, y: candidate.y, zoom: candidate.zoom };
}

function remoteCursorWorld(state: Record<string, unknown>): { x: number; y: number } | null {
  const cursor = asPoint(state.cursor);
  if (!cursor) return null;
  const remoteViewport = asCamera(state.viewport);
  return remoteViewport ? worldFromViewport(cursor, remoteViewport) : cursor;
}

export function listRemoteCursorsInViewport(
  awareness: AwarenessLike,
  localCamera: AwarenessCamera,
): RemoteCursor[] {
  return listRemoteCursors(awareness).map((cursor) => {
    const state = awareness.getStates().get(cursor.clientID);
    const world = state ? remoteCursorWorld(state) : { x: cursor.x, y: cursor.y };
    const viewport = projectWorldToViewport(world ?? cursor, localCamera);
    return { ...cursor, x: viewport.x, y: viewport.y };
  });
}

export function listRemoteSelections(awareness: AwarenessLike): RemoteSelection[] {
  const out: RemoteSelection[] = [];
  awareness.getStates().forEach((state, clientID) => {
    if (clientID === awareness.clientID) return;
    const selection = state.selection;
    if (!Array.isArray(selection) || selection.length === 0) return;
    const ids = selection.filter((id): id is string => typeof id === "string");
    if (ids.length === 0) return;
    out.push({ clientID, selection: ids });
  });
  return out;
}

export function projectRemoteSelectionAnchors(
  selection: readonly string[],
  worldById: Readonly<Record<string, Readonly<{ x: number; y: number }>>>,
  localCamera: AwarenessCamera,
): { id: string; x: number; y: number }[] {
  return selection.flatMap((id) => {
    const world = worldById[id];
    if (!world) return [];
    const viewport = projectWorldToViewport(world, localCamera);
    return [{ id, x: viewport.x, y: viewport.y }];
  });
}

export function listRemoteCursors(awareness: AwarenessLike): {
  clientID: number;
  name: string;
  color: string;
  x: number;
  y: number;
}[] {
  const out: {
    clientID: number;
    name: string;
    color: string;
    x: number;
    y: number;
  }[] = [];
  awareness.getStates().forEach((state, clientID) => {
    if (clientID === awareness.clientID) return;
    const user = state.user as { name?: string; color?: string } | undefined;
    const cursor = state.cursor as { x: number; y: number } | null | undefined;
    if (!cursor) return;
    out.push({
      clientID,
      name: user?.name ?? `User ${clientID}`,
      color: user?.color ?? "#6c8cff",
      x: cursor.x,
      y: cursor.y,
    });
  });
  return out;
}

// Keep Y import type-only usage honest for future y-protocols wiring
export type YDoc = Y.Doc;
