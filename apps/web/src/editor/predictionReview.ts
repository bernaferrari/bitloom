import type { Mission } from "../lib/missions";

export type PredictionCheck = {
  rows?:
    | readonly {
        in?: Readonly<Record<string, string>>;
        expected?: Readonly<Record<string, string>>;
        actual?: Readonly<Record<string, string>>;
      }[]
    | undefined;
};

export type PredictionReviewRow = Readonly<{
  output: string;
  predicted: string;
  observed: string;
  expected: string;
  state: "matched" | "revised" | "circuit" | "unknown";
}>;

/** Predictions refer to the first stimulus, never to an unrelated failing row. */
export function reviewPrediction(
  mission: Pick<Mission, "outputs" | "rows">,
  prediction: Readonly<Record<string, string>>,
  check: PredictionCheck | null | undefined,
): PredictionReviewRow[] {
  const stimulus = mission.rows[0];
  if (!stimulus) return [];
  if (mission.outputs.some((output) => prediction[output] !== "0" && prediction[output] !== "1"))
    return [];
  const same = (a: Record<string, unknown>, b: Record<string, unknown>) =>
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(([key, value]) => b[key] === value);
  const row = check?.rows?.find(
    (row) =>
      row.in && row.expected && same(row.in, stimulus.in) && same(row.expected, stimulus.out),
  );
  if (!row) return [];
  return mission.outputs.map((output) => {
    const predicted = prediction[output] ?? "?";
    const observed = row.actual?.[output] ?? "X";
    const expected = row.expected?.[output] ?? "?";
    const state =
      observed !== "0" && observed !== "1"
        ? "unknown"
        : observed !== expected
          ? "circuit"
          : predicted === observed
            ? "matched"
            : "revised";
    return { output, predicted, observed, expected, state };
  });
}
