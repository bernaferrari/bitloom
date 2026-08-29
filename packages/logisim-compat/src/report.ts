import type { ImportClass, ImportItem, ImportReport } from "./parse";

export type ImportSummary = Readonly<{
  counts: Readonly<Record<ImportClass, number>>;
  totalObjects: number;
  mappedObjects: number;
  preservedObjects: number;
  weightedScore: number;
  status: "exact" | "partial" | "unsupported" | "rejected";
}>;

const WEIGHTS: Record<ImportClass, number> = {
  exact: 1,
  equivalent: 1,
  approximated: 0.5,
  opaque_preserved: 0.25,
  unsupported: 0,
};

/**
 * Produce a stable, reviewable import score. This is intentionally a weighted
 * object score, not a marketing compatibility percentage: approximations and
 * opaque records remain visible in the denominator.
 */
export function summarizeImportReport(
  report: Pick<ImportReport, "items" | "ok" | "errors">,
): ImportSummary {
  const counts: Record<ImportClass, number> = {
    exact: 0,
    equivalent: 0,
    approximated: 0,
    opaque_preserved: 0,
    unsupported: 0,
  };
  for (const item of report.items) counts[item.classification] += 1;
  const totalObjects = report.items.length;
  const weightedScore =
    totalObjects === 0
      ? 0
      : Math.round(
          (Object.entries(counts).reduce(
            (sum, [classification, count]) => sum + WEIGHTS[classification as ImportClass] * count,
            0,
          ) /
            totalObjects) *
            1000,
        ) / 1000;
  const mappedObjects = counts.exact + counts.equivalent + counts.approximated;
  const preservedObjects = counts.opaque_preserved + counts.unsupported;
  return {
    counts,
    totalObjects,
    mappedObjects,
    preservedObjects,
    weightedScore,
    status: !report.ok
      ? "rejected"
      : preservedObjects === 0
        ? "exact"
        : mappedObjects > 0
          ? "partial"
          : "unsupported",
  };
}

export function summarizeImportItems(
  items: readonly ImportItem[],
  ok = true,
  errors: readonly string[] = [],
): ImportSummary {
  return summarizeImportReport({ items: [...items], ok, errors: [...errors] });
}
