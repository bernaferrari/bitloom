import { validateProject, type ProjectDocument } from "@signal-foundry/project-model";
import { listValidProjects, mergeProjects } from "./projectStore";

/** Local-first, user-controlled backup for progress and project documents. */

export const BACKUP_KEYS = [
  "circuit-studio.missions.v1",
  "circuit-studio.campaign.v1",
  "circuit-studio.achievements.v1",
  "circuit-foundry.mastery.v1",
  "circuit-foundry.floor.v1",
  "circuit-foundry.focusMode.v1",
  "circuit-foundry.ownership.v1",
  "circuit-studio.playtime.v1",
  "circuit-studio.exam.v1",
  "circuit-studio.research.v1",
  "circuit-studio.locale",
  "circuit-studio.delayed.v1",
  "circuit-studio.delayed.path.v1",
  // Deck / library prefs (machine switch without re-tuning)
  "circuit-studio.mute",
  "circuit-studio.deck",
  "circuit-studio.uiScale",
  "circuit-studio.reduceMotion",
  "circuit-studio.stayOnClear",
  "circuit-studio.perf",
  "circuit-studio.onboarding.v1",
  "circuit-studio.analytics.v1",
  "circuit-studio.firstRun.v1",
  "circuit-studio.unlocks.v1",
  "circuit-studio.blueprints.v1",
  "circuit-studio.tour.v1",
  "circuit-studio.clearStreak.v1",
  "circuit-studio.steamAchQueue.v1",
  "circuit-studio.keyTip",
  "circuit-studio.padTip",
] as const;

export type LocalBackupV2 = {
  exportedAt: string;
  version: 2;
  local: Record<string, string | null>;
  /** @deprecated legacy top-level mirrors */
  missions?: string | null;
  campaign?: string | null;
  achievements?: string | null;
  mastery?: string | null;
  project?: unknown;
};

export type LocalBackupV3 = Omit<LocalBackupV2, "version" | "project"> & {
  version: 3;
  projects: readonly ProjectDocument[];
};

export type LocalBackup = LocalBackupV2 | LocalBackupV3;

export function collectLocalBackup(project?: ProjectDocument): LocalBackupV3 {
  const local: Record<string, string | null> = {};
  if (typeof localStorage !== "undefined") {
    for (const k of BACKUP_KEYS) {
      local[k] = localStorage.getItem(k);
    }
  }
  if (typeof sessionStorage !== "undefined") {
    try {
      local["session:circuit-studio.coreLab.v1"] = sessionStorage.getItem(
        "circuit-studio.coreLab.v1",
      );
      local["session:circuit-studio.examWeakDomains"] = sessionStorage.getItem(
        "circuit-studio.examWeakDomains",
      );
      local["session:circuit-studio.examDraft.v1"] = sessionStorage.getItem(
        "circuit-studio.examDraft.v1",
      );
    } catch {
      /* */
    }
  }
  const backup: LocalBackupV3 = {
    exportedAt: new Date().toISOString(),
    version: 3,
    local,
    projects: project ? [project] : listValidProjects(),
  };
  const missions = local["circuit-studio.missions.v1"];
  const campaign = local["circuit-studio.campaign.v1"];
  const achievements = local["circuit-studio.achievements.v1"];
  const mastery = local["circuit-foundry.mastery.v1"];
  if (missions !== undefined) backup.missions = missions;
  if (campaign !== undefined) backup.campaign = campaign;
  if (achievements !== undefined) backup.achievements = achievements;
  if (mastery !== undefined) backup.mastery = mastery;
  return backup;
}

export function downloadLocalBackup(project?: ProjectDocument): void {
  const payload = collectLocalBackup(project);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = `circuit-studio-backup-${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

type StorageWrite = Readonly<{ storage: "local" | "session"; key: string; value: string }>;

type RestorePlan = Readonly<{
  projects: readonly ProjectDocument[];
  writes: readonly StorageWrite[];
}>;

const SESSION_KEYS = new Set([
  "session:circuit-studio.coreLab.v1",
  "session:circuit-studio.examWeakDomains",
  "session:circuit-studio.examDraft.v1",
]);
const LOCAL_KEYS = new Set<string>(BACKUP_KEYS);

function validatedProjects(data: Record<string, unknown>): ProjectDocument[] {
  const version = data.version;
  if (version !== undefined && version !== 2 && version !== 3) {
    throw new Error(`Unsupported backup version: ${String(version)}`);
  }
  const candidates =
    data.version === 3 ? data.projects : data.project === undefined ? [] : [data.project];
  if (!Array.isArray(candidates)) throw new Error("Backup projects must be an array");
  const ids = new Set<string>();
  return candidates.map((candidate, index) => {
    const result = validateProject(candidate);
    if (!result.ok) {
      const detail = result.error.map((issue) => issue.path || issue.message).join(", ");
      throw new Error(`Invalid backup project ${index + 1}: ${detail}`);
    }
    if (ids.has(result.value.id))
      throw new Error(`Duplicate backup project id: ${result.value.id}`);
    ids.add(result.value.id);
    return result.value;
  });
}

function buildRestorePlan(data: Record<string, unknown>): RestorePlan {
  const writes: StorageWrite[] = [];
  const addWrite = (key: string, value: unknown) => {
    if (value == null || value === "") return;
    if (typeof value !== "string") throw new Error(`Invalid backup value for ${key}`);
    if (SESSION_KEYS.has(key)) {
      writes.push({ storage: "session", key: key.slice("session:".length), value });
    } else if (LOCAL_KEYS.has(key)) {
      writes.push({ storage: "local", key, value });
    }
  };

  if (data.local !== undefined) {
    if (!data.local || typeof data.local !== "object" || Array.isArray(data.local)) {
      throw new Error("Backup local data must be an object");
    }
    for (const [key, value] of Object.entries(data.local)) addWrite(key, value);
  } else {
    addWrite("circuit-studio.missions.v1", data.missions);
    addWrite("circuit-studio.campaign.v1", data.campaign);
    addWrite("circuit-studio.achievements.v1", data.achievements);
    addWrite("circuit-foundry.mastery.v1", data.mastery);
  }
  return { projects: validatedProjects(data), writes };
}

export function applyLocalBackup(data: LocalBackup | Record<string, unknown>): {
  ok: boolean;
  error?: string;
} {
  try {
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new Error("Invalid backup JSON");
    const plan = buildRestorePlan(data as Record<string, unknown>);
    const previous = plan.writes.map((write) => ({
      ...write,
      value: (write.storage === "local" ? localStorage : sessionStorage).getItem(write.key),
    }));
    const priorProjects = localStorage.getItem("circuit-studio.m0.projects");
    try {
      mergeProjects(plan.projects);
      for (const write of plan.writes) {
        (write.storage === "local" ? localStorage : sessionStorage).setItem(write.key, write.value);
      }
    } catch (error) {
      if (priorProjects === null) localStorage.removeItem("circuit-studio.m0.projects");
      else localStorage.setItem("circuit-studio.m0.projects", priorProjects);
      for (const item of previous) {
        const storage = item.storage === "local" ? localStorage : sessionStorage;
        if (item.value === null) storage.removeItem(item.key);
        else storage.setItem(item.key, item.value);
      }
      throw error;
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function parseBackupJson(text: string): LocalBackup {
  const data = JSON.parse(text) as LocalBackup;
  if (!data || typeof data !== "object") throw new Error("Invalid backup JSON");
  return data;
}
