/**
 * The Play first-hour spine.
 *
 * This is deliberately a small, event-driven state machine rather than a
 * second mission system. A project owns one resumable record; the simulator,
 * prediction UI, Demand Dial, and Make Chip actions report events into it.
 */

export const FIRST_HOUR_CAMPAIGN_VERSION = 3 as const;
export const FIRST_HOUR_CAMPAIGN_ID = "first-hour-v1";

export type FirstHourDirection = "visual" | "sound" | "programmable";

export type FirstHourBeatId =
  | "first-light"
  | "inversion"
  | "prediction"
  | "repetition"
  | "make-chip"
  | "display-workload"
  | "display-pressure"
  | "ownership";

export type FirstHourCampaignState = Readonly<{
  version: typeof FIRST_HOUR_CAMPAIGN_VERSION;
  current: FirstHourBeatId;
  completed: readonly FirstHourBeatId[];
  ownershipChoice: FirstHourDirection | null;
  /** True only after a Demand run exposed an actual display shortfall/stall. */
  displayPressureObserved: boolean;
}>;

export type FirstHourCampaignEvent =
  | "direct-wire"
  | "inversion-wired"
  | "prediction-made"
  | "pattern-repeated"
  | "workload-run"
  | "display-pressure-observed"
  | "chip-made"
  | "display-pressure"
  | "ownership-review";

export type FirstHourBeatContract = Readonly<{
  id: FirstHourBeatId;
  /** Approximate player-facing target, not a timeout or a gate. */
  targetMinute: number;
  event: FirstHourCampaignEvent;
}>;

const ORDER: readonly FirstHourBeatId[] = [
  "first-light",
  "inversion",
  "prediction",
  "repetition",
  "make-chip",
  "display-workload",
  "display-pressure",
  "ownership",
];

const EVENT_FOR_BEAT: Readonly<Record<FirstHourBeatId, FirstHourCampaignEvent>> = {
  "first-light": "direct-wire",
  inversion: "inversion-wired",
  prediction: "prediction-made",
  repetition: "pattern-repeated",
  "make-chip": "chip-made",
  "display-workload": "workload-run",
  "display-pressure": "display-pressure",
  ownership: "ownership-review",
};

export const FIRST_HOUR_BEATS: readonly FirstHourBeatContract[] = [
  { id: "first-light", targetMinute: 2, event: "direct-wire" },
  { id: "inversion", targetMinute: 6, event: "inversion-wired" },
  { id: "prediction", targetMinute: 8, event: "prediction-made" },
  { id: "repetition", targetMinute: 15, event: "pattern-repeated" },
  { id: "make-chip", targetMinute: 20, event: "chip-made" },
  { id: "display-workload", targetMinute: 30, event: "workload-run" },
  { id: "display-pressure", targetMinute: 40, event: "display-pressure" },
  { id: "ownership", targetMinute: 55, event: "ownership-review" },
];

/** A workload run is meaningful only when the canonical trace accepted causal work. */
export function workloadEventFromMetrics(
  metrics: Readonly<{
    accepted: number;
    acceptedTransactions: readonly Readonly<{ causalId: string }>[];
  }>,
): FirstHourCampaignEvent | null {
  return metrics.accepted > 0 && metrics.acceptedTransactions.some((tx) => tx.causalId.length > 0)
    ? "workload-run"
    : null;
}

/** Repetition becomes real only after duplication produces four copies of a circuit part. */
export function repetitionEventFromTypeIds(
  existingTypeIds: readonly string[],
  duplicatedTypeIds: readonly string[],
): FirstHourCampaignEvent | null {
  if (!duplicatedTypeIds.length) return null;
  const counts = new Map<string, number>();
  for (const typeId of [...existingTypeIds, ...duplicatedTypeIds]) {
    counts.set(typeId, (counts.get(typeId) ?? 0) + 1);
  }
  return [...counts.values()].some((count) => count >= 4) ? "pattern-repeated" : null;
}

export function initialFirstHourCampaign(): FirstHourCampaignState {
  return {
    version: FIRST_HOUR_CAMPAIGN_VERSION,
    current: "first-light",
    completed: [],
    ownershipChoice: null,
    displayPressureObserved: false,
  };
}

export function firstHourDirectionMissionId(direction: FirstHourDirection): string {
  if (direction === "visual") return "sf.counter4";
  if (direction === "sound") return "sf.pwm2";
  return "sf.rv32i-sum";
}

export function firstHourBeatIndex(beat: FirstHourBeatId): number {
  return ORDER.indexOf(beat);
}

/** Advance exactly one beat; out-of-order events are intentionally ignored. */
export function advanceFirstHourCampaign(
  state: FirstHourCampaignState,
  event: FirstHourCampaignEvent,
): FirstHourCampaignState {
  // Pressure evidence is a persisted campaign fact, not a beat. It can be
  // observed while entering or sitting on the pressure lesson, but never
  // before the learner reaches the display workload portion of Play.
  if (event === "display-pressure-observed") {
    if (
      (state.current !== "display-workload" && state.current !== "display-pressure") ||
      state.displayPressureObserved
    ) {
      return state;
    }
    return { ...state, version: FIRST_HOUR_CAMPAIGN_VERSION, displayPressureObserved: true };
  }
  if (state.completed.includes(state.current)) return state;
  if (EVENT_FOR_BEAT[state.current] !== event) return state;
  // A fully provisioned board can settle every requested pixel immediately.
  // That is a successful workload run, but it has not taught the pressure
  // lesson. Require a previously observed shortfall/stall before advancing.
  if (state.current === "display-pressure" && !state.displayPressureObserved) return state;
  const completed = [...state.completed, state.current];
  const next = ORDER[firstHourBeatIndex(state.current) + 1];
  return next
    ? { ...state, version: FIRST_HOUR_CAMPAIGN_VERSION, current: next, completed }
    : { ...state, version: FIRST_HOUR_CAMPAIGN_VERSION, current: "ownership", completed };
}

export function chooseFirstHourDirection(
  state: FirstHourCampaignState,
  direction: FirstHourDirection,
): FirstHourCampaignState {
  if (state.current !== "ownership" || state.completed.includes("ownership")) return state;
  const advanced = advanceFirstHourCampaign(state, "ownership-review");
  return { ...advanced, ownershipChoice: direction };
}

export function serializeFirstHourCampaign(state: FirstHourCampaignState): string {
  return JSON.stringify({
    version: FIRST_HOUR_CAMPAIGN_VERSION,
    current: state.current,
    completed: [...state.completed],
    ownershipChoice: state.ownershipChoice,
    displayPressureObserved: state.displayPressureObserved,
  });
}

export function parseFirstHourCampaign(raw: string | null | undefined): FirstHourCampaignState {
  if (!raw) return initialFirstHourCampaign();
  try {
    const value = JSON.parse(raw) as Partial<FirstHourCampaignState>;
    if (value.version !== FIRST_HOUR_CAMPAIGN_VERSION) return initialFirstHourCampaign();
    if (!ORDER.includes(value.current as FirstHourBeatId)) return initialFirstHourCampaign();
    const completed = Array.isArray(value.completed)
      ? value.completed.filter((beat): beat is FirstHourBeatId =>
          ORDER.includes(beat as FirstHourBeatId),
        )
      : [];
    const ownershipChoice = ["visual", "sound", "programmable"].includes(
      value.ownershipChoice as FirstHourDirection,
    )
      ? (value.ownershipChoice as FirstHourDirection)
      : null;
    return {
      version: FIRST_HOUR_CAMPAIGN_VERSION,
      current: value.current as FirstHourBeatId,
      completed: [...new Set(completed)],
      ownershipChoice,
      displayPressureObserved: value.displayPressureObserved === true,
    };
  } catch {
    return initialFirstHourCampaign();
  }
}

/**
 * Demand evidence that can arm the later display-pressure completion.
 * Detached aggregate counts are deliberately ignored: only causal accepted
 * transactions can prove fulfillment, and any missing fulfillment is a real
 * shortfall. The caller supplies the explicit Run-click boundary.
 */
export function displayPressureObservationEventFromMetrics(
  metrics: Readonly<{
    backpressured: number;
    acceptedTransactions: readonly Readonly<{ causalId: string }>[];
  }>,
  targetTransactions: number,
  demandLevel: number,
): FirstHourCampaignEvent | null {
  const target = Number.isFinite(targetTransactions)
    ? Math.max(1, Math.floor(targetTransactions))
    : 1;
  const accepted = new Set(
    metrics.acceptedTransactions
      .map((transaction) =>
        typeof transaction.causalId === "string" ? transaction.causalId.trim() : "",
      )
      .filter((causalId) => causalId.length > 0),
  ).size;
  const backpressured = Number.isFinite(metrics.backpressured)
    ? Math.max(0, Math.floor(metrics.backpressured))
    : 0;
  return demandLevel > 0 && (accepted < target || backpressured > 0)
    ? "display-pressure-observed"
    : null;
}

export function firstHourCampaignStorageKey(projectId: string): string {
  return `circuit-studio.first-hour.v${FIRST_HOUR_CAMPAIGN_VERSION}:${projectId}`;
}

export function loadFirstHourCampaign(
  projectId: string,
  storage?: Storage,
): FirstHourCampaignState {
  try {
    return parseFirstHourCampaign(storage?.getItem(firstHourCampaignStorageKey(projectId)));
  } catch {
    return initialFirstHourCampaign();
  }
}

export function saveFirstHourCampaign(
  projectId: string,
  state: FirstHourCampaignState,
  storage?: Storage,
): void {
  try {
    storage?.setItem(firstHourCampaignStorageKey(projectId), serializeFirstHourCampaign(state));
  } catch {
    /* Storage is an enhancement; Play remains usable in private browsing. */
  }
}
