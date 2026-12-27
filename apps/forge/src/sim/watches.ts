import type { PinDir } from "../model/library";
import type { Engine } from "./engine";

export const WATCH_LIMIT = 12;
export const WATCH_HISTORY_LIMIT = 240;
export interface SignalWatch {
  rootId: string;
  key: string;
  pinId: string;
  dir: PinDir;
  label: string;
}
export type WatchedValue = ReturnType<Engine["value"]> & { width: number; available: boolean };
export interface WatchObservation { sequence: number; tick: number; wave: number; values: WatchedValue[] }

const watchId = (watch: SignalWatch) => `${watch.rootId}:${watch.key}:${watch.dir}:${watch.pinId}`;

/** Canonical instance keys survive view changes; net indices are resolved anew after every compile. */
export function readWatch(engine: Engine, watch: SignalWatch): WatchedValue {
  const unavailable = { v: 0, u: 0, width: 1, available: false };
  if (engine.root?.circuit.id !== watch.rootId) return unavailable;
  const node = engine.nodeByKey.get(watch.key);
  if (!node) return unavailable;
  const pins = node.def.geom(node.props).pins.filter((pin) => pin.dir === watch.dir);
  const index = pins.findIndex((pin) => pin.id === watch.pinId);
  if (index < 0) return unavailable;
  const width = pins[index]!.width;
  const net = (watch.dir === "in" ? node.ins : node.outs)[index]!;
  if (net >= 0) return { ...engine.value(net, width), width, available: true };
  const pull = node.pulls[index];
  if (pull === undefined) return { ...engine.value(-1, width), width, available: true };
  return { v: pull, u: 0, width, available: true };
}

type WatchPersistence = Pick<Storage, "getItem" | "setItem">;

/** Samples settled observations only while watches exist; it never drives the simulator. */
export class SignalWatchRecorder {
  watches: SignalWatch[] = [];
  history: WatchObservation[] = [];
  projectId = "";
  private version = 0;
  private sequence = 0;
  private listeners = new Set<() => void>();
  constructor(private engine: Engine, private persistence: WatchPersistence | null = null) {}
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener); };
  getVersion = () => this.version;
  private emit() { this.version++; for (const listener of this.listeners) listener(); }
  private persist() {
    try { this.persistence?.setItem(`forge:watches:${this.projectId}`, JSON.stringify(this.watches)); } catch { /* Watch recording remains usable when local storage is full. */ }
  }
  selectProject(projectId: string) {
    if (this.projectId === projectId) return;
    this.projectId = projectId;
    this.watches = [];
    this.history = [];
    try {
      const saved: unknown = JSON.parse(this.persistence?.getItem(`forge:watches:${projectId}`) || "[]");
      if (Array.isArray(saved)) for (const candidate of saved) {
        if (candidate && typeof candidate === "object" && typeof candidate.rootId === "string" && typeof candidate.key === "string" && typeof candidate.pinId === "string" && typeof candidate.label === "string" && (candidate.dir === "in" || candidate.dir === "out") && !this.watches.some((watch) => watchId(watch) === watchId(candidate))) this.watches.push({ rootId: candidate.rootId, key: candidate.key, pinId: candidate.pinId, dir: candidate.dir, label: candidate.label });
        if (this.watches.length === WATCH_LIMIT) break;
      }
    } catch { /* Malformed optional watch preferences never prevent a circuit from opening. */ }
    this.sample();
    this.emit();
  }
  has(watch: SignalWatch) { return this.watches.some((existing) => watchId(existing) === watchId(watch)); }
  add(watch: SignalWatch) {
    if (this.has(watch) || this.watches.length >= WATCH_LIMIT) return false;
    this.watches = [...this.watches, watch];
    this.history = [];
    this.persist();
    this.sample();
    return true;
  }
  remove(index: number) {
    this.watches = this.watches.filter((_, at) => at !== index);
    this.history = [];
    this.persist();
    this.sample();
    this.emit();
  }
  clearHistory() { this.history = []; this.sample(); }
  sample() {
    if (!this.watches.length) return;
    const previous = this.history.at(-1);
    if (previous && this.engine.ticks < previous.tick) this.history = [];
    const values = this.watches.map((watch) => readWatch(this.engine, watch));
    if (previous && this.engine.ticks === previous.tick && this.engine.waves === previous.wave && values.every((value, index) => {
      const before = previous.values[index];
      return before && value.v === before.v && value.u === before.u &&
        value.high === before.high && value.highU === before.highU && value.z === before.z &&
        value.width === before.width && value.available === before.available;
    })) return;
    this.history.push({ sequence: ++this.sequence, tick: this.engine.ticks, wave: this.engine.waves, values });
    if (this.history.length > WATCH_HISTORY_LIMIT) this.history.splice(0, this.history.length - WATCH_HISTORY_LIMIT);
    this.emit();
  }
}
