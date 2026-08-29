import { describe, expect, it } from "vitest";
import { ErcWorkerClient, isErcWorkerResponse, type ErcWorkerRequest } from "./ercWorkerClient";

describe("ERC worker protocol", () => {
  it("accepts only revision-tagged result/error envelopes", () => {
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 4, issues: [] })).toBe(
      true,
    );
    expect(
      isErcWorkerResponse({ type: "error", requestId: 1, revision: 4, message: "failed" }),
    ).toBe(true);
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 4 })).toBe(false);
    expect(isErcWorkerResponse({ type: "result", requestId: "1", revision: 4, issues: [] })).toBe(
      false,
    );
    expect(isErcWorkerResponse({ type: "result", requestId: 1, revision: 0.5, issues: [] })).toBe(
      false,
    );
  });

  it("forwards canonical junction and net facts to the worker", async () => {
    let posted: ErcWorkerRequest | undefined;
    const worker = {
      onmessage: null as Worker["onmessage"],
      onerror: null as Worker["onerror"],
      postMessage: (request: ErcWorkerRequest) => {
        posted = request;
      },
      terminate: () => undefined,
    } as unknown as Worker;
    const client = new ErcWorkerClient(worker);
    const result = client.run(
      9,
      [],
      [],
      [],
      [{ id: "join", wireIds: ["left", "right"] }],
      [{ id: "net", endpoints: [], wireIds: ["left", "right"], junctionIds: ["join"] }],
    );
    expect(posted).toMatchObject({
      revision: 9,
      junctions: [{ id: "join", wireIds: ["left", "right"] }],
      nets: [{ id: "net", wireIds: ["left", "right"] }],
    });
    worker.onmessage?.({
      data: { type: "result", requestId: posted!.requestId, revision: 9, issues: [] },
    } as MessageEvent);
    await expect(result).resolves.toEqual([]);
  });
});
