import type { Project } from "../model/types";
import { chip, unit, eq } from "./rvUnits";

export const timings = [
  { name: "Ideal", fetch: 1, load: 0, store: 0 },
  { name: "Local RAM", fetch: 4, load: 6, store: 2 },
  { name: "Slow RAM", fetch: 8, load: 16, store: 5 },
];
export type Timing = (typeof timings)[number];
export function memoryUnits(p: Project, timing: Timing) {
  // The miss itself consumes the first fetch cycle. Loads and stores
  // have a separate response edge when the memory stage can advance.
  unit(p, "rvTiming", "Memory latency", {}, { FETCH: 5, LOAD: 5, STORE: 5 }, (n) => {
    for (const id of ["fetch", "load", "store"] as const)
      n.add("const", { value: timing[id] - (id === "fetch" ? 1 : 0), bits: 5 }, id);
    return { FETCH: "fetch.o", LOAD: "load.o", STORE: "store.o" };
  });
  for (const q of p.circuits.rvTiming!.parts)
    if (q.kind === "const") q.label = q.id === "fetch" ? "Extra fetch" : q.id;
  unit(p, "rvDelay", "Response timer", { REQUEST: 1, DELAY: 5, CLK: 1 }, { READY: 1 }, (n) => {
    n.add("reg", { bits: 5 }, "Elapsed");
    const busy = n.gate("and", ["REQUEST.o", n.cmp("Elapsed.q", "DELAY.o", 5).lt]);
    n.wire(n.mux([n.k(0, 5), n.adder("Elapsed.q", n.k(1, 5), 5)], busy, 5), "Elapsed.d");
    n.wire("CLK.o", "Elapsed.clk");
    return { READY: n.inv(busy) };
  });
  unit(p, "rvRead", "Load lanes", { WORD: 32, Y: 32, FN: 3 }, { VALUE: 32 }, (n) => {
    const fn = n.split("FN.o", 3),
      w = n.split("WORD.o", 32),
      a = n.split("Y.o", 32);
    const sign = (bits: string[]) =>
      n.merge([
        ...bits,
        ...Array<string>(32 - bits.length).fill(n.gate("and", [n.inv(fn[2]!), bits.at(-1)!])),
      ]);
    const select = (width: number, sel: string) =>
      sign(
        n.split(
          n.mux(
            Array.from({ length: 32 / width }, (_, i) =>
              n.merge(w.slice(i * width, (i + 1) * width)),
            ),
            sel,
            width,
          ),
          width,
        ),
      );
    const b = select(8, n.merge(a.slice(0, 2))),
      h = select(16, a[1]!);
    return { VALUE: n.mux([n.mux([b, h], fn[0]!, 32), "WORD.o"], fn[1]!, 32) };
  });
  unit(p, "rvWrite", "Store lanes", { WORD: 32, DATA: 32, Y: 32, FN: 3 }, { VALUE: 32 }, (n) => {
    const fn = n.split("FN.o", 3),
      w = n.split("WORD.o", 32),
      d = n.split("DATA.o", 32),
      a = n.split("Y.o", 32);
    const addr = n.merge(a.slice(0, 2));
    const bytes = [];
    for (let i = 0; i < 4; i++) {
      const half = eq(n, a[1]!, i >> 1, 1);
      const replace = n.mux([eq(n, addr, i, 2), half], fn[0]!, 1);
      const old = n.merge(w.slice(i * 8, i * 8 + 8));
      const src =
        i % 2
          ? n.mux([n.merge(d.slice(0, 8)), n.merge(d.slice(8, 16))], fn[0]!, 8)
          : n.merge(d.slice(0, 8));
      bytes.push(...n.split(n.mux([old, src], replace, 8), 8));
    }
    return { VALUE: n.mux([n.merge(bytes), "DATA.o"], fn[1]!, 32) };
  });
  dataMemory(p, false);
}
export function dataMemory(p: Project, shared: boolean) {
  const inputs: Record<string, number> = { Y: 32, DATA: 32, FN: 3, LOAD: 1, STORE: 1, TICK: 1 };
  if (shared) inputs.RETURN = 32;
  unit(
    p,
    "data",
    shared ? "Shared port" : "Data memory",
    inputs,
    { WD: 32, READY: 1, WRITE: 32 },
    (n) => {
      const backing = shared ? "RETURN.o" : "ram.q";
      chip(n, "timing", "rvTiming", {});
      const wait = n.mux(["timing.LOAD", "timing.STORE"], "STORE.o", 5);
      chip(n, "timer", "rvDelay", {
        REQUEST: n.any([shared ? "LOAD.o" : "cache.MISS", "STORE.o"]),
        DELAY: wait,
        CLK: "TICK.o",
      });
      chip(n, "write", "rvWrite", { WORD: backing, DATA: "DATA.o", Y: "Y.o", FN: "FN.o" });
      if (!shared) {
        chip(n, "index", "wordIndex", { WORD: "Y.o" });
        const we = n.gate("and", ["STORE.o", "timer.READY"]);
        n.add("ram", { addr: 8, bits: 32 }, "ram");
        n.wire("index.INDEX", "ram.a");
        n.wire("write.VALUE", "ram.d");
        n.wire(we, "ram.we");
        n.wire("TICK.o", "ram.clk");
        chip(n, "cache", "rvCache", {
          INDEX: "index.INDEX",
          DATA: n.mux(["ram.q", "write.VALUE"], "STORE.o", 32),
          READ: "LOAD.o",
          STORE: "STORE.o",
          READY: "timer.READY",
          CLK: "TICK.o",
        });
      }
      chip(n, "read", "rvRead", { WORD: shared ? backing : "cache.Q", Y: "Y.o", FN: "FN.o" });
      return {
        WD: n.mux(["Y.o", n.mux([n.k(0, 32), "read.VALUE"], "timer.READY", 32)], "LOAD.o", 32),
        READY: "timer.READY",
        WRITE: "write.VALUE",
      };
    },
  );
}
