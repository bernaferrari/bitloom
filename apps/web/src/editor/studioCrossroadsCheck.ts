/**
 * Crossroads mission check — small typed owner bridging the mission check
 * surface to the throughput probe. Kept out of CircuitStudioApp; the app
 * only forwards its existing ports.
 *
 * Win condition derives from measureFactoryThroughput over executed trace
 * events plus board topology — never from completion flags. Both legal
 * architectures pass; coach copy names the tradeoff without punishing
 * either choice.
 */
import type { Mission, MissionCheck } from "../lib/missions";
import {
  CROSSROADS_ARCHITECTURE_ID,
  probeFactoryCrossroadsLive,
  type CrossroadsProbeResult,
} from "../lib/factoryCrossroads";
import type { LiveTraceTransition } from "../lib/factoryLiveBridge";

export type CrossroadsCheckPorts = Readonly<{
  /** Elaborated scalar netlist of the active sheet; null when unavailable. */
  buildNetlist: () => unknown;
  /** Executed timed trace transitions observed on sink net nodes. */
  executedTransitions: () => readonly LiveTraceTransition[];
}>;

export type CrossroadsMissionCheck = MissionCheck & Readonly<{ crossroads: CrossroadsProbeResult }>;

export function isCrossroadsMission(mission: Mission | null | undefined): boolean {
  return mission?.id === CROSSROADS_ARCHITECTURE_ID;
}

/**
 * Run the throughput probe for the crossroads mission and shape it into a
 * MissionCheck. Returns null when the mission is not crossroads so callers
 * fall through to the standard truth-table check unchanged.
 */
export function runCrossroadsProbeCheck(
  mission: Mission,
  ports: CrossroadsCheckPorts,
): CrossroadsMissionCheck | null {
  if (!isCrossroadsMission(mission)) return null;
  let netlist: unknown = null;
  try {
    netlist = ports.buildNetlist();
  } catch {
    netlist = null;
  }
  const probe = probeFactoryCrossroadsLive(
    (netlist ?? null) as never,
    ports.executedTransitions(),
    mission.throughputGoal === undefined ? undefined : { targetDelivered: mission.throughputGoal },
  );
  const strategyLabel =
    probe.strategy === "wide-stamp"
      ? "wide stamping"
      : probe.strategy === "deep-reuse"
        ? "deep reuse"
        : "no factory topology yet";
  return {
    ok: probe.passed,
    missingInputs: probe.passed ? [] : ["Y"],
    missingOutputs: [],
    rows: [],
    passed: probe.passed ? mission.rows.length : 0,
    total: mission.rows.length,
    message: `${strategyLabel}: ${probe.message}`,
    crossroads: probe,
  };
}
