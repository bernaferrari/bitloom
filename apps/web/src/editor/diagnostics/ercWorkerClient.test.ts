import { describe, expect, it } from "vitest";
import { isErcWorkerResponse } from "./ercWorkerClient";

describe("ERC worker protocol", () => {
  it("accepts only revision-tagged result/error envelopes", () => {
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 4, issues: [] })).toBe(true);
    expect(isErcWorkerResponse({ type: "error", requestId: 1, revision: 4, message: "failed" })).toBe(true);
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 4 })).toBe(false);
    expect(isErcWorkerResponse({ type: "result", requestId: "1", revision: 4, issues: [] })).toBe(false);
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 0.5, issues: [] })).toBe(false);
  });
});
