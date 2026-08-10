import { describe, expect, it } from "vitest";
import { LARGE_DOCUMENT_ADVISORY_THRESHOLD, needsLargeDocumentAdvisory } from "./workspaceHealth";

describe("workspace document health", () => {
  it("uses the explicit document-unit policy threshold for the advisory", () => {
    expect(needsLargeDocumentAdvisory(400, 599)).toBe(false);
    expect(needsLargeDocumentAdvisory(400, 600)).toBe(true);
    expect(needsLargeDocumentAdvisory(LARGE_DOCUMENT_ADVISORY_THRESHOLD, 0)).toBe(true);
  });
});
