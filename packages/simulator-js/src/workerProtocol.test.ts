import { describe, expect, it } from "vitest";
import { isSimulationWorkerResponse } from "./workerProtocol";

describe("simulation worker protocol", () => {
  it("accepts only tagged responses with integer request ids", () => {
    expect(isSimulationWorkerResponse({ type: "result", requestId: 1, result: {} })).toBe(true);
    expect(isSimulationWorkerResponse({ type: "error", requestId: 2, message: "failed" })).toBe(true);
    expect(isSimulationWorkerResponse({ type: "result", requestId: 1.5 })).toBe(false);
    expect(isSimulationWorkerResponse({ type: "unknown", requestId: 1 })).toBe(false);
  });
});
