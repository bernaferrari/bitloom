import type { EditorDocumentSession } from "./session";

/** Browser navigation does not unmount the SPA before its pending autosave is cancelled. */
export function installDocumentExitCheckpoint(
  session: Pick<EditorDocumentSession, "checkpoint">,
  target: EventTarget,
): () => void {
  const checkpoint = () => session.checkpoint();
  target.addEventListener("beforeunload", checkpoint);
  target.addEventListener("pagehide", checkpoint);
  return () => {
    target.removeEventListener("beforeunload", checkpoint);
    target.removeEventListener("pagehide", checkpoint);
  };
}
