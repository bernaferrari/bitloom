import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import type { PackedLogicValue } from "@signal-foundry/core";
import { componentSimulationCapability } from "@signal-foundry/components";
import type { Logic, Netlist, StepResult } from "@signal-foundry/simulator-js";
import { buildPackedStudioNetlist, type PackedStudioBuild, type PackedStudioBuildResult, type PackedStudioIssueCode } from "./packedStudioNetlist";
import {
  PackedSimulationSessionManager,
  SimulationSessionManager,
  type PackedSimulationSession,
  type PackedSimulationStep,
  type SimulationSession,
} from "./SimulationSession";
import type { GeometryCircuitLibrary } from "../document/componentGeometry";
import { componentGeometry } from "../document/componentGeometry";
import type { ErcComponent, ErcWire } from "../diagnostics/erc";

export type SimulationPipelineRequest = Readonly<{
  components: readonly YComponent[];
  wires: readonly YWire[];
  junctions: readonly YJunction[];
  circuitLibrary: GeometryCircuitLibrary;
  buildNetlist: () => Netlist | null;
  packedInputValueFor: (component: Pick<YComponent, "typeId" | "inputValue">) => PackedLogicValue;
  inputDrives: Readonly<Record<string, Logic>>;
  clockPhase: Logic;
  revision: number;
  timed: boolean;
  simulationSessions: SimulationSessionManager;
  packedSimulationSessions: PackedSimulationSessionManager;
  defaultDelayPs?: number;
  requireExplanation?: boolean;
}>;

export type SimulationErcInput = Readonly<{
  components: readonly ErcComponent[];
  wires: readonly ErcWire[];
  legacyAmbiguousWireIds: readonly string[];
}>;

export type SimulationPipelineResult =
  | Readonly<{
    kind: "unsupported-packed";
    erc: SimulationErcInput;
    code: PackedStudioIssueCode;
    detail: string;
  }>
  | Readonly<{
    kind: "packed";
    erc: SimulationErcInput;
    build: PackedStudioBuild;
    session: PackedSimulationSession;
    result: PackedSimulationStep;
  }>
  | Readonly<{
    kind: "scalar";
    erc: SimulationErcInput;
    netlist: Netlist;
    session: SimulationSession;
    result: StepResult;
    components: readonly YComponent[];
  }>;

export function buildSimulationErcInput(
  components: readonly YComponent[],
  wires: readonly YWire[],
  library: GeometryCircuitLibrary,
): SimulationErcInput {
  const ercComponents: ErcComponent[] = components.map((component) => {
    const pins = componentGeometry(component, library).pins;
    const capability = componentSimulationCapability(component.typeId);
    const memory = component.typeId === "C-RAM8"
      ? { addressWidth: 3, dataWidth: 1, depth: 8 }
      : component.typeId === "C-ROM4"
        ? { addressWidth: 2, dataWidth: 1, depth: 4 }
        : component.typeId === "C-BUS8-RAM16"
          ? { addressWidth: 4, dataWidth: 8, depth: 16 }
          : undefined;
    return {
      id: String(component.id),
      kind: component.typeId,
      requiresClock: pins.some((pin) => pin.direction === "in" && /^(clk|clock|tck)$/i.test(pin.id)),
      requiresReset: pins.some((pin) => pin.direction === "in" && /^(reset|rst|clear|clr)$/i.test(pin.id)),
      simulationSupport: capability === "scalar-v1" || capability === "packed-v2" ? "supported" : "unsupported",
      ...(memory ? { memory } : {}),
      pins: pins.map((pin) => ({
        id: pin.id,
        name: pin.name,
        direction: pin.direction,
        width: pin.bitWidth ?? 1,
      })),
    };
  });
  return {
    components: ercComponents,
    wires,
    legacyAmbiguousWireIds: wires.filter((wire) => !wire.start || !wire.end).map((wire) => String(wire.id)),
  };
}

function packedInputs(
  components: readonly YComponent[],
  build: PackedStudioBuild,
  packedInputValueFor: SimulationPipelineRequest["packedInputValueFor"],
): Record<string, PackedLogicValue> {
  const inputs: Record<string, PackedLogicValue> = {};
  for (const component of components) {
    const gate = build.inputGateByComponent[String(component.id)];
    if (gate) inputs[gate] = packedInputValueFor(component);
  }
  return inputs;
}

function scalarInputs(netlist: Netlist, request: SimulationPipelineRequest): Record<string, Logic> {
  const inputs: Record<string, Logic> = {};
  for (const gate of netlist.gates) {
    if (gate.kind === "INPUT") inputs[gate.id] = request.inputDrives[gate.id] ?? gate.drive ?? "0";
    if (gate.kind === "CLOCK" || (gate.kind as string) === "CLOCKEN") inputs[gate.id] = request.clockPhase;
  }
  return inputs;
}

/**
 * Executes one revision-scoped simulation using the negotiated packed/scalar
 * sessions. This module contains no Solid state and returns presentation data
 * to the editor owner, so the UI cannot accidentally become a second engine.
 */
export async function runSimulationPipeline(
  request: SimulationPipelineRequest,
): Promise<SimulationPipelineResult | null> {
  const erc = buildSimulationErcInput(request.components, request.wires, request.circuitLibrary);
  const packedResult: PackedStudioBuildResult | null = buildPackedStudioNetlist(
    request.components,
    request.wires,
    request.circuitLibrary,
    request.junctions,
  );
  if (packedResult) {
    if (!packedResult.ok) return { kind: "unsupported-packed", erc, code: packedResult.code, detail: packedResult.detail };
    const session = request.packedSimulationSessions.session({
      netlist: packedResult.build.netlist,
      timed: request.timed,
      ...(request.defaultDelayPs === undefined ? {} : { defaultDelayPs: request.defaultDelayPs }),
    });
    return {
      kind: "packed",
      erc,
      build: packedResult.build,
      session,
      result: await session.runAsync(
        packedInputs(request.components, packedResult.build, request.packedInputValueFor),
        request.revision,
      ),
    };
  }

  const netlist = request.buildNetlist();
  if (!netlist) return null;
  const session = request.simulationSessions.session({
    netlist,
    revision: request.revision,
    timed: request.timed,
    ...(request.defaultDelayPs === undefined ? {} : { defaultDelayPs: request.defaultDelayPs }),
    ...(request.requireExplanation === undefined ? {} : { requireExplanation: request.requireExplanation }),
  });
  return {
    kind: "scalar",
    erc,
    netlist,
    session,
    components: request.components,
    result: await session.runAsync(scalarInputs(netlist, request)),
  };
}
