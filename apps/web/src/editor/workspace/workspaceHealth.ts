export const LARGE_DOCUMENT_ADVISORY_THRESHOLD = 1_000;

export function needsLargeDocumentAdvisory(
  componentCount: number,
  wireCount: number,
  threshold = LARGE_DOCUMENT_ADVISORY_THRESHOLD,
): boolean {
  return Math.max(0, componentCount) + Math.max(0, wireCount) >= threshold;
}
