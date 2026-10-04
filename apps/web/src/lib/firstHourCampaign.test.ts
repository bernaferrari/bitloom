import { describe, expect, it } from "vitest";
import {
  advanceFirstHourCampaign,
  chooseFirstHourDirection,
  firstHourDirectionMissionId,
  firstHourCampaignStorageKey,
  initialFirstHourCampaign,
  loadFirstHourCampaign,
  parseFirstHourCampaign,
  saveFirstHourCampaign,
  workloadEventFromMetrics,
  repetitionEventFromTypeIds,
  displayPressureObservationEventFromMetrics,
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
    expect(state.displayPressureObserved).toBe(false);
    expect(advanceFirstHourCampaign(state, "display-pressure")).toBe(state);
    state = advanceFirstHourCampaign(state, "display-pressure-observed");
    expect(state.displayPressureObserved).toBe(true);
    expect(advanceFirstHourCampaign(state, "display-pressure").current).toBe("ownership");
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
      '{"version":3,"current":"prediction","completed":["first-light","first-light","nope"]}',
    );
    expect(state.completed).toEqual(["first-light"]);
    expect(state.current).toBe("prediction");
    expect(state.displayPressureObserved).toBe(false);
  });

  it("ties the display workload beat to accepted causal work, not a completion flag", () => {
    expect(workloadEventFromMetrics({ accepted: 0, acceptedTransactions: [] })).toBeNull();
    expect(
      workloadEventFromMetrics({ accepted: 1, acceptedTransactions: [{ causalId: "display:1" }] }),
    ).toBe("workload-run");
  });

  it("arms pressure only for a post-Demand shortfall or backpressure run", () => {
    expect(
      displayPressureObservationEventFromMetrics(
        {
          acceptedTransactions: [{ causalId: "pixel:0" }, { causalId: "pixel:1" }],
          backpressured: 0,
        },
        2,
        1,
      ),
    ).toBeNull();
    expect(
      displayPressureObservationEventFromMetrics(
        { acceptedTransactions: [{ causalId: "pixel:0" }], backpressured: 0 },
        2,
        1,
      ),
    ).toBe("display-pressure-observed");
    expect(
      displayPressureObservationEventFromMetrics(
        {
          acceptedTransactions: [{ causalId: "pixel:0" }, { causalId: "pixel:1" }],
          backpressured: 1,
        },
        2,
        1,
      ),
    ).toBe("display-pressure-observed");
    expect(
      displayPressureObservationEventFromMetrics(
        { acceptedTransactions: [], backpressured: 1 },
        8,
        0,
      ),
    ).toBeNull();
  });

  it("recognizes visible repetition only when duplication creates a fourth copy", () => {
    expect(repetitionEventFromTypeIds(["C-NOT", "C-NOT"], ["C-NOT"])).toBeNull();
    expect(repetitionEventFromTypeIds(["C-NOT", "C-NOT", "C-NOT"], ["C-NOT"])).toBe(
      "pattern-repeated",
    );
  });

  it("persists a final ownership direction and maps it to a real next machine", () => {
    let state = initialFirstHourCampaign();
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
      "workload-run",
      "display-pressure-observed",
      "display-pressure",
    ] as const) {
      state = advanceFirstHourCampaign(state, event);
    }
    state = chooseFirstHourDirection(state, "sound");
    expect(state.completed).toHaveLength(8);
    expect(state.ownershipChoice).toBe("sound");
    expect(firstHourDirectionMissionId("visual")).toBe("sf.counter4");
    expect(firstHourDirectionMissionId("sound")).toBe("sf.pwm2");
    expect(firstHourDirectionMissionId("programmable")).toBe("sf.rv32i-sum");
    expect(advanceFirstHourCampaign(state, "ownership-review")).toBe(state);
    expect(chooseFirstHourDirection(state, "visual")).toBe(state);
  });
});
