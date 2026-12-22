import type { Part, Project } from "../../model/types";

// The classic format has no equivalent of the editor's sampled RGB framebuffer.
// Expose the complete display interface as named pins on an export-only copy.
export function withDisplayPins(p: Project): Project {
  const root = p.circuits[p.main]!;
  const screen = root.parts.find((part) => part.id === "display" && part.kind === "screen");
  if (!screen || screen.props.res !== 4 || screen.props.color !== "rgb") return p;
  const pins = [
    ["x", "PixelX", 4],
    ["y", "PixelY", 4],
    ["c", "PixelRGB", 3],
    ["we", "PixelWrite", 1],
    ["clk", "PixelClock", 1],
  ] as const;
  const used = new Set(root.parts.map((part) => part.id));
  const targets = new Map<string, string>();
  const ports: Part[] = pins.map(([pin, label, bits], i) => {
    let id: string = label;
    while (used.has(id)) id += "_";
    used.add(id);
    targets.set(pin, id);
    return {
      id,
      kind: "probe",
      label,
      props: { bits },
      x: screen.x + 4,
      y: screen.y + 3 * i,
      rot: 0,
    };
  });
  const wires = root.wires.map((w) => {
    if (w.to.part !== screen.id) return w;
    const part = targets.get(w.to.pin);
    return part ? { ...w, to: { part, pin: "i" } } : w;
  });
  const parts = [...root.parts.filter((part) => part !== screen), ...ports];
  return { ...p, circuits: { ...p.circuits, [root.id]: { ...root, wires, parts } } };
}
