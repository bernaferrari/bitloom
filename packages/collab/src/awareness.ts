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
