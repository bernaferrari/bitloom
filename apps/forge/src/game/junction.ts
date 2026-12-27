import { junctionExamples, type StateCount } from "./labMarkers";
import { tx, type Locale } from "../i18n";
import type { Circuit, Part, Project } from "../model/types";
import { uid } from "../state/store";

export type { StateCount } from "./labMarkers";
export { junctionExamples } from "./labMarkers";

// Each character is one clock interval. Two red lights separate changes of direction
// on the longer cycles. A car can shorten the main green and extend the side green.
const phases = { 5: "GYRgy", 10: "GGGYRgggyR", 20: "GGGGGGGGYYRggggggyyR" };
const lamps: Record<string, number> = { G: 4 + 8, Y: 2 + 8, R: 1 + 8, g: 1 + 32, y: 1 + 16 };
export function buildJunction(count: StateCount, flat: boolean, locale: Locale = "en"): Project {
  const plan = phases[count];
  const amber = plan.indexOf("Y"),
    side = plan.indexOf("g"),
    end = plan.indexOf("y");
  const next = (request: boolean) =>
    Array.from(plan, (phase, i) => {
      if (phase === "G") {
        if (request && i >= Math.floor(amber / 2)) return amber;
        return Math.min(i + 1, amber - 1);
      }
      if (phase === "g" && !request && i >= side + Math.floor((end - side) / 2)) return end;
      return (i + 1) % count;
    });
  const words = [next(false), next(true), Array.from(plan, (p) => lamps[p]!)];
  const bits = Math.ceil(Math.log2(count));
  const name = tx(
    {
      en: "Traffic junction",
      pt: "Cruzamento",
      fr: "Carrefour",
      hi: "चौराहा",
      "zh-CN": "十字路口",
      "zh-TW": "十字路口",
    },
    locale,
  );
  const hint = tx(
    {
      en: "Try this: toggle Request, then step the clock.",
      pt: "Experimente: alterne Pedido e avance o relógio.",
      fr: "Essaie de changer Demande, puis avance l’horloge.",
      hi: "अनुरोध बदलकर क्लॉक आगे बढ़ाएँ।",
      "zh-CN": "试试切换请求，然后单步运行时钟。",
      "zh-TW": "試試切換請求，然後單步執行時脈。",
    },
    locale,
  );
  const request = tx(
    { en: "Request", pt: "Pedido", fr: "Demande", hi: "अनुरोध", "zh-CN": "请求", "zh-TW": "請求" },
    locale,
  );
  const c: Circuit = { id: "main", name, parts: [], wires: [], notes: [] };
  const part = (
    id: string,
    kind: string,
    x: number,
    y: number,
    label?: string,
    props: Part["props"] = {},
  ) => {
    c.parts.push({ id, kind, x, y, label, props, rot: 0 });
    return id;
  };
  const wire = (from: string, pin: string, to: string, input: string, via?: [number, number][]) => {
    c.wires.push({
      id: "w_" + to + "_" + input,
      from: { part: from, pin },
      to: { part: to, pin: input },
      ...(via ? { via: via.map(([x, y]) => ({ x, y })) } : {}),
    });
  };
  const lamp = (i: number, x: number, y: number) =>
    part("light" + i, "led", x, y, ["A · R", "A · Y", "A · G", "B · R", "B · Y", "B · G"][i], {
      color: ["#ff525a", "#ffb321", "#20da83"][i % 3]!,
    });
  const muxX = flat ? 94 : 28;
  const mid = flat ? 6 * bits + 4 : 6;
  part("clock", "clock", 0, mid + 3, "CLK");
  part("state", "reg", 9, mid - 1, "Q", { bits });
  part("request", "switch", flat ? muxX - 7 : 10, mid + 9, request);
  part("choose", "mux", muxX, mid - 3, undefined, { bits, sel: 1 });
  wire("clock", "o", "state", "clk");
  wire("request", "o", "choose", "s", [[muxX + 2, mid + 10]]);
  wire("choose", "o", "state", "d", [
    [muxX + 7, mid],
    [muxX + 7, -5],
    [6, -5],
    [6, mid],
  ]);
  if (!flat) {
    ["D0", "D1", "RGB"].forEach((id, i) => {
      const y = [0, 8, 20][i]!;
      part(id, "rom", 18, y, id, {
        addr: bits,
        bits: i === 2 ? 6 : bits,
        data: words[i]!.map((w) => w.toString(16)).join(" "),
      });
      wire("state", "q", id, "a", [
        [16, mid],
        [16, y + 2],
      ]);
      if (i < 2)
        wire(id, "q", "choose", "d" + i, [
          [26, y + 2],
          [26, mid - 1 + 2 * i],
        ]);
    });
    part("lamps", "split", 29, 21, undefined, { bits: 6 });
    wire("RGB", "q", "lamps", "i");
    for (let i = 0; i < 6; i++) {
      const y = 15 + i * 4 + (i >= 3 ? 2 : 0);
      const x = [34, 36, 38, 38, 36, 34][i]!;
      wire("lamps", "b" + i, lamp(i, 42, y), "i", [
        [x, i + 22],
        [x, y + 1],
      ]);
    }
  } else {
    // Expand all three lookup tables into comparators and OR trees. Only standard parts
    // are used, so both versions can be edited, exported and independently simulated.
    for (let i = 0; i < count; i++) {
      const y = 7 * i;
      part("k" + i, "const", 20, y + 2, undefined, { bits, value: i });
      part("s" + i, "cmp", 26, y, "S" + i, { bits });
      wire("state", "q", "s" + i, "a", [
        [17, mid],
        [17, y + 1],
      ]);
      wire("k" + i, "o", "s" + i, "b");
    }
    for (let bank = 0; bank < 3; bank++) {
      const word = words[bank]!,
        width = bank === 2 ? 6 : bits;
      const top = bank * (bits * 9 + 6);
      if (bank < 2) {
        part("bus" + bank, "merge", 78, top + 3 * bits, undefined, { bits });
        wire("bus" + bank, "o", "choose", "d" + bank);
      }
      for (let bit = 0; bit < width; bit++) {
        const y = top + bit * 9,
          key = bank + "_" + bit;
        const matches = word.flatMap((value, i) => (value & (1 << bit) ? [i] : []));
        const groups: { part: string; pin: string }[] = [];
        for (let offset = 0; offset < matches.length; offset += 8) {
          const group = matches.slice(offset, offset + 8);
          if (group.length === 1) groups.push({ part: "s" + group[0], pin: "eq" });
          else {
            const id = part("or" + key + "_" + offset, "or", 56 + offset, y, undefined, {
              inputs: group.length,
            });
            group.forEach((i, n) => wire("s" + i, "eq", id, "i" + n));
            groups.push({ part: id, pin: "o" });
          }
        }
        let result = groups[0]!;
        if (groups.length > 1) {
          const id = part("union" + key, "or", 71, y, undefined, { inputs: groups.length });
          groups.forEach((g, n) => wire(g.part, g.pin, id, "i" + n));
          result = { part: id, pin: "o" };
        }
        if (bank < 2) wire(result.part, result.pin, "bus" + bank, "b" + bit);
        else wire(result.part, result.pin, lamp(bit, 82, y + 1), "i");
      }
    }
  }
  c.notes.push({ id: "guide", x: 0, y: -11, text: hint, color: "#94a3b8" });
  const project: Project = {
    id: uid("p_"),
    name: name + " · " + count,
    main: c.id,
    circuits: { [c.id]: c },
    updatedAt: Date.now(),
  };
  junctionExamples.set(project, { count, flat });
  return project;
}
