import { describe, expect, it } from "vitest";
import {
  advanceFirstHourCampaign,
  firstHourCampaignStorageKey,
  initialFirstHourCampaign,
  loadFirstHourCampaign,
  parseFirstHourCampaign,
  saveFirstHourCampaign,
  workloadEventFromMetrics,
  repetitionEventFromTypeIds,
} from "./firstHourCampaign";

describe("first-hour Play campaign", () => {
  it("advances only in order from first light through Make Chip", () => {
    let state = initialFirstHourCampaign();
    expect(advanceFirstHourCampaign(state, "chip-made")).toBe(state);
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
    ] as const) {
      state = advanceFirstHourCampaign(state, event);
    }
    expect(state.current).toBe("display-pressure");
    expect(state.completed).toEqual([
      "first-light",
      "inversion",
      "prediction",
      "repetition",
      "make-chip",
      "display-workload",
    ]);
  });

  it("round-trips a versioned project record and rejects unknown versions", () => {
    const storage = new Map<string, string>();
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    } as unknown as Storage;
    let state = advanceFirstHourCampaign(initialFirstHourCampaign(), "direct-wire");
    saveFirstHourCampaign("p1", state, adapter);
    expect(storage.has(firstHourCampaignStorageKey("p1"))).toBe(true);
    expect(loadFirstHourCampaign("p1", adapter)).toEqual(state);
    expect(
      parseFirstHourCampaign('{"version":99,"current":"ownership","completed":[]}').current,
    ).toBe("first-light");
  });

  it("deduplicates malformed completion history without changing the current beat", () => {
    const state = parseFirstHourCampaign(
      '{"version":2,"current":"prediction","completed":["first-light","first-light","nope"]}',
    );
    expect(state.completed).toEqual(["first-light"]);
    expect(state.current).toBe("prediction");
  });

  it("ties the display workload beat to accepted causal work, not a completion flag", () => {
    expect(workloadEventFromMetrics({ accepted: 0, acceptedTransactions: [] })).toBeNull();
    expect(
      workloadEventFromMetrics({ accepted: 1, acceptedTransactions: [{ causalId: "display:1" }] }),
    ).toBe("workload-run");
  });

  it("recognizes visible repetition only when duplication creates a fourth copy", () => {
    expect(repetitionEventFromTypeIds(["C-NOT", "C-NOT"], ["C-NOT"])).toBeNull();
    expect(repetitionEventFromTypeIds(["C-NOT", "C-NOT", "C-NOT"], ["C-NOT"])).toBe(
      "pattern-repeated",
    );
  });
});
