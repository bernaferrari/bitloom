import {
  advanceFirstHourCampaign,
  chooseFirstHourDirection,
  FIRST_HOUR_CAMPAIGN_ID,
  loadFirstHourCampaign,
  saveFirstHourCampaign,
  workloadEventFromMetrics,
  type FirstHourDirection,
  type FirstHourCampaignEvent,
  type FirstHourCampaignState,
} from "../lib/firstHourCampaign";
export type { FirstHourCampaignEvent } from "../lib/firstHourCampaign";

export type FirstHourCampaignOwnerPorts = Readonly<{
  projectId: string;
  experience?: string | undefined;
  campaignId?: string | undefined;
  storage?: Storage | undefined;
}>;

export const FIRST_HOUR_CAMPAIGN_CHANGED = "first-hour-campaign:changed";
export type FirstHourCampaignChange = Readonly<{
  projectId: string;
  state: FirstHourCampaignState;
}>;

const userWorkloadRuns = new Set<string>();

function publishFirstHourCampaign(projectId: string, state: FirstHourCampaignState): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<FirstHourCampaignChange>(FIRST_HOUR_CAMPAIGN_CHANGED, {
      detail: { projectId, state },
    }),
  );
}

/** Arm transaction evidence only for an explicit Run click on the workload beat. */
export function markFirstHourUserWorkloadRun(projectId: string, storage?: Storage): boolean {
  const target = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
  const current = loadFirstHourCampaign(projectId, target).current;
  if (current === "display-workload" || current === "display-pressure") {
    userWorkloadRuns.add(projectId);
    return true;
  }
  return false;
}

export function isFirstHourWorkloadBeat(projectId: string, storage?: Storage): boolean {
  const current = loadFirstHourCampaign(
    projectId,
    storage ?? (typeof localStorage === "undefined" ? undefined : localStorage),
  ).current;
  return current === "display-workload" || current === "display-pressure";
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
  if (ports.experience !== "play" || ports.campaignId !== FIRST_HOUR_CAMPAIGN_ID) return current;
  const next = advanceFirstHourCampaign(current, event);
  if (next !== current) {
    saveFirstHourCampaign(ports.projectId, next, ports.storage);
    publishFirstHourCampaign(ports.projectId, next);
  }
  return next;
}

export function recordFirstHourOwnershipChoice(
  ports: FirstHourCampaignOwnerPorts,
  direction: FirstHourDirection,
): FirstHourCampaignState {
  const current = loadFirstHourCampaign(ports.projectId, ports.storage);
  if (ports.experience !== "play" || ports.campaignId !== FIRST_HOUR_CAMPAIGN_ID) return current;
  const next = chooseFirstHourDirection(current, direction);
  if (next !== current) {
    saveFirstHourCampaign(ports.projectId, next, ports.storage);
    publishFirstHourCampaign(ports.projectId, next);
  }
  return next;
}

export function createFirstHourCampaignRecorder(
  projectId: string,
  metadata: () => Readonly<Record<string, string>>,
): (event: FirstHourCampaignEvent) => FirstHourCampaignState {
  const storage = typeof localStorage === "undefined" ? undefined : localStorage;
  return (event) => {
    const current = metadata();
    return recordFirstHourEvent(
      {
        projectId,
        experience: current.experience,
        campaignId: current.playCampaign,
        storage,
      },
      event,
    );
  };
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
