import { describe, expect, it } from "vitest";
import {
  FIRST_HOUR_CAMPAIGN_ID,
  firstHourCampaignStorageKey,
  initialFirstHourCampaign,
} from "../lib/firstHourCampaign";
import {
  consumeFirstHourUserWorkloadRun,
  markFirstHourUserWorkloadRun,
  recordFirstHourEvent,
  recordFirstHourOwnershipChoice,
  recordFirstHourWorkload,
} from "./firstHourCampaignOwner";
import { displayPressureObservationEventFromMetrics } from "../lib/firstHourCampaign";

function storage() {
  const values = new Map<string, string>();
  return {
    values,
    api: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    } as unknown as Storage,
  };
}

describe("first-hour campaign runtime owner", () => {
  it("writes real Play events and ignores Studio events", () => {
    const s = storage();
    const ports = {
      projectId: "p",
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: s.api,
    };
    expect(recordFirstHourEvent(ports, "direct-wire").current).toBe("inversion");
    expect(
      recordFirstHourEvent({ ...ports, experience: "studio" }, "inversion-wired").current,
    ).toBe("inversion");
    expect(
      recordFirstHourEvent({ ...ports, campaignId: undefined }, "inversion-wired").current,
    ).toBe("inversion");
    expect(s.values.has(firstHourCampaignStorageKey("p"))).toBe(true);
  });

  it("records workload only when accepted transactions carry causal ids", () => {
    const s = storage();
    const ports = {
      projectId: "p",
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: s.api,
    };
    recordFirstHourEvent(ports, "direct-wire");
    recordFirstHourEvent(ports, "inversion-wired");
    recordFirstHourEvent(ports, "prediction-made");
    recordFirstHourEvent(ports, "pattern-repeated");
    recordFirstHourEvent(ports, "chip-made");
    expect(recordFirstHourWorkload(ports, { accepted: 0, acceptedTransactions: [] }).current).toBe(
      "display-workload",
    );
    expect(
      recordFirstHourWorkload(ports, {
        accepted: 1,
        acceptedTransactions: [{ causalId: "display:edge:1" }],
      }).current,
    ).toBe("display-pressure");
  });

  it("accepts the full first-20-minute event sequence", () => {
    const s = storage();
    const ports = {
      projectId: "arc",
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: s.api,
    };
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
    ] as const) {
      recordFirstHourEvent(ports, event);
    }
    expect(recordFirstHourEvent(ports, "display-pressure").current).toBe("display-pressure");
    recordFirstHourEvent(ports, "display-pressure-observed");
    expect(recordFirstHourEvent(ports, "display-pressure").current).toBe("ownership");
    const chosen = recordFirstHourOwnershipChoice(ports, "visual");
    expect(chosen.current).toBe("ownership");
    expect(chosen.completed).toHaveLength(8);
    expect(chosen.ownershipChoice).toBe("visual");
  });

  it("arms explicit run evidence through the workload and pressure beats", () => {
    const s = storage();
    const projectId = "explicit-workload-run";
    const ports = { projectId, experience: "play", campaignId: FIRST_HOUR_CAMPAIGN_ID, storage: s.api };

    expect(markFirstHourUserWorkloadRun(projectId, s.api)).toBe(false);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(false);

    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
    ] as const) {
      recordFirstHourEvent(ports, event);
    }

    expect(markFirstHourUserWorkloadRun(projectId, s.api)).toBe(true);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(true);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(false);

    recordFirstHourEvent(ports, "workload-run");
    expect(markFirstHourUserWorkloadRun(projectId, s.api)).toBe(true);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(true);
  });

  it("does not let a fully provisioned board skip the pressure lesson", () => {
    const s = storage();
    const ports = {
      projectId: "fully-provisioned",
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: s.api,
    };
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
    ] as const) {
      recordFirstHourEvent(ports, event);
    }

    const fullyProvisionedRun = {
      acceptedTransactions: Array.from({ length: 8 }, (_, index) => ({
        causalId: `display:pixel:${index}`,
      })),
      backpressured: 0,
    };
    expect(displayPressureObservationEventFromMetrics(fullyProvisionedRun, 8, 1)).toBeNull();
    expect(recordFirstHourEvent(ports, "display-pressure").current).toBe("display-pressure");

    const shortfallRun = {
      acceptedTransactions: fullyProvisionedRun.acceptedTransactions.slice(0, 7),
      backpressured: 1,
    };
    const observation = displayPressureObservationEventFromMetrics(shortfallRun, 8, 1);
    expect(observation).toBe("display-pressure-observed");
    recordFirstHourEvent(ports, observation!);
    expect(recordFirstHourEvent(ports, "display-pressure").current).toBe("ownership");
    expect(s.values.get(firstHourCampaignStorageKey(ports.projectId))).toContain(
      '"displayPressureObserved":true',
    );
  });

  it("does not mutate the caller's initial state object", () => {
    expect(initialFirstHourCampaign()).toEqual({
      version: 3,
      current: "first-light",
      completed: [],
      ownershipChoice: null,
      displayPressureObserved: false,
    });
  });
});
