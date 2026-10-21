/** Captured evaluations describe logical propagation, never electron travel or wall time. */
export interface CapturedSignal {
  pin: string;
  width: number;
  v: number;
  u: number;
  /** Most recent captured evaluation that produced this input. */
  cause?: number;
}
export interface CapturedOutput extends CapturedSignal { before: { v: number; u: number } }
export interface EvaluationEvent {
  id: number;
  tick: number;
  delta: number;
  action: number;
  key: string;
  circuit: string;
  part: string;
  kind: string;
  label: string;
  path?: string[];
  inputs: CapturedSignal[];
  outputs: CapturedOutput[];
  /** A sink such as a display may change stored state without producing a signal. */
  stored?: boolean;
  pixel?: { index: number; value: number; known: boolean };
}

/** Opt-in, bounded recording. The renderer cannot advance or change the simulation through it. */
export class ExplanationRecorder {
  enabled = false;
  events: EvaluationEvent[] = [];
  readonly limit = 512;
  private nextId = 1;
  private producers = new Map<number, number>();

  clear() { this.events = []; this.producers.clear(); }
  start() { this.clear(); this.enabled = true; }
  stop() { this.enabled = false; }
  source(net: number) { return this.producers.get(net); }
  append(event: Omit<EvaluationEvent, "id">, nets: readonly number[]) {
    if (!this.enabled) return;
    const captured = { ...event, id: this.nextId++ };
    this.events.push(captured);
    for (const net of nets) this.producers.set(net, captured.id);
    if (this.events.length > this.limit) this.events.splice(0, this.events.length - this.limit);
  }
  /** Snapshot only the recorded ancestors of this evaluation, in actual evaluation order. */
  explain(key: string): EvaluationEvent[] {
    const latest = this.latest(key);
    if (!latest) return [];
    return this.explainEvent(latest.id);
  }
  latest(key: string): EvaluationEvent | undefined {
    for (let i = this.events.length - 1; i >= 0; i--) if (this.events[i]!.key === key) return this.events[i];
    return undefined;
  }
  /** A chip's explanation may end in an evaluation inside that exact placed occurrence. */
  latestWithin(key: string): EvaluationEvent | undefined {
    for (let i = this.events.length - 1; i >= 0; i--) {
      const event = this.events[i]!;
      if (event.key === key || event.key.startsWith(key + "/")) return event;
    }
    return undefined;
  }
  explainEvent(id: number): EvaluationEvent[] {
    const latest = this.events.find((event) => event.id === id);
    if (!latest) return [];
    const byId = new Map(this.events.map((event) => [event.id, event]));
    const included = new Set<number>();
    const visit = (event: EvaluationEvent) => {
      if (included.has(event.id)) return;
      included.add(event.id);
      for (const input of event.inputs) {
        const cause = input.cause === undefined ? undefined : byId.get(input.cause);
        if (cause) visit(cause);
      }
    };
    visit(latest);
    // All nested arrays/objects were copied at capture time and never change afterwards.
    return this.events.filter((event) => included.has(event.id));
  }
}
