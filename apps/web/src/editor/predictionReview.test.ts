import { describe, expect, it } from "vitest";
import { reviewPrediction } from "./predictionReview";
const mission = { outputs: ["Y"], rows: [{ in: { A: "0" as const }, out: { Y: "1" as const } }] };
const row = (actual: string) => ({ in: { A: "0" }, expected: { Y: "1" }, actual: { Y: actual } });
describe("prediction review", () => {
  it("distinguishes revising a prediction from repairing a circuit", () => {
    expect(reviewPrediction(mission, { Y: "0" }, { rows: [row("1")] })[0]?.state).toBe("revised");
    expect(reviewPrediction(mission, { Y: "0" }, { rows: [row("0")] })[0]?.state).toBe("circuit");
    expect(reviewPrediction(mission, { Y: "1" }, { rows: [row("1")] })[0]?.state).toBe("matched");
    expect(reviewPrediction(mission, { Y: "1" }, { rows: [row("X")] })[0]?.state).toBe("unknown");
  });
  it("does not manufacture evidence from the answer key or unrelated checks", () => {
    expect(reviewPrediction(mission, { Y: "0" }, null)).toEqual([]);
    expect(reviewPrediction(mission, { Y: "0" }, { rows: [{ actual: { Y: "1" } }] })).toEqual([]);
    expect(
      reviewPrediction(mission, { Y: "0" }, { rows: [{ ...row("0"), in: { A: "1" } }] }),
    ).toEqual([]);
    expect(
      reviewPrediction(mission, { Y: "0" }, { rows: [{ ...row("1"), expected: { Y: "0" } }] }),
    ).toEqual([]);
    expect(reviewPrediction(mission, {}, { rows: [row("1")] })).toEqual([]);
  });
});
