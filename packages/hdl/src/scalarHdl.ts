import type { Gate, GateKind, Netlist } from "@signal-foundry/simulator-js";

export type ScalarHdlLanguage = "verilog" | "vhdl";

export type ScalarHdlGateCapability = Readonly<Record<ScalarHdlLanguage, boolean>>;

/**
 * Scalar HDL support is intentionally explicit. `satisfies Record<GateKind, ...>` makes a new
 * simulator gate kind a compile error here until both exporters make a deliberate decision.
 */
export const SCALAR_HDL_GATE_CAPABILITIES = {
  AND: { verilog: true, vhdl: true },
  OR: { verilog: true, vhdl: true },
  NOT: { verilog: true, vhdl: true },
  XOR: { verilog: true, vhdl: true },
  XNOR: { verilog: true, vhdl: true },
  NAND: { verilog: true, vhdl: true },
  NOR: { verilog: true, vhdl: true },
  MUX2: { verilog: true, vhdl: true },
  INPUT: { verilog: true, vhdl: true },
  OUTPUT: { verilog: true, vhdl: true },
  BUF: { verilog: true, vhdl: true },
  TRI: { verilog: false, vhdl: false },
  PULL: { verilog: false, vhdl: false },
  DEMUX12: { verilog: false, vhdl: false },
  DECODER24: { verilog: false, vhdl: false },
  HALFADD: { verilog: false, vhdl: false },
  ADDER: { verilog: false, vhdl: false },
  LED: { verilog: true, vhdl: true },
  PROBE: { verilog: false, vhdl: false },
  HEXDIG: { verilog: false, vhdl: false },
  SEVENSEG: { verilog: false, vhdl: false },
  BITBAR: { verilog: false, vhdl: false },
  SCOPE: { verilog: false, vhdl: false },
  ASSERT: { verilog: false, vhdl: false },
  LABEL: { verilog: false, vhdl: false },
  VIA: { verilog: false, vhdl: false },
  CLOCK: { verilog: true, vhdl: true },
  REGISTER: { verilog: true, vhdl: true },
  DFF: { verilog: true, vhdl: true },
  TFF: { verilog: false, vhdl: false },
  JKFF: { verilog: false, vhdl: false },
  LATCH: { verilog: false, vhdl: false },
  SR: { verilog: false, vhdl: false },
  ROM4: { verilog: false, vhdl: false },
  RAM8: { verilog: false, vhdl: false },
  COUNTER: { verilog: false, vhdl: false },
  SHIFTREG4: { verilog: false, vhdl: false },
  ODDPARITY: { verilog: false, vhdl: false },
  DEMUX: { verilog: false, vhdl: false },
  COMPARATOR: { verilog: false, vhdl: false },
  SPLITTER: { verilog: false, vhdl: false },
  BITEXTENDER: { verilog: false, vhdl: false },
  PLA: { verilog: false, vhdl: false },
  CODE: { verilog: false, vhdl: false },
} as const satisfies Readonly<Record<GateKind, ScalarHdlGateCapability>>;

export type ScalarHdlCapability = Readonly<{
  language: ScalarHdlLanguage;
  supportedGateKinds: readonly GateKind[];
  unsupportedGateKinds: readonly GateKind[];
}>;

export type ScalarHdlDiagnosticCode =
  "SCALAR_HDL_UNSUPPORTED_GATE_KIND" | "SCALAR_HDL_INVALID_GATE_INPUTS";

export type ScalarHdlDiagnostic = Readonly<{
  code: ScalarHdlDiagnosticCode;
  severity: "error";
  language: ScalarHdlLanguage;
  gateKind: GateKind;
  message: string;
  source: Readonly<{
    kind: "scalar-netlist-gate";
    gateId: string;
    gateIndex: number;
    outputNode: string;
  }>;
}>;

export type ScalarHdlExportSuccess = Readonly<{
  ok: true;
  language: ScalarHdlLanguage;
  entityName: string;
  capability: ScalarHdlCapability;
  diagnostics: readonly [];
  code: string;
}>;

export type ScalarHdlExportFailure = Readonly<{
  ok: false;
  language: ScalarHdlLanguage;
  entityName: string;
  capability: ScalarHdlCapability;
  diagnostics: readonly ScalarHdlDiagnostic[];
  code: null;
}>;

export type ScalarHdlExportResult = ScalarHdlExportSuccess | ScalarHdlExportFailure;

const MINIMUM_INPUTS = {
  AND: 1,
  OR: 1,
  NOT: 1,
  XOR: 1,
  XNOR: 1,
  NAND: 1,
  NOR: 1,
  MUX2: 3,
  OUTPUT: 1,
  BUF: 1,
  LED: 1,
  REGISTER: 2,
  DFF: 2,
} as const satisfies Partial<Record<GateKind, number>>;

function gateKinds(): GateKind[] {
  return Object.keys(SCALAR_HDL_GATE_CAPABILITIES) as GateKind[];
}

export function getScalarHdlCapability(language: ScalarHdlLanguage): ScalarHdlCapability {
  const supportedGateKinds: GateKind[] = [];
  const unsupportedGateKinds: GateKind[] = [];
  for (const gateKind of gateKinds()) {
    (SCALAR_HDL_GATE_CAPABILITIES[gateKind][language]
      ? supportedGateKinds
      : unsupportedGateKinds
    ).push(gateKind);
  }
  return { language, supportedGateKinds, unsupportedGateKinds };
}

function sourceFor(gate: Gate, gateIndex: number): ScalarHdlDiagnostic["source"] {
  return {
    kind: "scalar-netlist-gate",
    gateId: gate.id,
    gateIndex,
    outputNode: gate.output,
  };
}

/** Returns every blocking issue so callers can highlight all offending components at once. */
export function diagnoseScalarHdlNetlist(
  language: ScalarHdlLanguage,
  netlist: Netlist,
): readonly ScalarHdlDiagnostic[] {
  const diagnostics: ScalarHdlDiagnostic[] = [];
  netlist.gates.forEach((gate, gateIndex) => {
    if (!SCALAR_HDL_GATE_CAPABILITIES[gate.kind][language]) {
      diagnostics.push({
        code: "SCALAR_HDL_UNSUPPORTED_GATE_KIND",
        severity: "error",
        language,
        gateKind: gate.kind,
        message: `${language} scalar export does not support ${gate.kind} gate ${gate.id}`,
        source: sourceFor(gate, gateIndex),
      });
      return;
    }

    const minimumInputs = MINIMUM_INPUTS[gate.kind as keyof typeof MINIMUM_INPUTS];
    if (minimumInputs !== undefined && gate.inputs.length < minimumInputs) {
      diagnostics.push({
        code: "SCALAR_HDL_INVALID_GATE_INPUTS",
        severity: "error",
        language,
        gateKind: gate.kind,
        message: `${gate.kind} gate ${gate.id} requires at least ${minimumInputs} input${minimumInputs === 1 ? "" : "s"} for ${language} export`,
        source: sourceFor(gate, gateIndex),
      });
    }
  });
  return diagnostics;
}

export function createScalarHdlExportResult(
  language: ScalarHdlLanguage,
  entityName: string,
  netlist: Netlist,
  emit: () => string,
): ScalarHdlExportResult {
  const capability = getScalarHdlCapability(language);
  const diagnostics = diagnoseScalarHdlNetlist(language, netlist);
  if (diagnostics.length > 0) {
    return { ok: false, language, entityName, capability, diagnostics, code: null };
  }
  return { ok: true, language, entityName, capability, diagnostics: [], code: emit() };
}

export class ScalarHdlExportError extends Error {
  readonly result: ScalarHdlExportFailure;

  constructor(result: ScalarHdlExportFailure) {
    const summary = result.diagnostics.map((diagnostic) => diagnostic.message).join("; ");
    super(`Cannot export ${result.entityName} to ${result.language}: ${summary}`);
    this.name = "ScalarHdlExportError";
    this.result = result;
  }
}

export function requireScalarHdlCode(result: ScalarHdlExportResult): string {
  if (!result.ok) throw new ScalarHdlExportError(result);
  return result.code;
}
