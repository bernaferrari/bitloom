import { JsEngine } from "@signal-foundry/simulator-js";
import type { SimulationWorkerRequest, SimulationWorkerResponse } from "@signal-foundry/simulator-js";

type WorkerScope = {
  onmessage: ((event: MessageEvent<SimulationWorkerRequest>) => void) | null;
  postMessage: (message: SimulationWorkerResponse) => void;
};

const scope = self as unknown as WorkerScope;

scope.onmessage = (event: MessageEvent<SimulationWorkerRequest>) => {
  const request = event.data;
  if (request.type === "dispose") {
    scope.postMessage({ type: "result", requestId: request.requestId, result: { deltas: 0, changed: [], oscillation: false, values: {} } } satisfies SimulationWorkerResponse);
    return;
  }
  try {
    const engine = new JsEngine(request.netlist, {
      timed: request.timed,
      ...(request.defaultDelayPs === undefined ? {} : { defaultDelayPs: request.defaultDelayPs }),
    });
    for (const gate of request.netlist.gates) {
      if (gate.kind === "INPUT" || gate.kind === "CLOCK") engine.setInput(gate.id, request.inputs[gate.id] ?? gate.drive ?? "0");
    }
    const result = request.timed ? engine.settleTimed() : engine.settle();
    scope.postMessage({ type: "result", requestId: request.requestId, result } satisfies SimulationWorkerResponse);
  } catch (error) {
    scope.postMessage({
      type: "error",
      requestId: request.requestId,
      message: error instanceof Error ? error.message : String(error),
    } satisfies SimulationWorkerResponse);
  }
};
