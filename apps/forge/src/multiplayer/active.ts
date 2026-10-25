import type { ForgeLiveSession } from "./session";
// Keep networking and Yjs out of the eager editor-state / Home import graph.
let activeSession: ForgeLiveSession | null = null;
export function setActiveLiveSession(session: ForgeLiveSession | null) { activeSession = session; }
export function getActiveLiveSession() { return activeSession; }
export function liveSessionWritable() { return activeSession?.writable ?? true; }
/** True means the room handled the command, including a read-only rejection. */
export function liveSessionUndo(redo = false) {
  if (!activeSession?.connected) return false;
  if (redo) activeSession.redo(); else activeSession.undo();
  return true;
}
