import type { Engine } from "./engine";
import type { NodeState } from "../model/library";
// Each snapshot can be restored directly, even after its predecessors expire.
// Known nets often have an all-zero unknown mask. Store only nonzero pairs
// when that is cheaper than a dense copy.
function saveNets(words: Uint32Array) {
  if (words.length < 256) return words.slice();
  let count = 0;
  for (const word of words) if (word && ++count * 2 >= words.length) return words.slice();
  const sparse = new Uint32Array(count * 2);
  let next = 0;
  for (let i = 0; i < words.length; i++) {
    if (!words[i]) continue;
    sparse[next++] = i;
    sparse[next++] = words[i]!;
  }
  return sparse;
}

function restoreNets(words: Uint32Array, saved: Uint32Array) {
  if (saved.length === words.length) return words.set(saved);
  words.fill(0);
  for (let i = 0; i < saved.length; i += 2) words[saved[i]!] = saved[i + 1]!;
}

function recordedWord(saved: Uint32Array, length: number, net: number) {
  if (!saved.length) return 0;
  if (saved.length === length) return saved[net];
  let lo = 0,
    hi = saved.length / 2;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (saved[mid * 2]! < net) lo = mid + 1;
    else hi = mid;
  }
  return saved[lo * 2] === net ? saved[lo * 2 + 1] : 0;
}

interface Snapshot {
  ticks: number;
  waves: number;
  nets: Uint32Array[];
  registers: Uint32Array;
  states: [number, NodeState][];
  bytes: number;
}

// Record only the interactive editor, never grading or speculative runs.
export class Timeline {
  private frames: Snapshot[] = [];
  private bytes = 0;
  private registers: number[] = [];
  private stateful: number[] = [];
  index = -1;
  get length() {
    return this.frames.length;
  }
  clear(sim: Engine) {
    this.frames = [];
    this.index = -1;
    this.bytes = 0;
    this.stateful = [];
    this.registers = [];
    sim.nodes.forEach((node, i) => {
      if (!node.def.initState) return;
      // The common one-word register needs only Q, its unknown mask and
      // the previous clock level. Wide registers also have an upper state.
      if (node.part.kind === "reg" && Number(node.props.bits) <= 32) this.registers.push(i);
      else this.stateful.push(i);
    });
  }
  capture(sim: Engine) {
    if (sim.busy || sim.oscillating || (!this.stateful.length && !this.registers.length)) return;
    const nets = [sim.v, sim.u, sim.high, sim.highUnknown, sim.z].map(saveNets);
    const registers = new Uint32Array(this.registers.length * 3);
    let next = 0;
    for (const i of this.registers) {
      const s = sim.nodes[i]!.state;
      registers[next++] = s.q!;
      registers[next++] = s.qu!;
      registers[next++] = s.lastClk!;
    }
    const states = this.stateful.map((i): [number, NodeState] => [
      i,
      structuredClone(sim.nodes[i]!.state),
    ]);
    let bytes = nets.reduce((n, a) => n + a.byteLength, registers.byteLength) + states.length * 256;
    for (const [, state] of states) {
      for (const lane of [state, state.upper]) {
        if (lane)
          for (const v of Object.values(lane)) if (ArrayBuffer.isView(v)) bytes += v.byteLength;
      }
    }
    for (const discarded of this.frames.splice(this.index + 1)) this.bytes -= discarded.bytes;
    this.frames.push({ nets, registers, states, ticks: sim.ticks, waves: sim.waves, bytes });
    this.bytes += bytes;
    while (this.frames.length > 1 && (this.frames.length > 256 || this.bytes > 24 * 1024 * 1024))
      this.bytes -= this.frames.shift()!.bytes;
    this.index = this.frames.length - 1;
  }
  /** Overlay the recorded levels of a one-bit net, leaving unsampled edges untouched. */
  readBits(net: number, netCount: number, start: number, levels: Int8Array) {
    if (net < 0 || net >= netCount) return;
    for (let i = this.index; i >= 0; i--) {
      const { ticks, nets } = this.frames[i]!;
      if (ticks < start) break;
      if (ticks - start >= levels.length) continue;
      const unknown =
        recordedWord(nets[1]!, netCount, net) || recordedWord(nets[4]!, netCount, net);
      levels[ticks - start] = unknown ? -1 : (recordedWord(nets[0]!, netCount, net) ?? -1);
      // A live edit can add another checkpoint at the same tick.
      while (i > 0 && this.frames[i - 1]!.ticks === ticks) i--;
    }
  }
  // Compare the same pin across instances, without moving the live simulator
  // until a difference is found. Include unknown, high and floating bits.
  firstDifference(groups: number[][], netCount: number) {
    for (const [index, frame] of this.frames.entries()) {
      for (const [group, nets] of groups.entries()) {
        if (nets.length < 2 || nets.some((n) => n < 0 || n >= netCount)) continue;
        for (const lane of frame.nets) {
          if (!lane.length) continue;
          const first = recordedWord(lane, netCount, nets[0]!);
          for (let i = 1; i < nets.length; i++) {
            if (recordedWord(lane, netCount, nets[i]!) !== first) return { index, group };
          }
        }
      }
    }
    return null;
  }
  /** Prefer the newest edit at this edge, including any live memory pokes. */
  seekEdge(sim: Engine, ticks: number) {
    for (let i = this.frames.length - 1; i >= 0; i--) {
      if (this.frames[i]!.ticks === ticks) return i === this.index || this.seek(sim, i);
    }
    return false;
  }
  seek(sim: Engine, index: number, force = false) {
    const frame = this.frames[index];
    if (!frame || sim.busy || (!force && index === this.index)) return false;
    this.index = index;
    [sim.v, sim.u, sim.high, sim.highUnknown, sim.z].forEach((a, i) =>
      restoreNets(a, frame.nets[i]!),
    );
    let next = 0;
    for (const i of this.registers) {
      sim.nodes[i]!.state = {
        q: frame.registers[next++]!,
        qu: frame.registers[next++]!,
        lastClk: frame.registers[next++]! | 0, // Unknown clock is -1.
      };
    }
    for (const [i, state] of frame.states) sim.nodes[i]!.state = structuredClone(state);
    sim.ticks = frame.ticks;
    sim.waves = frame.waves;
    sim.lastWave.clear();
    sim.explanation.clear();
    sim.settleFailure = null;
    sim.history = [];
    sim.record(false);
    sim.notify();
    return true;
  }
}
