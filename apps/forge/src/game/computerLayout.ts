import type { Project } from "../model/types";

type Anchors = Record<string, [number, number]>;
// Keep feedback outside the forward path and align the four repeated packages.
const layout: Record<string, Anchors> = {
  lane: {
    IR: [0, 1],
    k0: [12, -2],
    k1: [20, -2],
    k2: [20, 5],
    k7: [20, 12],
    X: [0, -12],
    Y: [0, -7],
    k3: [30, -6],
    k4: [46, -4],
    k5: [46, 7],
    k6: [46, 16],
    k8: [59, 3],
    CLK: [48, 32],
    EN: [48, 27],
    R: [72, 16],
    MASK: [61, 39],
    k9: [75, 38],
    ink: [85, 25],
    RGB: [98, 26],
  },
  fabric: {
    WE: [0, 0],
    RE: [0, 7],
    ADDRESS: [0, 17],
    DATA: [0, 27],
    ROW: [0, 37],
    CLK: [0, 53],
    k0: [12, 13],
    k1: [18, 12],
    k2: [27, 4],
    k3: [32, -3],
    launch: [39, -4],
    k4: [38, 9],
    k5: [48, 3],
    arb: [59, 0],
    k6: [17, 36],
    k7: [18, 43],
    k8: [26, 36],
    k9: [66, 20],
    ram: [79, 21],
    cache: [95, 32],
    k12: [112, 43],
    k11: [39, 55],
    k10: [47, 49],
    divider: [56, 52],
    RETURN: [126, 24],
    MASK: [126, 36],
    READY: [126, 44],
    GCLK: [126, 54],
  },
  line: {
    ROW: [0, 0],
    DATA: [0, 20],
    FILL: [0, -11],
    FLUSH: [0, -17],
    CLK: [0, 45],
    k0: [17, -16],
    valid: [31, -14],
    tag: [31, -2],
    k1: [16, 7],
    k2: [31, 7],
    line: [47, 13],
    k3: [48, -1],
    k4: [60, -9],
    HIT: [73, -8],
    MASK: [73, 14],
  },
  sequencer: {
    READY: [0, 30],
    CLK: [0, 38],
    k0: [12, 22],
    k1: [22, 20],
    k2: [11, 5],
    k3: [18, 1],
    k4: [20, 11],
    boundary: [14, 12],
    k5: [32, 3],
    phase: [43, 2],
    k6: [19, -13],
    k7: [29, -15],
    k8: [34, 26],
    row: [46, -15],
    k9: [58, 0],
    k10: [54, 22],
    k11: [63, 21],
    k12: [69, 0],
    shader: [80, 0],
    k13: [69, 9],
    k14: [70, 17],
    k15: [80, 9],
    k16: [80, 24],
    k17: [72, 32],
    k18: [80, 33],
    ROW: [96, -14],
    IR: [96, 1],
    X: [96, 11],
    EXEC: [96, 25],
    DRAW: [96, 34],
  },
  gpu: {
    MASK: [0, 22],
    READY: [0, 4],
    CLK: [0, 31],
    seq: [17, 2],
    simd: [44, 13],
    ROW: [73, -8],
    X: [73, -2],
    Y: [73, 4],
    RGB: [73, 18],
    WE: [73, 25],
    TICK: [73, 31],
  },
  vector: {
    IR: [0, 0],
    ROW: [0, 8],
    EN: [0, 16],
    CLK: [0, 24],
    MASK: [0, 41],
    X: [0, 70],
    k0: [15, 34],
    k1: [17, 69],
    k2: [26, 69],
    k3: [15, 7],
    k4: [25, 7],
    k13: [61, 72],
    k14: [77, 35],
    RGB: [90, 39],
  },
  quad: {
    IR: [0, 0],
    Y: [0, 8],
    EN: [0, 16],
    CLK: [0, 24],
    MASK: [0, 33],
    HI: [0, 45],
    PICK: [0, 68],
    k0: [13, 32],
    k13: [77, 31],
    RGB: [90, 35],
  },
  data: { Y: [0, 0], DATA: [0, 6], LOAD: [0, 14], k0: [21, 1], WD: [34, 3] },
  arbiter: {
    WE: [0, 0],
    RE: [0, 4],
    REQUEST: [0, 13],
    k0: [17, 1],
    k1: [28, 6],
    k2: [38, 7],
    k3: [38, 15],
    CPU: [51, 2],
    GRANT: [51, 8],
    WAIT: [51, 16],
  },
};
for (let i = 0; i < 4; i++) {
  const v = layout.vector!,
    q = layout.quad!;
  const y = i * 20;
  v["quad" + i] = [53, y];
  v["k" + (5 + 2 * i)] = [37, y + 7];
  v["k" + (6 + 2 * i)] = [44, y + 10];
  q["lane" + i] = [53, y];
  q["k" + (1 + 3 * i)] = [24, y];
  q["k" + (2 + 3 * i)] = [24, y + 4];
  q["k" + (3 + 3 * i)] = [35, y + 1];
}
export function layoutComputer(p: Project, external: boolean) {
  const sheets: Record<string, Anchors> = external
    ? {
        ...layout,
        timing: {
          osc: [0, 12],
          divider: [28, 8],
          k0: [18, 6],
          k1: [14, 12],
          CPU: [46, 0],
          GPU: [46, 9],
        },
        sram: { A: [0, 0], D: [0, 4], WE: [0, 8], CLK: [0, 12], ram: [18, 3], Q: [36, 6] },
        fabric: {
          ...layout.fabric,
          READ: [76, 26],
          ADDR: [126, 14],
          WRITE: [126, 7],
          STORE: [126, 0],
          TICK: [126, 54],
          k10: [112, 43],
        },
      }
    : layout;
  for (const [id, anchors] of Object.entries(sheets)) {
    if (id === "data" && p.circuits.rvInteger) continue;
    for (const part of p.circuits[id]!.parts) {
      const point = anchors[part.id];
      if (point) [part.x, part.y] = point;
      if (["reg", "ram", "rom"].includes(part.kind)) part.label = part.id;
      if (part.id.startsWith("quad"))
        part.label =
          "Lanes " + Number(part.id.slice(4)) * 4 + "–" + (Number(part.id.slice(4)) * 4 + 3);
      if (part.id.startsWith("lane")) part.label = "Slot " + part.id.slice(4);
    }
  }
}
