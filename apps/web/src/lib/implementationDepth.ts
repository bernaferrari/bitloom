import type { LocaleId } from "./i18n";
/**
 * Multi-resolution implementation depth.
 * Detail is a property of a part — not a separate game mode.
 *
 * Behavior → Boolean → Gate → CMOS → Timed
 */

export type ImplementationLevel = "behavior" | "boolean" | "gate" | "cmos" | "timed";

export const IMPLEMENTATION_LEVELS: {
  id: ImplementationLevel;
  title: string;
  short: string;
  blurb: string;
}[] = [
  { id: "behavior", title: "Interface", short: "I/O", blurb: "Ports and contract only." },
  { id: "boolean", title: "Boolean", short: "Bool", blurb: "Truth / expression form." },
  { id: "gate", title: "Logic", short: "Gates", blurb: "AND/OR/NOT network." },
  { id: "cmos", title: "Devices", short: "CMOS", blurb: "Pull-up / pull-down networks." },
  { id: "timed", title: "Timed", short: "τ", blurb: "Delay and timing paths (later)." },
];

export type FetKind = "nmos" | "pmos";

/** Switch-level FET in a teaching network (not SPICE). */
export type Fet = {
  id: string;
  kind: FetKind;
  /** Gate net name. */
  gate: string;
  /** Source-side net. */
  a: string;
  /** Drain-side net. */
  b: string;
};

export type CmosNetwork = {
  id: string;
  title: string;
  /** Gate type this implements. */
  gateTypeId: string;
  inputs: string[];
  output: string;
  /** Supply / ground net names. */
  vdd: string;
  gnd: string;
  fets: Fet[];
  /** Expected transistor count for static CMOS. */
  fetCount: number;
  notes: string[];
};

export type GateNode = {
  id: string;
  typeId: "C-NOT" | "C-AND" | "C-OR" | "C-NAND" | "C-NOR" | "C-XOR" | "C-XNOR";
  inputs: string[];
  output: string;
};

export type BooleanNetwork = {
  id: string;
  title: string;
  inputs: string[];
  outputs: string[];
  gates: GateNode[];
  /** Optional expression for display. */
  expr?: string | undefined;
};

/** Standard openable cells. */
export const CMOS_CELLS: CmosNetwork[] = [
  {
    id: "cell.inv",
    title: "CMOS inverter",
    gateTypeId: "C-NOT",
    inputs: ["A"],
    output: "Y",
    vdd: "VDD",
    gnd: "GND",
    fetCount: 2,
    fets: [
      { id: "p1", kind: "pmos", gate: "A", a: "VDD", b: "Y" },
      { id: "n1", kind: "nmos", gate: "A", a: "Y", b: "GND" },
    ],
    notes: [
      "pMOS on top pulls Y to VDD when A is low.",
      "nMOS on bottom pulls Y to GND when A is high.",
      "Always inverting: path to VDD and path to GND are complements.",
    ],
  },
  {
    id: "cell.nand2",
    title: "CMOS NAND2",
    gateTypeId: "C-NAND",
    inputs: ["A", "B"],
    output: "Y",
    vdd: "VDD",
    gnd: "GND",
    fetCount: 4,
    fets: [
      { id: "p1", kind: "pmos", gate: "A", a: "VDD", b: "Y" },
      { id: "p2", kind: "pmos", gate: "B", a: "VDD", b: "Y" },
      { id: "n1", kind: "nmos", gate: "A", a: "Y", b: "mid" },
      { id: "n2", kind: "nmos", gate: "B", a: "mid", b: "GND" },
    ],
    notes: [
      "Parallel pMOS: either input low can pull Y up.",
      "Series nMOS: both inputs high needed to pull Y down.",
      "Y = NOT (A AND B).",
    ],
  },
  {
    id: "cell.nor2",
    title: "CMOS NOR2",
    gateTypeId: "C-NOR",
    inputs: ["A", "B"],
    output: "Y",
    vdd: "VDD",
    gnd: "GND",
    fetCount: 4,
    fets: [
      { id: "p1", kind: "pmos", gate: "A", a: "VDD", b: "midp" },
      { id: "p2", kind: "pmos", gate: "B", a: "midp", b: "Y" },
      { id: "n1", kind: "nmos", gate: "A", a: "Y", b: "GND" },
      { id: "n2", kind: "nmos", gate: "B", a: "Y", b: "GND" },
    ],
    notes: [
      "Series pMOS: both inputs low to pull Y up.",
      "Parallel nMOS: either input high pulls Y down.",
      "Y = NOT (A OR B).",
    ],
  },
];

export function cmosCellForGate(typeId: string): CmosNetwork | undefined {
  const map: Record<string, string> = {
    "C-NOT": "cell.inv",
    "C-NAND": "cell.nand2",
    "C-NOR": "cell.nor2",
    // AND/OR are non-inverting — compose as NAND+NOT / NOR+NOT in elaborate
  };
  const id = map[typeId];
  return CMOS_CELLS.find((c) => c.id === id);
}

export function cmosCellById(id: string): CmosNetwork | undefined {
  return CMOS_CELLS.find((c) => c.id === id);
}

/** Teaching sim: resolve output for known cells from input bits. */
export function evalCmosCell(
  cell: CmosNetwork,
  inputs: Record<string, "0" | "1">,
): "0" | "1" | "X" {
  if (cell.id === "cell.inv") {
    const a = inputs.A;
    if (a !== "0" && a !== "1") return "X";
    return a === "0" ? "1" : "0";
  }
  if (cell.id === "cell.nand2") {
    const a = inputs.A;
    const b = inputs.B;
    if ((a !== "0" && a !== "1") || (b !== "0" && b !== "1")) return "X";
    return a === "1" && b === "1" ? "0" : "1";
  }
  if (cell.id === "cell.nor2") {
    const a = inputs.A;
    const b = inputs.B;
    if ((a !== "0" && a !== "1") || (b !== "0" && b !== "1")) return "X";
    return a === "0" && b === "0" ? "1" : "0";
  }
  return "X";
}

export type CmosCheck = {
  ok: boolean;
  fetCount: number;
  expectedFetCount: number;
  hasPullUp: boolean;
  hasPullDown: boolean;
  notes: string[];
};

export function checkCmosNetwork(cell: CmosNetwork): CmosCheck {
  const p = cell.fets.filter((f) => f.kind === "pmos");
  const n = cell.fets.filter((f) => f.kind === "nmos");
  const hasPullUp = p.some((f) => f.a === cell.vdd || f.b === cell.vdd);
  const hasPullDown = n.some((f) => f.a === cell.gnd || f.b === cell.gnd);
  const notes: string[] = [];
  if (!hasPullUp) notes.push("No path from output network toward VDD via pMOS.");
  if (!hasPullDown) notes.push("No path from output network toward GND via nMOS.");
  if (cell.fets.length !== cell.fetCount) {
    notes.push(`FET count ${cell.fets.length} ≠ expected ${cell.fetCount}.`);
  }
  if (p.length === 0) notes.push("Missing pMOS devices.");
  if (n.length === 0) notes.push("Missing nMOS devices.");
  return {
    ok:
      hasPullUp &&
      hasPullDown &&
      cell.fets.length === cell.fetCount &&
      p.length > 0 &&
      n.length > 0,
    fetCount: cell.fets.length,
    expectedFetCount: cell.fetCount,
    hasPullUp,
    hasPullDown,
    notes,
  };
}

/** Can this Boolean function be a single static CMOS gate? (inverting + series/parallel dual). */
export function canBeSingleStaticCmos(
  expr: "NOT" | "NAND" | "NOR" | "AND" | "OR" | "XOR" | "XNOR",
): {
  ok: boolean;
  reason: string;
} {
  switch (expr) {
    case "NOT":
    case "NAND":
    case "NOR":
      return { ok: true, reason: "Inverting function — complementary networks exist." };
    case "AND":
      return {
        ok: false,
        reason:
          "AND is non-inverting. Use NAND + inverter (or AOI structure), not one static CMOS stage.",
      };
    case "OR":
      return {
        ok: false,
        reason: "OR is non-inverting. Use NOR + inverter for static CMOS.",
      };
    case "XOR":
      return {
        ok: false,
        reason: "XOR is not a single complementary series/parallel stage in basic static CMOS.",
      };
    case "XNOR":
      return {
        ok: false,
        reason:
          "XNOR (equality) is not one basic static CMOS stage — use XOR+NOT or a complex gate / transmission structure.",
      };
  }
}

const CMOS_REASON_PT: Record<string, string> = {
  "Inverting function — complementary networks exist.":
    "Função inversora — existem redes complementares.",
  "AND is non-inverting. Use NAND + inverter (or AOI structure), not one static CMOS stage.":
    "AND não é inversor. Use NAND + inversor (ou estrutura AOI), não um único estágio CMOS estático.",
  "OR is non-inverting. Use NOR + inverter for static CMOS.":
    "OR não é inversor. Use NOR + inversor para CMOS estático.",
  "XOR is not a single complementary series/parallel stage in basic static CMOS.":
    "XOR não é um único estágio série/paralelo complementar no CMOS estático básico.",
  "XNOR (equality) is not one basic static CMOS stage — use XOR+NOT or a complex gate / transmission structure.":
    "XNOR (igualdade) não é um estágio CMOS estático básico — use XOR+NOT ou porta complexa / transmissão.",
};

export function canBeSingleStaticCmosCopy(
  expr: Parameters<typeof canBeSingleStaticCmos>[0],
  locale: LocaleId,
): { ok: boolean; reason: string; yesNo: string } {
  const r = canBeSingleStaticCmos(expr);
  const reason = locale === "pt-BR" ? CMOS_REASON_PT[r.reason] || r.reason : r.reason;
  return {
    ok: r.ok,
    reason,
    yesNo: locale === "pt-BR" ? (r.ok ? "sim" : "não") : r.ok ? "yes" : "no",
  };
}

let gid = 0;

function fresh(prefix = "g"): string {
  gid += 1;
  return `${prefix}${gid}`;
}

export type ElaborateInput =
  | { kind: "not"; a: string }
  | { kind: "and" | "or" | "nand" | "nor" | "xor" | "xnor"; a: string; b: string };

export function elaborateExpr(input: ElaborateInput): BooleanNetwork {
  gid = 0;
  const gates: GateNode[] = [];
  const out = "Y";
  if (input.kind === "not") {
    gates.push({ id: fresh("g"), typeId: "C-NOT", inputs: [input.a], output: out });
    return {
      id: "elab.not",
      title: "NOT",
      inputs: [input.a],
      outputs: [out],
      gates,
      expr: `NOT ${input.a}`,
    };
  }
  if (input.kind === "and") {
    gates.push({ id: fresh("g"), typeId: "C-AND", inputs: [input.a, input.b], output: out });
    return {
      id: "elab.and",
      title: "AND",
      inputs: [input.a, input.b],
      outputs: [out],
      gates,
      expr: `${input.a} AND ${input.b}`,
    };
  }
  if (input.kind === "or") {
    gates.push({ id: fresh("g"), typeId: "C-OR", inputs: [input.a, input.b], output: out });
    return {
      id: "elab.or",
      title: "OR",
      inputs: [input.a, input.b],
      outputs: [out],
      gates,
      expr: `${input.a} OR ${input.b}`,
    };
  }
  if (input.kind === "nand") {
    gates.push({ id: fresh("g"), typeId: "C-NAND", inputs: [input.a, input.b], output: out });
    return {
      id: "elab.nand",
      title: "NAND",
      inputs: [input.a, input.b],
      outputs: [out],
      gates,
      expr: `${input.a} NAND ${input.b}`,
    };
  }
  if (input.kind === "nor") {
    gates.push({ id: fresh("g"), typeId: "C-NOR", inputs: [input.a, input.b], output: out });
    return {
      id: "elab.nor",
      title: "NOR",
      inputs: [input.a, input.b],
      outputs: [out],
      gates,
      expr: `${input.a} NOR ${input.b}`,
    };
  }
  if (input.kind === "xnor") {
    gates.push({ id: fresh("g"), typeId: "C-XNOR", inputs: [input.a, input.b], output: out });
    return {
      id: "elab.xnor",
      title: "XNOR",
      inputs: [input.a, input.b],
      outputs: [out],
      gates,
      expr: `${input.a} XNOR ${input.b}`,
    };
  }
  // xor
  gates.push({ id: fresh("g"), typeId: "C-XOR", inputs: [input.a, input.b], output: out });
  return {
    id: "elab.xor",
    title: "XOR",
    inputs: [input.a, input.b],
    outputs: [out],
    gates,
    expr: `${input.a} XOR ${input.b}`,
  };
}

/** Push a gate network one level: AND→NAND+NOT, OR→NOR+NOT, map cells. */
export function pushGatesTowardCmos(net: BooleanNetwork): {
  net: BooleanNetwork;
  cells: CmosNetwork[];
  warnings: string[];
} {
  const gates: GateNode[] = [];
  const cells: CmosNetwork[] = [];
  const warnings: string[] = [];
  let n = 0;
  const mid = () => {
    n += 1;
    return `n${n}`;
  };

  for (const g of net.gates) {
    if (g.typeId === "C-NOT" || g.typeId === "C-NAND" || g.typeId === "C-NOR") {
      gates.push(g);
      const cell = cmosCellForGate(g.typeId);
      if (cell) cells.push(cell);
    } else if (g.typeId === "C-AND") {
      const m = mid();
      gates.push({ id: fresh("g"), typeId: "C-NAND", inputs: g.inputs, output: m });
      gates.push({ id: fresh("g"), typeId: "C-NOT", inputs: [m], output: g.output });
      cells.push(cmosCellById("cell.nand2")!, cmosCellById("cell.inv")!);
      warnings.push("AND elaborated as NAND + INV for static CMOS.");
    } else if (g.typeId === "C-OR") {
      const m = mid();
      gates.push({ id: fresh("g"), typeId: "C-NOR", inputs: g.inputs, output: m });
      gates.push({ id: fresh("g"), typeId: "C-NOT", inputs: [m], output: g.output });
      cells.push(cmosCellById("cell.nor2")!, cmosCellById("cell.inv")!);
      warnings.push("OR elaborated as NOR + INV for static CMOS.");
    } else if (g.typeId === "C-XOR") {
      gates.push(g);
      warnings.push("XOR has no single basic static CMOS cell in the teaching library.");
    } else if (g.typeId === "C-XNOR") {
      gates.push(g);
      warnings.push(
        "XNOR (equality) has no single basic static CMOS cell — teach XOR+NOT or complex/transmission gate.",
      );
    }
  }
  return {
    net: { ...net, id: net.id + ".cmosish", gates },
    cells,
    warnings,
  };
}

/** Parse tiny code-block bodies into a Boolean network when feasible. */
export function elaborateCodeLine(line: string): BooleanNetwork | null {
  let s = line.toLowerCase().replace(/\s+/g, " ").trim().replace(/;$/, "");
  if (s.startsWith("return ")) s = "y = " + s.slice(7);
  const mNot = s.match(/^(?:y|out|sum|carry|q|z)\s*=\s*(?:not|~|!)\s*\(?\s*([a-z0-9_]+)\s*\)?$/);
  if (mNot) return elaborateExpr({ kind: "not", a: mNot[1]!.toUpperCase() });

  const mWord = s.match(
    /^(?:y|out|sum|carry|q|z)\s*=\s*([a-z0-9_]+)\s+(and|or|nand|nor|xor|xnor)\s+([a-z0-9_]+)$/,
  );
  if (mWord) {
    const a = mWord[1]!.toUpperCase();
    const b = mWord[3]!.toUpperCase();
    const op = mWord[2] as "and" | "or" | "nand" | "nor" | "xor" | "xnor";
    return elaborateExpr({ kind: op, a, b } as ElaborateInput);
  }

  const mSym = s.match(/^(?:y|out|sum|carry|q|z)\s*=\s*([a-z0-9_]+)\s*(&|\||\^)\s*([a-z0-9_]+)$/);
  if (mSym) {
    const a = mSym[1]!.toUpperCase();
    const b = mSym[3]!.toUpperCase();
    if (mSym[2] === "&") return elaborateExpr({ kind: "and", a, b });
    if (mSym[2] === "|") return elaborateExpr({ kind: "or", a, b });
    return elaborateExpr({ kind: "xor", a, b });
  }
  return null;
}

/** Multi-line teaching code → network (half-adder etc.). */
export function elaborateCodeBlock(src: string): BooleanNetwork | null {
  const lines = src
    .split(/\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith("#") &&
        !l.startsWith("//") &&
        !l.startsWith("def ") &&
        !l.startsWith("function ") &&
        l !== "pass" &&
        l !== "endfunction",
    );

  const joined = lines.join("\n").toLowerCase();
  if (
    (/sum\s*=\s*a\s*\^\s*b/.test(joined) || /sum\s*=\s*a\s+xor\s+b/.test(joined)) &&
    (/carry\s*=\s*a\s*&\s*b/.test(joined) || /carry\s*=\s*a\s+and\s+b/.test(joined))
  ) {
    return {
      id: "elab.halfadd",
      title: "Half adder",
      inputs: ["A", "B"],
      outputs: ["Sum", "Carry"],
      gates: [
        { id: "g_sum", typeId: "C-XOR", inputs: ["A", "B"], output: "Sum" },
        { id: "g_c", typeId: "C-AND", inputs: ["A", "B"], output: "Carry" },
      ],
      expr: "Sum=A⊕B, Carry=A∧B",
    };
  }

  const nets: BooleanNetwork[] = [];
  for (const line of lines) {
    if (!/=/.test(line) && !line.startsWith("return")) continue;
    const n = elaborateCodeLine(line);
    if (n) nets.push(n);
  }
  if (nets.length === 0) return null;
  if (nets.length === 1) return nets[0]!;
  const inputs = new Set<string>();
  const outputs: string[] = [];
  const gates: GateNode[] = [];
  for (const n of nets) {
    n.inputs.forEach((i) => inputs.add(i));
    outputs.push(...n.outputs);
    gates.push(...n.gates);
  }
  return {
    id: "elab.multi",
    title: "Code block",
    inputs: [...inputs],
    outputs,
    gates,
    expr: nets
      .map((n) => n.expr)
      .filter(Boolean)
      .join("; "),
  };
}

export function defaultLevelForType(typeId: string): ImplementationLevel {
  if (typeId.startsWith("C-") && cmosCellForGate(typeId)) return "gate";
  if (typeId === "C-CODE") return "behavior";
  return "gate";
}

export function levelsAvailableForType(typeId: string): ImplementationLevel[] {
  const base: ImplementationLevel[] = ["behavior", "gate"];
  if (
    cmosCellForGate(typeId) ||
    typeId === "C-AND" ||
    typeId === "C-OR" ||
    typeId === "C-XOR" ||
    typeId === "C-XNOR"
  ) {
    return ["behavior", "boolean", "gate", "cmos"];
  }
  if (typeId === "C-CODE") return ["behavior", "boolean", "gate", "cmos"];
  return base;
}
