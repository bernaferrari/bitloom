import { PackedEngineV2, elaboratePackedNetlistV2 } from "@signal-foundry/simulator-js";
import type { PackedLogicValue } from "@signal-foundry/core";
import type { HierarchicalPackedNetlistV2, PackedStepResultV2 } from "@signal-foundry/simulator-js";

type Request =
  | Readonly<{
      type: "run";
      requestId: number;
      revision: number;
      sessionKey: string;
      netlist: HierarchicalPackedNetlistV2;
      inputs: Readonly<Record<string, PackedLogicValue>>;
    }>
  | Readonly<{ type: "cancel"; requestId: number; revision: number; sessionKey: string }>
  | Readonly<{ type: "dispose"; requestId: number; sessionKey: string }>;

type Response =
  | Readonly<{ type: "result"; requestId: number; revision: number; result: PackedStepResultV2 }>
  | Readonly<{ type: "error"; requestId: number; revision: number; message: string }>;

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Request>) => void) | null;
  postMessage: (message: Response) => void;
};
const sessions = new Map<string, PackedEngineV2>();
const newestRevision = new Map<string, number>();

scope.onmessage = (event: MessageEvent<Request>) => {
  const request = event.data;
  if (request.type === "cancel") {
    newestRevision.set(
      request.sessionKey,
      Math.max(newestRevision.get(request.sessionKey) ?? -1, request.revision),
    );
    return;
  }
  if (request.type === "dispose") {
    sessions.delete(request.sessionKey);
    newestRevision.delete(request.sessionKey);
    return;
  }
  newestRevision.set(
    request.sessionKey,
    Math.max(newestRevision.get(request.sessionKey) ?? -1, request.revision),
  );
  try {
    let engine = sessions.get(request.sessionKey);
    if (!engine) {
      engine = new PackedEngineV2(elaboratePackedNetlistV2(request.netlist));
      sessions.set(request.sessionKey, engine);
    }
    for (const [gateId, value] of Object.entries(request.inputs)) engine.setInput(gateId, value);
    const result = engine.settle();
    if (request.revision < (newestRevision.get(request.sessionKey) ?? -1)) return;
    scope.postMessage({
      type: "result",
      requestId: request.requestId,
      revision: request.revision,
      result,
    });
  } catch (error) {
    if (request.revision < (newestRevision.get(request.sessionKey) ?? -1)) return;
    scope.postMessage({
      type: "error",
      requestId: request.requestId,
      revision: request.revision,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
