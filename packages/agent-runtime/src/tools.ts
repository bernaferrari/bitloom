export type ToolName = "inspect_circuit" | "place_component" | "connect_pins";

export type ToolCall =
  | { name: "inspect_circuit"; args: { circuitId: string; maxComponents?: number } }
  | { name: "place_component"; args: { typeId: string; x: number; y: number; label?: string } }
  | { name: "connect_pins"; args: { from: string; to: string } };

function asRecord(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object") throw new Error("expected object");
  return v as Record<string, unknown>;
}

function reqString(o: Record<string, unknown>, key: string): string {
  const v = o[key];
  if (typeof v !== "string") throw new Error(`expected string ${key}`);
  return v;
}

function reqNumber(o: Record<string, unknown>, key: string): number {
  const v = o[key];
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`expected number ${key}`);
  return v;
}

export function parseToolCall(input: unknown): ToolCall {
  const rec = asRecord(input);
  const name = rec.name;
  const args = asRecord(rec.args);
  if (name === "inspect_circuit") {
    const out: { circuitId: string; maxComponents?: number } = {
      circuitId: reqString(args, "circuitId"),
    };
    if (typeof args.maxComponents === "number") out.maxComponents = args.maxComponents;
    return { name, args: out };
  }
  if (name === "place_component") {
    const out: { typeId: string; x: number; y: number; label?: string } = {
      typeId: reqString(args, "typeId"),
      x: reqNumber(args, "x"),
      y: reqNumber(args, "y"),
    };
    if (typeof args.label === "string") out.label = args.label;
    return { name, args: out };
  }
  if (name === "connect_pins") {
    return {
      name,
      args: { from: reqString(args, "from"), to: reqString(args, "to") },
    };
  }
  throw new Error(`unknown tool: ${String(name)}`);
}
