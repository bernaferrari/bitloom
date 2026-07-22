import * as Y from "yjs";
import { LocalAwareness } from "./awareness";

/**
 * Multi-tab sync via BroadcastChannel (no server).
 * WebSocket provider will replace/extend this in production collab.
 */
export function bindBroadcastSync(
  room: string,
  doc: Y.Doc,
  awareness: LocalAwareness,
): () => void {
  if (typeof BroadcastChannel === "undefined") {
    return () => {};
  }
  const ch = new BroadcastChannel(`cs-yjs:${room}`);

  const onDocUpdate = (update: Uint8Array, origin: unknown) => {
    if (origin === "broadcast") return;
    ch.postMessage({ type: "doc", update: Array.from(update) });
  };
  doc.on("update", onDocUpdate);

  const publishAwareness = () => {
    ch.postMessage({
      type: "awareness",
      clientID: awareness.clientID,
      state: awareness.getLocalState(),
    });
  };
  awareness.on("change", publishAwareness);

  ch.onmessage = (ev: MessageEvent) => {
    const data = ev.data as
      | { type: "doc"; update: number[] }
      | { type: "awareness"; clientID: number; state: Record<string, unknown> | null }
      | { type: "sync-request" };
    if (!data || typeof data !== "object") return;
    if (data.type === "doc") {
      Y.applyUpdate(doc, new Uint8Array(data.update), "broadcast");
    } else if (data.type === "awareness") {
      awareness.applyRemote(data.clientID, data.state);
    } else if (data.type === "sync-request") {
      const update = Y.encodeStateAsUpdate(doc);
      ch.postMessage({ type: "doc", update: Array.from(update) });
      publishAwareness();
    }
  };

  // ask peers for state
  ch.postMessage({ type: "sync-request" });
  publishAwareness();

  return () => {
    doc.off("update", onDocUpdate);
    awareness.off("change", publishAwareness);
    ch.close();
  };
}
