import { describe, expect, it } from "vitest";
import { firstHourCampaignStorageKey, initialFirstHourCampaign } from "../lib/firstHourCampaign";
import {
  consumeFirstHourUserWorkloadRun,
  markFirstHourUserWorkloadRun,
  recordFirstHourEvent,
  recordFirstHourOwnershipChoice,
  recordFirstHourWorkload,
} from "./firstHourCampaignOwner";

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
    const ports = { projectId: "p", experience: "play", storage: s.api };
    expect(recordFirstHourEvent(ports, "direct-wire").current).toBe("inversion");
    expect(
      recordFirstHourEvent({ ...ports, experience: "studio" }, "inversion-wired").current,
    ).toBe("inversion");
    expect(s.values.has(firstHourCampaignStorageKey("p"))).toBe(true);
  });

  it("records workload only when accepted transactions carry causal ids", () => {
    const s = storage();
    const ports = { projectId: "p", experience: "play", storage: s.api };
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
    const ports = { projectId: "arc", experience: "play", storage: s.api };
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
    expect(recordFirstHourEvent(ports, "display-pressure").current).toBe("ownership");
    const chosen = recordFirstHourOwnershipChoice(ports, "visual");
    expect(chosen.current).toBe("ownership");
    expect(chosen.completed).toHaveLength(8);
    expect(chosen.ownershipChoice).toBe("visual");
  });

  it("arms explicit run evidence through the workload and pressure beats", () => {
    const s = storage();
    const projectId = "explicit-workload-run";
    const ports = { projectId, experience: "play", storage: s.api };

    markFirstHourUserWorkloadRun(projectId, s.api);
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

    markFirstHourUserWorkloadRun(projectId, s.api);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(true);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(false);

    recordFirstHourEvent(ports, "workload-run");
    markFirstHourUserWorkloadRun(projectId, s.api);
    expect(consumeFirstHourUserWorkloadRun(projectId)).toBe(true);
  });

  it("does not mutate the caller's initial state object", () => {
    expect(initialFirstHourCampaign()).toEqual({
      version: 3,
      current: "first-light",
      completed: [],
      ownershipChoice: null,
    });
  });
});
