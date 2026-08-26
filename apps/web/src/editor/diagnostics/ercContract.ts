export const ERC_CODES = [
  "floating-input",
  "unconnected-output",
  "multiple-drivers",
  "unresolved-contention",
  "width-mismatch",
  "dangling-wire",
  "ambiguous-legacy-wire",
  "combinational-loop",
  "missing-clock",
  "missing-reset",
  "unreachable-hierarchy-port",
  "unsupported-simulation",
  "unsupported-hdl",
  "invalid-memory-parameter",
  "invalid-bus-tap",
  "missing-component-facts",
] as const;

export type ErcCode = (typeof ERC_CODES)[number];

export class ErcCanonicalNetsRequiredError extends Error {
  readonly code = "canonical-nets-required" as const;
  constructor() {
    super("ERC driver and loop analysis requires canonical persisted nets");
    this.name = "ErcCanonicalNetsRequiredError";
  }
}

export function missingComponentFactFields(
  component: Readonly<{
    kind?: string;
    simulationSupport?: string;
    hdlSupport?: string;
    hierarchyPort?: boolean;
    reachable?: boolean;
  }>,
): readonly string[] {
  if (!component.kind) return [];
  return [
    ...(component.simulationSupport === undefined ? ["simulationSupport"] : []),
    ...(component.hdlSupport === undefined ? ["hdlSupport"] : []),
    ...(component.hierarchyPort === true && component.reachable === undefined ? ["reachable"] : []),
  ];
}
