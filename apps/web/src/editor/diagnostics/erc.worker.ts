import { analyzeErc } from "./erc";
import type { ErcWorkerRequest, ErcWorkerResponse } from "./ercWorkerClient";

type WorkerScope = {
  onmessage: ((event: MessageEvent<ErcWorkerRequest>) => void) | null;
  postMessage: (message: ErcWorkerResponse) => void;
};

const scope = self as unknown as WorkerScope;

scope.onmessage = (event: MessageEvent<ErcWorkerRequest>) => {
  const request = event.data;
  try {
    const issues = analyzeErc(request.components, request.wires, request.legacyAmbiguousWireIds, {
      ...(request.junctions ? { junctions: request.junctions } : {}),
      nets: request.nets,
    });
    scope.postMessage({
      type: "result",
      requestId: request.requestId,
      revision: request.revision,
      issues,
    });
  } catch (error) {
    scope.postMessage({
      type: "error",
      requestId: request.requestId,
      revision: request.revision,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
