import type { CollaborationRole, CollaborationSession } from "@signal-foundry/collab";

const MAX_AWARENESS_BYTES = 8 * 1024;
const MAX_SELECTION_IDS = 100;
const PEER_COLORS = ["#2563eb", "#0f766e", "#a21caf", "#b45309", "#be123c", "#4f46e5"] as const;

export function peerColor(userId: string): string {
  let hash = 2166136261;
  for (const character of userId) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return PEER_COLORS[(hash >>> 0) % PEER_COLORS.length]!;
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= 1_000_000
    ? value
    : null;
}

function shortString(value: unknown, maximum = 128): string | null {
  return typeof value === "string" && value.length <= maximum ? value : null;
}

export function sanitizeAwarenessStates(
  states: Map<number, Record<string, unknown>>,
  session: CollaborationSession,
  role: CollaborationRole,
  connectionClientIds = new Set<number>(),
): void {
  if (states.size > 4) throw new Error("awareness_state_count_exceeded");
  if (Buffer.byteLength(JSON.stringify([...states.values()])) > MAX_AWARENESS_BYTES) {
    throw new Error("awareness_payload_too_large");
  }
  for (const [clientId, state] of states) {
    if (Object.keys(state).length > 0) continue;
    if (connectionClientIds.has(clientId)) connectionClientIds.delete(clientId);
    else states.delete(clientId);
  }
  states.forEach((state, clientId) => {
    if (Object.keys(state).length === 0) return;
    if (!connectionClientIds.has(clientId)) {
      if (connectionClientIds.size >= 1) throw new Error("awareness_client_impersonation");
      connectionClientIds.add(clientId);
    }
    const cursor = state.cursor as Record<string, unknown> | null | undefined;
    const viewport = state.viewport as Record<string, unknown> | null | undefined;
    const selection = Array.isArray(state.selection)
      ? state.selection
          .slice(0, MAX_SELECTION_IDS)
          .map((value) => shortString(value))
          .filter((value) => value !== null)
      : [];
    states.set(clientId, {
      user: {
        id: session.userId,
        name: session.displayName,
        role,
        color: peerColor(session.userId),
      },
      cursor: cursor ? { x: finiteNumber(cursor.x) ?? 0, y: finiteNumber(cursor.y) ?? 0 } : null,
      selection,
      viewport: viewport
        ? {
            x: finiteNumber(viewport.x) ?? 0,
            y: finiteNumber(viewport.y) ?? 0,
            zoom: Math.min(8, Math.max(0.05, finiteNumber(viewport.zoom) ?? 1)),
          }
        : null,
      softLock: shortString(state.softLock),
      tool: shortString(state.tool, 64),
      circuit: shortString(state.circuit),
    });
  });
}
