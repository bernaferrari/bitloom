import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { rvDecode, rvLine } from "./rvProgram";
import { duoLessons, duoSource, type Side } from "./duoPrograms";

export const other = (id: Side): Side => (id === "A" ? "B" : "A");
export function signal(e: Engine, path: string[], part: string, pin: string, width = 1) {
  const s = e.value(e.instanceOutput(path, part, pin), width);
  return s.u || s.z ? null : s.v >>> 0;
}
export function lineState(e: Engine, side: Side, line: number) {
  const path = ["L1" + side, "line" + line];
  const tap = (id: string, width: number) => signal(e, path, id, "q", width);
  return { valid: tap("Valid", 1), address: (tap("Tag", 8) ?? 0) * 4, value: tap("Word", 32) };
}
export function sampleCore(e: Engine, s: Side) {
  const cmd = signal(e, [], s, "CMD", 15);
  const read = (part: string, pin: string, width = 1) => signal(e, [s], part, pin, width);
  const request = cmd != null && !!(cmd & 0x6000);
  const store = cmd != null && !!(cmd & 0x4000);
  const ready = signal(e, [], "L1" + s, "READY");
  const mem = read("memory", "IR", 32);
  const ex = signal(e, [s, "alu"], "IDEX", "q", 32);
  const pc = signal(e, [s, "alu"], "Address", "q", 8);
  const address = (cmd ?? 0) & 1023;
  const line = (address >>> 2) & 3;
  const op = rvDecode(mem ?? 0);
  const width = op?.width ?? 0;
  const raw = store ? signal(e, [], s, "DATA", 32) : read("memory", "VALUE", 32);
  const value =
    raw == null || !store ? raw : width === 1 ? raw & 255 : width === 2 ? raw & 65535 : raw;
  const ack = signal(e, [], "ram", "ACK" + s);
  const hit = request && !store && (signal(e, [], "L1" + s, "REQ", 15) ?? 0) >>> 13 === 0;
  const stop = read("alu", "STOP");
  const trap = signal(e, [s, "alu"], "core", "TRAP");
  const evict = signal(e, ["L1" + other(s)], "line" + line, "EVICT");
  return {
    s,
    pc: pc == null ? null : pc * 4,
    mem,
    ex,
    request,
    ready,
    store,
    address,
    value,
    line,
    width,
    hit,
    ack,
    stop,
    evict,
    trap,
    unknown:
      [cmd, ready, mem, ex, pc, ack, stop, trap].includes(null) ||
      (request && !!ready && value == null),
  };
}
export type Transfer = {
  side: Side;
  cycle: number;
  start: number;
  queued: number;
  transferredWord: number;
  pc: number;
  word: number;
  address: number;
  width: number;
  line: number;
  store: boolean;
  hit: boolean;
  value: number;
  before: number;
  after: number;
  invalidate: boolean;
  stale: boolean;
  source?: Transfer;
  producer?: number;
  previous?: Transfer;
};
type Problem = { title: string; detail: string; event: Transfer; cause?: Transfer };
type Flow = { read?: Transfer; step?: number };
function run(p: Project) {
  const e = new Engine();
  e.compile(p, p.main);
  const source = { A: duoSource(p, "A"), B: duoSource(p, "B") };
  const lesson = duoLessons.find((l) => l.A === source.A && l.B === source.B);
  const events: Transfer[] = [];
  const frames: {
    cycle: number;
    A: ReturnType<typeof sampleCore>;
    B: ReturnType<typeof sampleCore>;
    owner: Side | null;
  }[] = [];
  const state = () => ({
    pc: 0,
    regs: new Map<number, Flow>(),
    start: 0,
    done: false,
    wait: 0,
    queued: 0,
    waitingForPort: 0,
  });
  const cores = { A: state(), B: state() };
  const last = new Map<number, Transfer>();
  let issue: Problem | undefined;
  let fault = "";
  let drain = 0;
  for (let cycle = 0; cycle <= 1024; cycle++) {
    const ram = e.nodeByKey.get("ram/ram")?.state.mem;
    const a = sampleCore(e, "A"),
      b = sampleCore(e, "B");
    const arb = (pin: string) => signal(e, ["ram"], "arb", pin);
    const owner = arb("BUSY") ? (arb("OWNER") ? "B" : "A") : null;
    frames.push({ cycle, A: a, B: b, owner });
    if (!ram || a.unknown || b.unknown || e.oscillating) {
      fault = "Unknown signal at cycle " + cycle + ". Check the clock and memory connections.";
      break;
    }
    // Sample both ports before the active edge. A simultaneous local hit
    // reads the old word, before the peer's write invalidates the line.
    for (const c of a.store ? [b, a] : [a, b]) {
      const s = c.s,
        k = cores[s];
      if (c.request && !c.ready) {
        k.wait++;
        if (owner !== s) {
          k.queued++;
          k.waitingForPort++;
        }
        continue;
      }
      const op = rvDecode(c.mem ?? 0);
      if (c.request && op) {
        const index = c.address >>> 2,
          before = ram[index]! >>> 0;
        const bus = signal(e, [], "ram", "Q" + s, 32);
        const cached = signal(e, [], "L1" + s, "Q", 32);
        const transferredWord = c.store ? bus : cached;
        if (transferredWord == null || (c.store && !c.ack)) {
          fault =
            "Core " +
            s +
            " completed a " +
            (c.store ? "store without a valid RAM response." : "load with an unknown word.");
          break;
        }
        const previous = last.get(index);
        const origin = c.store ? k.regs.get(op.rt) : undefined;
        const event: Transfer = {
          side: s,
          cycle,
          start: k.start,
          queued: k.waitingForPort,
          transferredWord,
          pc: k.pc,
          word: c.mem!,
          address: c.address,
          width: c.width,
          line: c.line,
          store: c.store,
          hit: c.hit,
          value: c.value!,
          before,
          after: c.store ? transferredWord : before,
          invalidate: c.store && !!c.evict,
          stale: c.hit && cached !== before,
          source: origin?.read,
          producer: origin?.step,
          previous,
        };
        events.push(event);
        if (event.stale && !issue) {
          issue = {
            title: "Stale cache line",
            event,
            cause: previous,
            detail:
              "Core " +
              s +
              " read a cached word of " +
              cached +
              " at byte " +
              index * 4 +
              ". RAM already held " +
              before +
              ".",
          };
        }
        if (c.store) {
          if (
            !issue &&
            origin?.read &&
            previous &&
            previous.side !== s &&
            previous.cycle >= origin.read.cycle &&
            origin.read.address === c.address &&
            previous.address === c.address &&
            event.width === previous.width &&
            event.width === origin.read.width
          ) {
            issue = {
              title: lesson === duoLessons[0] ? "Lost update" : "Possible lost update",
              event,
              cause: origin.read,
              detail:
                "Core " +
                s +
                " read " +
                origin.read.value +
                " at cycle " +
                origin.read.cycle +
                ". Core " +
                previous.side +
                " wrote " +
                previous.value +
                " at cycle " +
                previous.cycle +
                ". " +
                s +
                " still used its earlier register value.",
            };
          }
          last.set(index, event);
        } else if (op.rd) k.regs.set(op.rd, { read: event });
      } else if (op?.rd) {
        // Only attribute a single load when it is unambiguous.
        const left = k.regs.get(op.rs)?.read,
          right = k.regs.get(op.rt)?.read;
        const read = left && right && left !== right ? undefined : (left ?? right);
        k.regs.set(op.rd, { read, step: cycle - 1 });
      }
      if (c.trap && c.ex !== 0x100073 && c.ex !== 115) {
        fault =
          "Core " +
          s +
          " stopped at PC " +
          c.pc +
          " on " +
          rvLine(c.ex ?? 0) +
          ". Check the instruction and address.";
      }
      if (c.stop || c.trap || c.ex === 99) k.done = true;
      k.pc = c.pc ?? 0;
      k.start = cycle + 1;
      k.waitingForPort = 0;
    }
    if (fault || (cores.A.done && cores.B.done && ++drain >= 3)) break;
    e.tick();
    e.tick();
  }
  const memory = e.nodeByKey.get("ram/ram")?.state.mem;
  const complete = !fault && drain >= 3;
  const result = memory?.[(lesson?.address ?? 0) >>> 2];
  return {
    frames,
    events,
    issue,
    fault,
    complete,
    lesson,
    source,
    cores,
    result,
    end: frames.length - 1,
    first: fault
      ? frames.length - 1
      : (issue?.event.cycle ?? events.find((v) => v.invalidate)?.cycle ?? events[0]?.cycle ?? 0),
  };
}
const runs = new WeakMap<Project, ReturnType<typeof run>>();
export function duoTrace(p: Project) {
  const cached = runs.get(p) ?? run(p);
  runs.set(p, cached);
  return cached;
}
