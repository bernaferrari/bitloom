export type MissionCompletionGate =
  | Readonly<{ kind: "ok" }>
  | Readonly<{ kind: "hierarchy"; message: string; focus: "mission" }>
  | Readonly<{ kind: "cmos"; message: string; focus: "props" }>;

export type MissionCompletionGateInput = Readonly<{
  hierarchyOk: boolean;
  hierarchyMessage: string;
  cmosRequired: boolean;
  cmosSatisfied: boolean;
  cmosMessage: string;
}>;

/** Resolve certification gates before mutating campaign/progression state. */
export function resolveMissionCompletionGate(
  input: MissionCompletionGateInput,
): MissionCompletionGate {
  if (!input.hierarchyOk) {
    return { kind: "hierarchy", message: input.hierarchyMessage, focus: "mission" };
  }
  if (input.cmosRequired && !input.cmosSatisfied) {
    return { kind: "cmos", message: input.cmosMessage, focus: "props" };
  }
  return { kind: "ok" };
}
