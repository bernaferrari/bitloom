import type { YComponent, YJunction, YWire } from "@signal-foundry/collab";
import type { PackedLogicValue } from "@signal-foundry/core";
import { componentSimulationCapability } from "@signal-foundry/components";
import type { Logic, Netlist, StepResult } from "@signal-foundry/simulator-js";
import {
  buildPackedStudioNetlist,
  type PackedStudioBuild,
  type PackedStudioBuildResult,
  type PackedStudioIssueCode,
} from "./packedStudioNetlist";
import {
  PackedSimulationSessionManager,
  SimulationSessionManager,
  type PackedSimulationSession,
  type PackedSimulationStep,
  type SimulationSession,
  type SimulationBackendPreference,
} from "./SimulationSession";
import type { GeometryCircuitLibrary } from "../document/componentGeometry";
import { componentGeometry } from "../document/componentGeometry";
import {
  buildErcNets,
  isStatefulErcKind,
  type ErcComponent,
  type ErcJunction,
  type ErcNet,
  type ErcSupport,
  type ErcWire,
} from "../diagnostics/erc";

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
  backend?: SimulationBackendPreference;
  simulationSessions: SimulationSessionManager;
  packedSimulationSessions: PackedSimulationSessionManager;
  defaultDelayPs?: number;
  requireExplanation?: boolean;
}>;

export type SimulationErcInput = Readonly<{
  components: readonly ErcComponent[];
  wires: readonly ErcWire[];
  junctions: readonly ErcJunction[];
  nets: readonly ErcNet[];
  legacyAmbiguousWireIds: readonly string[];
}>;

const HDL_EXACT_SCALAR = new Set([
  "C-INPUT",
  "C-OUTPUT",
  "C-NOT",
  "C-AND",
  "C-OR",
  "C-XOR",
  "C-XNOR",
  "C-BUF",
]);

const HDL_SINGLE_FORMAT_SCALAR = new Set(["C-CLOCK", "C-LED", "C-REGISTER"]);

/**
 * Component-to-export-route adapter. The authoritative scalar gate matrix lives
 * in @signal-foundry/hdl; this stays fail-closed until elaboration exposes a
 * shared component-to-GateKind map.
 */
export function componentHdlSupport(
  typeId: string,
  simulationCapability: ReturnType<
    typeof componentSimulationCapability
  > = componentSimulationCapability(typeId),
): ErcSupport {
  if (simulationCapability === "packed-v2") return "supported";
  if (HDL_EXACT_SCALAR.has(typeId)) return "supported";
  if (HDL_SINGLE_FORMAT_SCALAR.has(typeId)) return "mixed";
  return "unsupported";
}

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
  junctions: readonly YJunction[] = [],
): SimulationErcInput {
  const ercComponents: ErcComponent[] = components.map((component) => {
    const pins = componentGeometry(component, library).pins;
    const capability = componentSimulationCapability(component.typeId);
    const hierarchyPort = component.typeId === "C-SUBCIRCUIT";
    const hierarchyReachable = Boolean(component.refCircuitId && library[component.refCircuitId]);
    const simulationSupport: ErcSupport =
      hierarchyPort && hierarchyReachable
        ? "mixed"
        : capability === "scalar-v1" || capability === "packed-v2"
          ? "supported"
          : "unsupported";
    const memory =
      component.typeId === "C-RAM8"
        ? { addressWidth: 3, dataWidth: 1, depth: 8 }
        : component.typeId === "C-ROM4"
          ? { addressWidth: 2, dataWidth: 1, depth: 4 }
          : component.typeId === "C-BUS8-RAM16"
            ? { addressWidth: 4, dataWidth: 8, depth: 16 }
            : undefined;
    return {
      id: String(component.id),
      kind: component.typeId,
      stateful: isStatefulErcKind(component.typeId),
      requiresClock: pins.some(
        (pin) => pin.direction === "in" && /^(clk|clock|tck)$/i.test(pin.id),
      ),
      requiresReset: pins.some(
        (pin) => pin.direction === "in" && /^(reset|rst|clear|clr)$/i.test(pin.id),
      ),
      simulationSupport,
      hdlSupport: hierarchyPort ? "unsupported" : componentHdlSupport(component.typeId, capability),
      ...(hierarchyPort ? { hierarchyPort: true, reachable: hierarchyReachable } : {}),
      ...(memory ? { memory } : {}),
      pins: pins.map((pin) => ({
        id: pin.id,
        name: pin.name,
        direction: pin.direction,
        width: pin.bitWidth ?? 1,
      })),
    };
  });
  const ercJunctions: ErcJunction[] = junctions.map((junction) => ({
    id: String(junction.id),
    wireIds: junction.wireIds.map(String),
  }));
  return {
    components: ercComponents,
    wires,
    junctions: ercJunctions,
    nets: buildErcNets(wires, ercJunctions),
    legacyAmbiguousWireIds: wires
      .filter((wire) => !wire.start && !wire.end)
      .map((wire) => String(wire.id)),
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
    if (gate.kind === "CLOCK" || (gate.kind as string) === "CLOCKEN")
      inputs[gate.id] = request.clockPhase;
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
  const erc = buildSimulationErcInput(
    request.components,
    request.wires,
    request.circuitLibrary,
    request.junctions,
  );
  const packedResult: PackedStudioBuildResult | null = buildPackedStudioNetlist(
    request.components,
    request.wires,
    request.circuitLibrary,
    request.junctions,
  );
  if (packedResult) {
    if (!packedResult.ok)
      return {
        kind: "unsupported-packed",
        erc,
        code: packedResult.code,
        detail: packedResult.detail,
      };
    const session = request.packedSimulationSessions.session({
      netlist: packedResult.build.netlist,
      timed: request.timed,
      ...(request.backend === undefined ? {} : { backend: request.backend }),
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
    ...(request.backend === undefined ? {} : { backend: request.backend }),
    ...(request.defaultDelayPs === undefined ? {} : { defaultDelayPs: request.defaultDelayPs }),
    ...(request.requireExplanation === undefined
      ? {}
      : { requireExplanation: request.requireExplanation }),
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
