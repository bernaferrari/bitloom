import * as Y from "yjs";
import { saveDocToIdbResult, type SaveDocResult } from "@signal-foundry/collab";

type PendingCheckpoint = { update: Uint8Array; saved: Promise<SaveDocResult> };
const pending = new Map<string, PendingCheckpoint>();

/** Capture before the owner destroys its document; serialize writes across sheet remounts. */
export function saveDocumentCheckpoint(roomId: string, document: Y.Doc): void {
  const update = Y.encodeStateAsUpdate(document);
  const captured = new Y.Doc();
  Y.applyUpdate(captured, update);
  const previous = pending.get(roomId);
  const checkpoint: PendingCheckpoint = {
    update,
    saved: Promise.resolve(previous?.saved).then(() => saveDocToIdbResult(roomId, captured)),
  };
  pending.set(roomId, checkpoint);
  void checkpoint.saved.then((result) => {
    captured.destroy();
    // Failed writes stay recoverable in this session until a later checkpoint succeeds.
    if (result.status === "saved" && pending.get(roomId) === checkpoint) pending.delete(roomId);
  });
}

export async function waitForDocumentCheckpoint(roomId: string): Promise<Uint8Array | undefined> {
  const checkpoint = pending.get(roomId);
  if (!checkpoint) return undefined;
  await checkpoint.saved;
  return checkpoint.update;
}
