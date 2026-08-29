import { PACKED_LOGIC_MAX_WIDTH } from "@signal-foundry/core";
import { PACKED_RAM_MAX_MEMORY_BITS } from "./packedState";

export const V2_PACKED_OPERATIONS = [
  "not",
  "and",
  "or",
  "xor",
  "mux",
  "decoder",
  "concat",
  "slice",
  "split",
  "add",
  "sub",
  "equal",
  "unsigned-less-than",
  "shift",
  "resolve",
] as const;
export type V2PackedOperation = (typeof V2_PACKED_OPERATIONS)[number];
export type V2Profile = "packed-operators-v1" | "packed-state-v1" | "packed-netlist-v1";

export type SimulationV2Capabilities = Readonly<{
  contract: "SimulationContractV2";
  profiles: readonly V2Profile[];
  operations: readonly V2PackedOperation[];
  maxWidth: number;
  maxMemoryBits: number;
  timing: "none" | "transport";
  hierarchy: boolean;
  explanation: boolean;
  provenance: boolean;
  sequential: boolean;
  memory: boolean;
}>;

export type SimulationV2Request = Readonly<{
  profiles: readonly V2Profile[];
  operations?: readonly V2PackedOperation[];
  width: number;
  memoryBits?: number;
  timing?: "none" | "transport";
  hierarchy?: boolean;
  explanation?: boolean;
  provenance?: boolean;
  sequential?: boolean;
  memory?: boolean;
}>;

export const PACKED_KERNEL_V2_CAPABILITIES: SimulationV2Capabilities = Object.freeze({
  contract: "SimulationContractV2",
  profiles: Object.freeze([
    "packed-operators-v1" as const,
    "packed-state-v1" as const,
    "packed-netlist-v1" as const,
  ]),
  operations: Object.freeze([...V2_PACKED_OPERATIONS]),
  maxWidth: PACKED_LOGIC_MAX_WIDTH,
  maxMemoryBits: PACKED_RAM_MAX_MEMORY_BITS,
  timing: "transport",
  hierarchy: true,
  explanation: false,
  provenance: true,
  sequential: true,
  memory: true,
});

export type CapabilityDecision = Readonly<{ supported: boolean; missing: readonly string[] }>;

export function supportsSimulationV2(
  capabilities: SimulationV2Capabilities,
  request: SimulationV2Request,
): CapabilityDecision {
  const missing: string[] = [];
  for (const profile of request.profiles) {
    if (!capabilities.profiles.includes(profile)) missing.push(`profile:${profile}`);
  }
  for (const operation of request.operations ?? []) {
    if (!capabilities.operations.includes(operation)) missing.push(`operation:${operation}`);
  }
  if (
    !Number.isSafeInteger(request.width) ||
    request.width < 1 ||
    request.width > capabilities.maxWidth
  )
    missing.push("width");
  if (
    request.memoryBits !== undefined &&
    (!Number.isSafeInteger(request.memoryBits) ||
      request.memoryBits < 0 ||
      request.memoryBits > capabilities.maxMemoryBits)
  )
    missing.push("memoryBits");
  if ((request.timing ?? "none") !== "none" && capabilities.timing !== request.timing)
    missing.push(`timing:${request.timing}`);
  for (const feature of [
    "hierarchy",
    "explanation",
    "provenance",
    "sequential",
    "memory",
  ] as const) {
    if (request[feature] && !capabilities[feature]) missing.push(feature);
  }
  return Object.freeze({ supported: missing.length === 0, missing: Object.freeze(missing) });
}
