export type UnlockId = string;

export type UnlockDef = {
  id: UnlockId;
  title: string;
  blurb: string;
  requiresMissions?: string[];
};

export type UnlockProgress = {
  crystallized: string[];
};

const KEY = "circuit-studio.unlocks.v1";

export const UNLOCKS: UnlockDef[] = [
  {
    id: "palette-basics",
    title: "Basics",
    blurb: "I/O and gates on the canvas.",
  },
  {
    id: "mission-and",
    title: "AND lab",
    blurb: "Two-input decisions.",
    requiresMissions: ["sf.blink"],
  },
  {
    id: "mission-half-add",
    title: "Half adder",
    blurb: "Sum and carry.",
    requiresMissions: ["sf.and"],
  },
  {
    id: "blueprints",
    title: "Blueprints",
    blurb: "Save and stamp selections.",
    requiresMissions: ["sf.blink"],
  },
];

export function loadUnlocks(): UnlockProgress {
  if (typeof localStorage === "undefined") return { crystallized: ["palette-basics"] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { crystallized: ["palette-basics"] };
    const parsed = JSON.parse(raw) as UnlockProgress;
    const crystallized = Array.isArray(parsed.crystallized)
      ? parsed.crystallized.map(String)
      : ["palette-basics"];
    if (!crystallized.includes("palette-basics")) crystallized.unshift("palette-basics");
    return { crystallized };
  } catch {
    return { crystallized: ["palette-basics"] };
  }
}

export function saveUnlocks(p: UnlockProgress): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify({ crystallized: [...new Set(p.crystallized)] }));
}

export function isUnlocked(id: string, p: UnlockProgress): boolean {
  return p.crystallized.includes(id);
}

export function crystallize(p: UnlockProgress, id: string): UnlockProgress {
  if (p.crystallized.includes(id)) return p;
  const next = { crystallized: [...p.crystallized, id] };
  saveUnlocks(next);
  return next;
}

export function unlockDef(id: string): UnlockDef | undefined {
  return UNLOCKS.find((u) => u.id === id);
}

/** Accept both bare and sf.* mission ids from progress stores. */
function missionDone(done: Set<string>, id: string): boolean {
  if (done.has(id)) return true;
  if (id.startsWith("sf.") && done.has(id.slice(3))) return true;
  if (!id.startsWith("sf.") && done.has(`sf.${id}`)) return true;
  // legacy aliases
  const aliases: Record<string, string[]> = {
    blink: ["sf.blink", "sf.first-light", "sf.inverter"],
    "and-gate": ["sf.and"],
    and: ["sf.and"],
    "half-add": ["sf.half-add"],
  };
  for (const a of aliases[id] ?? []) {
    if (done.has(a)) return true;
  }
  return false;
}

export function syncMissionsToUnlocks(
  p: UnlockProgress,
  completedMissions: string[],
): UnlockProgress {
  let next = p;
  const done = new Set(completedMissions.map(String));
  for (const u of UNLOCKS) {
    if (next.crystallized.includes(u.id)) continue;
    const req = u.requiresMissions ?? [];
    if (req.length && req.every((m) => missionDone(done, m))) {
      next = crystallize(next, u.id);
    }
  }
  // mission-linked unlocks by id convention (sf.* + legacy bare ids)
  if (missionDone(done, "blink") || missionDone(done, "sf.blink")) {
    next = crystallize(next, "mission-and");
    next = crystallize(next, "blueprints");
  }
  if (missionDone(done, "and-gate") || missionDone(done, "sf.and")) {
    next = crystallize(next, "mission-half-add");
  }
  return next;
}
