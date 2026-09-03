import {
  advanceFirstHourCampaign,
  loadFirstHourCampaign,
  saveFirstHourCampaign,
  workloadEventFromMetrics,
  type FirstHourCampaignEvent,
  type FirstHourCampaignState,
} from "../lib/firstHourCampaign";
export type { FirstHourCampaignEvent } from "../lib/firstHourCampaign";

export type FirstHourCampaignOwnerPorts = Readonly<{
  projectId: string;
  experience?: string | undefined;
  storage?: Storage | undefined;
}>;

export const FIRST_HOUR_CAMPAIGN_CHANGED = "first-hour-campaign:changed";
export type FirstHourCampaignChange = Readonly<{
  projectId: string;
  state: FirstHourCampaignState;
}>;

const userWorkloadRuns = new Set<string>();

/** Arm transaction evidence only for an explicit Run click on the workload beat. */
export function markFirstHourUserWorkloadRun(projectId: string, storage?: Storage): void {
  const target = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
  if (loadFirstHourCampaign(projectId, target).current === "display-workload") {
    userWorkloadRuns.add(projectId);
  }
}

export function consumeFirstHourUserWorkloadRun(projectId: string): boolean {
  const armed = userWorkloadRuns.has(projectId);
  userWorkloadRuns.delete(projectId);
  return armed;
}

/** Single runtime write boundary for the Play first-hour record. */
export function recordFirstHourEvent(
  ports: FirstHourCampaignOwnerPorts,
  event: FirstHourCampaignEvent,
): FirstHourCampaignState {
  const current = loadFirstHourCampaign(ports.projectId, ports.storage);
  if (ports.experience !== "play") return current;
  const next = advanceFirstHourCampaign(current, event);
  if (next !== current) {
    saveFirstHourCampaign(ports.projectId, next, ports.storage);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<FirstHourCampaignChange>(FIRST_HOUR_CAMPAIGN_CHANGED, {
        detail: { projectId: ports.projectId, state: next },
      }));
    }
  }
  return next;
}

export function createFirstHourCampaignRecorder(
  projectId: string,
  experience: () => string | undefined,
): (event: FirstHourCampaignEvent) => FirstHourCampaignState {
  const storage = typeof localStorage === "undefined" ? undefined : localStorage;
  return (event) => recordFirstHourEvent({ projectId, experience: experience(), storage }, event);
}

export function recordFirstHourWorkload(
  ports: FirstHourCampaignOwnerPorts,
  metrics: Readonly<{
    accepted: number;
    acceptedTransactions: readonly Readonly<{ causalId: string }>[];
  }>,
): FirstHourCampaignState {
  const event = workloadEventFromMetrics(metrics);
  return event
    ? recordFirstHourEvent(ports, event)
    : loadFirstHourCampaign(ports.projectId, ports.storage);
}
