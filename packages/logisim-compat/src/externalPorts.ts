import type { LogisimCircuit, LogisimComponent } from "./model";
import type { ComponentPort } from "./ports";

/** External-format anchors, independently measured against the pinned 4.1.0 JAR.
 * Kept separate from the old scalar fixture geometry in ports.ts.
 * Undefined means this appearance has not yet been established, never a guess.
 */
export function externalPortsForComponent(
  component: LogisimComponent,
  circuits: readonly LogisimCircuit[] = [],
): readonly ComponentPort[] | undefined {
  const origin = component.location;
  if (!origin) return undefined;
  const type = component.mapping.typeId;
  const facing = component.facing ?? "east";
  if (!["east", "south", "west", "north"].includes(facing)) return undefined;
  const at = (x: number, y: number) => {
    const offset =
      facing === "south"
        ? { x: -y, y: x }
        : facing === "west"
          ? { x: -x, y: -y }
          : facing === "north"
            ? { x: y, y: -x }
            : { x, y };
    return { x: origin.x + offset.x, y: origin.y + offset.y };
  };
  const port = (id: string, direction: "in" | "out", x: number, y: number): ComponentPort => ({
    id,
    direction,
    point: at(x, y),
  });
  if (component.subcircuitRef) {
    const child = circuits.find(circuit => circuit.name === component.subcircuitRef);
    if (!child || !["classic", undefined].includes(child.attributes.appearance) || [...child.opaqueElements, ...child.metadataElements].some(element => element.tag === "appear")) return undefined;
    const pins = child.components.filter(pin => ["C-INPUT", "C-OUTPUT"].includes(pin.mapping.typeId ?? "") && pin.name.toLowerCase() === "pin");
    const inputs = pins.filter(pin => pin.mapping.typeId === "C-INPUT"), outputs = pins.filter(pin => pin.mapping.typeId === "C-OUTPUT");
    if (!outputs.length || inputs.some(pin => (pin.facing ?? "east") !== "east") || outputs.some(pin => pin.facing !== "west")) return undefined;
    const order = (a: LogisimComponent, b: LogisimComponent) => (a.location?.y ?? 0) - (b.location?.y ?? 0) || (a.location?.x ?? 0) - (b.location?.x ?? 0);
    // The classic symbol is anchored at the first east pin. Logisim
    // centers the shorter side in whole 10-unit steps, toward the top.
    const inputOffset = Math.trunc((outputs.length - inputs.length) / 2);
    return [...inputs.sort(order).map((pin, index) => port(pin.id, "in", -30, (index + inputOffset) * 10)), ...outputs.sort(order).map((pin, index) => port(pin.id, "out", 0, index * 10))];
  }
  if (component.name.toLowerCase() === "splitter") {
    const count = Number(component.attributes.fanout ?? 2), width = Number(component.attributes.incoming ?? component.attributes.bitwidth ?? 2);
    if (!Number.isInteger(count) || count < 2 || count > 64 || width !== count || ![undefined, "left"].includes(component.attributes.appear) || Number(component.attributes.spacing ?? 1) !== 1) return undefined;
    if (Object.entries(component.attributes).some(([key, value]) => /^bit\d+$/.test(key) && Number(value) !== Number(key.slice(3)) + 1)) return undefined;
    return [port("bus", "in", 0, 0), ...Array.from({ length: count }, (_, i) => port(`bit${i}`, "in", 20, (i - count) * 10))];
  }
  if (component.name.toLowerCase() === "comparator") return [port("a", "in", -40, -10), port("b", "in", -40, 10), port("gt", "out", 0, -10), port("eq", "out", 0, 0), port("lt", "out", 0, 10)];
  if (component.name.toLowerCase() === "rom") {
    if (![undefined, "single"].includes(component.attributes.line)) return undefined;
    return [port("a", "in", 0, 10), port("q", "out", 240, 60)];
  }
  if (component.name.toLowerCase() === "ram") {
    if (![undefined, "bibus"].includes(component.attributes.databus) || component.attributes.asyncread !== "true" || ![undefined, "false"].includes(component.attributes.clearpin) || ![undefined, "rising"].includes(component.attributes.trigger)) return undefined;
    return [port("a", "in", 0, 10), port("q", "out", 240, 90), port("d", "in", 0, 90), port("oe", "in", 0, 60), port("we", "in", 0, 50), port("clk", "in", 0, 70)];
  }
  if (component.name.toLowerCase() === "counter") {
    if (![undefined, "rising"].includes(component.attributes.trigger) || ![undefined, "wrap"].includes(component.attributes.ongoal)) return undefined;
    return component.attributes.appearance === "classic"
      ? [port("q", "out", 0, 0), port("loadData", "in", -30, 0), port("clk", "in", -20, 20), port("clr", "in", -10, 20), port("load", "in", -30, -10), port("up", "in", -20, -20), port("en", "in", -30, 10), port("c", "out", 0, 10)]
      : [port("q", "out", 190, 110), port("loadData", "in", 0, 110), port("clk", "in", 0, 80), port("clr", "in", 0, 20), port("load", "in", 0, 30), port("up", "in", 0, 50), port("en", "in", 0, 70), port("c", "out", 190, 50)];
  }
  if (component.name === "Demultiplexer") {
    const { select, enable, size, selloc, tristate } = component.attributes;
    const bits = Number(select ?? 1);
    if (facing !== "east" || ![1, 2, 3].includes(bits) || enable !== "false" ||
        Number(size ?? 40) !== 40 || (selloc && selloc !== "bl") || (tristate && tristate !== "false")) return undefined;
    const count = 1 << bits;
    return [
      ...Array.from({ length: count }, (_, i) => port("o" + i, "out", bits === 1 ? 30 : 40, bits === 1 ? i * 20 - 10 : (i - count / 2) * 10)),
      port("s", "in", 20, bits === 3 ? 40 : 20),
      port("i", "in", 0, 0),
    ];
  }
  if (type === "C-MUX2") {
    const select = Number(component.attributes.select ?? 1), size = Number(component.attributes.size ?? 40);
    if (![1, 2, 3].includes(select) || size !== 40 || ![undefined, "false", "true"].includes(component.attributes.enable) || ![undefined, "bl", "tr"].includes(component.attributes.selloc)) return undefined;
    const count = 1 << select, depth = select === 1 ? 30 : 40;
    const positions = select === 1 ? [-10, 10] : Array.from({ length: count }, (_, i) => (i - count / 2) * 10);
    // Data numbering follows the page, while select and enable share a physical edge.
    const order = facing === "south" || facing === "west" ? -1 : 1;
    const side = facing === "west" || facing === "north" ? -1 : 1;
    const control = side * (select === 3 ? 40 : 20) * (component.attributes.selloc === "tr" ? -1 : 1);
    return [
      ...positions.map((y, i) => port(`d${i}`, "in", -depth, y * order)),
      port("s", "in", -20, control),
      ...(component.attributes.enable === "true" ? [port("en", "in", -10, control)] : []),
      port("o", "out", 0, 0),
    ];
  }
  if (type === "C-ADDER") return [port("a", "in", -40, -10), port("b", "in", -40, 10), port("s", "out", 0, 0), port("ci", "in", -20, -20), port("co", "out", -20, 20)];
  if (type === "C-REGISTER") {
    if (![undefined, "rising"].includes(component.attributes.trigger)) return undefined;
    const dff = component.name.toLowerCase() === "d flip-flop", classic = component.attributes.appearance === "classic";
    if (dff) return classic
      ? [port("d", "in", -40, 20), port("clk", "in", -40, 0), port("q", "out", 0, 0), port("qn", "out", 0, 20), port("asyncClr", "in", -10, 30), port("asyncSet", "in", -30, 30)]
      : [port("d", "in", -10, 10), port("clk", "in", -10, 50), port("q", "out", 50, 10), port("qn", "out", 50, 50), port("asyncClr", "in", 20, 60), port("asyncSet", "in", 20, 0)];
    return classic
      ? [port("q", "out", 0, 0), port("d", "in", -30, 0), port("clk", "in", -20, 20), port("clr", "in", -10, 20), port("en", "in", -30, 10)]
      : [port("q", "out", 60, 30), port("d", "in", 0, 30), port("clk", "in", 0, 70), port("clr", "in", 30, 90), port("en", "in", 0, 50)];
  }
  if (type === "C-TUNNEL") return [port("t", "in", 0, 0)];
  if (type === "C-CLOCK") return [port("y", "out", 0, 0)];
  if (type === "C-INPUT") return [port("y", "out", 0, 0)];
  if (type === "C-OUTPUT" || type === "C-LED" || type === "C-PROBE") return [port("a", "in", 0, 0)];
  if (type === "C-BUF") {
    if (component.attributes.size !== undefined) return undefined;
    return [port("y", "out", 0, 0), port("a", "in", -20, 0)];
  }
  if (type === "C-NOT") {
    const size = Number(component.attributes.size ?? 30);
    if (size !== 20 && size !== 30) return undefined;
    return [port("y", "out", 0, 0), port("a", "in", -size, 0)];
  }
  if (!["C-AND", "C-OR", "C-XOR", "C-NAND", "C-NOR", "C-XNOR"].includes(type ?? ""))
    return undefined;
  const count = Number(component.attributes.inputs ?? 2);
  if (!Number.isInteger(count) || count < 2 || count > 8) return undefined;
  if (
    Object.entries(component.attributes).some(
      ([key, value]) => key.startsWith("negate") && value !== "false" &&
        (value !== "true" || !/^negate[0-7]$/.test(key) || Number(key.slice(6)) >= count),
    )
  )
    return undefined;
  const size = Number(component.attributes.size ?? 50);
  if (![30, 50, 70].includes(size)) return undefined;
  const parityOffset = type === "C-XOR" || type === "C-XNOR" ? 10 : 0;
  const inversionOffset = type === "C-NAND" || type === "C-NOR" || type === "C-XNOR" ? 10 : 0;
  const depth = size + parityOffset + inversionOffset;
  // Logisim numbers the inputs top-to-bottom or left-to-right even after rotation.
  const reverse = facing === "south" || facing === "west" ? -1 : 1;
  let offsets: number[];
  if (count <= 3) offsets = count === 2 ? [-(size === 30 ? 10 : 20), size === 30 ? 10 : 20] : [-(size === 30 ? 10 : size === 70 ? 30 : 20), 0, size === 30 ? 10 : size === 70 ? 30 : 20];
  else if (count === 4 && size === 70) offsets = [-30, -10, 10, 30];
  else offsets = Array.from({ length: count }, (_, index) => (index - Math.floor(count / 2) + (count % 2 === 0 && index >= count / 2 ? 1 : 0)) * 10);
  return [port("y", "out", 0, 0), ...offsets.map((y, index) => {
    // Each input bubble moves only its own terminal one Logisim grid step outwards.
    const bubble = component.attributes[`negate${index}`] === "true" ? 10 : 0;
    return port(index === 0 ? "a" : index === 1 ? "b" : `i${index}`, "in", -depth - bubble, y * reverse);
  })];
}
