import type { NamedVersion } from "@signal-foundry/collab";

/** Durable history repository shared by every editor checkpoint entry point. */
export function projectVersionsStorageKey(projectId: string): string {
  return `cs:versions:${projectId}`;
}

export function legacyProjectCircuitVersionsStorageKey(
  projectId: string,
  circuitId: string,
): string {
  return `cs:versions:${projectId}:${circuitId}`;
}

export function legacyCircuitVersionsStorageKey(circuitId: string): string {
  return `cs.versions.${circuitId}`;
}

type StoredVersion = NamedVersion & { circuitId: string };
type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

function parse(raw: string | null, fallbackCircuitId: string): StoredVersion[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry) => {
      if (!entry || typeof entry !== "object") return [];
      const version = entry as Partial<StoredVersion>;
      if (typeof version.id !== "string" || typeof version.name !== "string") return [];
      return [{ ...version, circuitId: version.circuitId || fallbackCircuitId } as StoredVersion];
    });
  } catch {
    return [];
  }
}

function mergeVersions(...lists: readonly StoredVersion[][]): StoredVersion[] {
  const seen = new Set<string>();
  const merged: StoredVersion[] = [];
  for (const list of lists) {
    for (const version of list) {
      if (seen.has(version.id)) continue;
      seen.add(version.id);
      merged.push(version);
    }
  }
  return merged;
}

function readAllProjectVersions(storage: StorageLike, projectId: string, circuitId: string) {
  const projectKey = projectVersionsStorageKey(projectId);
  const project = parse(storage.getItem(projectKey), circuitId);
  const scoped = parse(
    storage.getItem(legacyProjectCircuitVersionsStorageKey(projectId, circuitId)),
    circuitId,
  );
  const circuit = parse(storage.getItem(legacyCircuitVersionsStorageKey(circuitId)), circuitId);
  const merged = mergeVersions(project, scoped, circuit);
  if (scoped.length || circuit.length || merged.length !== project.length) {
    try {
      storage.setItem(projectKey, JSON.stringify(merged));
    } catch {
      /* private mode or quota — the in-memory result remains usable */
    }
  }
  return merged;
}

export function loadProjectVersions(
  storage: StorageLike,
  projectId: string,
  circuitId: string,
): NamedVersion[] {
  return readAllProjectVersions(storage, projectId, circuitId).filter(
    (version) => version.circuitId === circuitId,
  );
}

export function persistProjectVersions(
  storage: StorageLike,
  projectId: string,
  circuitId: string,
  existing: readonly NamedVersion[],
  captured: NamedVersion,
): NamedVersion[] {
  const all = readAllProjectVersions(storage, projectId, circuitId);
  const current = existing.map((version) => ({ ...version, circuitId }) as StoredVersion);
  const next = mergeVersions([{ ...captured, circuitId } as StoredVersion], current, all);
  try {
    storage.setItem(projectVersionsStorageKey(projectId), JSON.stringify(next));
  } catch {
    /* private mode or quota */
  }
  return next.filter((version) => version.circuitId === circuitId);
}
