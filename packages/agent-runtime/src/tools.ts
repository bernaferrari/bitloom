export type ToolName =
  | "inspect_circuit"
  | "place_component"
  | "connect_pins"
  | "list_palette"
  | "describe_goal"
  | "run_self_check";

export type ToolCall =
  | { name: "inspect_circuit"; args: { circuitId: string; maxComponents?: number } }
  | { name: "place_component"; args: { typeId: string; x: number; y: number; label?: string } }
  | { name: "connect_pins"; args: { from: string; to: string } }
  | { name: "list_palette"; args: { family?: string; limit?: number } }
  | {
      name: "describe_goal";
      args: { missionId?: string; goal?: string; inputs?: string[]; outputs?: string[] };
    }
  | {
      name: "run_self_check";
      args: {
        /** Expected pin levels after place/connect proposal — agent-facing honesty bar. */
        expect?: Array<{ pin: string; level: "0" | "1" | "X" | "Z" }>;
        note?: string;
      };
    };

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
  const args = asRecord(rec.args ?? {});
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
  if (name === "list_palette") {
    const out: { family?: string; limit?: number } = {};
    if (typeof args.family === "string") out.family = args.family;
    if (typeof args.limit === "number") out.limit = args.limit;
    return { name, args: out };
  }
  if (name === "describe_goal") {
    const out: {
      missionId?: string;
      goal?: string;
      inputs?: string[];
      outputs?: string[];
    } = {};
    if (typeof args.missionId === "string") out.missionId = args.missionId;
    if (typeof args.goal === "string") out.goal = args.goal;
    if (Array.isArray(args.inputs)) out.inputs = args.inputs.map(String);
    if (Array.isArray(args.outputs)) out.outputs = args.outputs.map(String);
    return { name, args: out };
  }
  if (name === "run_self_check") {
    const out: {
      expect?: Array<{ pin: string; level: "0" | "1" | "X" | "Z" }>;
      note?: string;
    } = {};
    if (typeof args.note === "string") out.note = args.note;
    if (Array.isArray(args.expect)) {
      out.expect = args.expect.map((row) => {
        const r = asRecord(row);
        const level = reqString(r, "level");
        if (level !== "0" && level !== "1" && level !== "X" && level !== "Z") {
          throw new Error("expect.level must be 0|1|X|Z");
        }
        return { pin: reqString(r, "pin"), level };
      });
    }
    return { name, args: out };
  }
  throw new Error(`unknown tool: ${String(name)}`);
}

/** Core palette families an LLM can place without the full catalog wall. */
export const AGENT_PALETTE: { typeId: string; family: string; blurb: string }[] = [
  { typeId: "C-INPUT", family: "io", blurb: "Driven input pin" },
  { typeId: "C-LED", family: "io", blurb: "Lamp / probe output" },
  { typeId: "C-NOT", family: "gate", blurb: "Inverter" },
  { typeId: "C-AND", family: "gate", blurb: "AND2" },
  { typeId: "C-OR", family: "gate", blurb: "OR2" },
  { typeId: "C-XOR", family: "gate", blurb: "XOR2" },
  { typeId: "C-NAND", family: "gate", blurb: "NAND2" },
  { typeId: "C-NOR", family: "gate", blurb: "NOR2" },
  { typeId: "C-MUX2", family: "mux", blurb: "2:1 mux" },
  { typeId: "C-REGISTER", family: "seq", blurb: "Posedge D flip-flop" },
  { typeId: "C-LATCH", family: "seq", blurb: "Level latch" },
  { typeId: "C-TFF", family: "seq", blurb: "T flip-flop" },
  { typeId: "C-JKFF", family: "seq", blurb: "JK flip-flop" },
  { typeId: "C-CODE", family: "hdl", blurb: "Structural CODE block" },
];
