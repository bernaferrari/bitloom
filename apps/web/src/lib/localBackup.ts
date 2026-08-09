
/**
 * Local-first backup for Steam/desktop machine switches.
 * No cloud — export/import JSON the user controls.
 */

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
  missions?: string | null | undefined;
  campaign?: string | null | undefined;
  achievements?: string | null | undefined;
  mastery?: string | null | undefined;
  project?: unknown | undefined;
};

export function collectLocalBackup(project?: unknown): LocalBackupV2 {
  const local: Record<string, string | null> = {};
  if (typeof localStorage !== "undefined") {
    for (const k of BACKUP_KEYS) {
      local[k] = localStorage.getItem(k);
    }
  }
  if (typeof sessionStorage !== "undefined") {
    try {
      local["session:circuit-studio.coreLab.v1"] = sessionStorage.getItem("circuit-studio.coreLab.v1");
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
  const backup: LocalBackupV2 = {
    exportedAt: new Date().toISOString(),
    version: 2,
    local,
  };
  const missions = local["circuit-studio.missions.v1"];
  const campaign = local["circuit-studio.campaign.v1"];
  const achievements = local["circuit-studio.achievements.v1"];
  const mastery = local["circuit-foundry.mastery.v1"];
  if (missions !== undefined) backup.missions = missions;
  if (campaign !== undefined) backup.campaign = campaign;
  if (achievements !== undefined) backup.achievements = achievements;
  if (mastery !== undefined) backup.mastery = mastery;
  if (project !== undefined) backup.project = project;
  return backup;
}

export function applyLocalBackup(data: LocalBackupV2 | Record<string, unknown>): { ok: boolean; error?: string } {
  try {
    const write = (k: string, v: unknown) => {
      if (v == null || v === "") return;
      const s = typeof v === "string" ? v : JSON.stringify(v);
      if (k.startsWith("session:")) {
        if (typeof sessionStorage !== "undefined") sessionStorage.setItem(k.slice("session:".length), s);
        return;
      }
      if (typeof localStorage !== "undefined") localStorage.setItem(k, s);
    };

    const local = (data as LocalBackupV2).local;
    if (local && typeof local === "object") {
      for (const [k, v] of Object.entries(local)) write(k, v);
    } else {
      const d = data as LocalBackupV2;
      write("circuit-studio.missions.v1", d.missions);
      write("circuit-studio.campaign.v1", d.campaign);
      write("circuit-studio.achievements.v1", d.achievements);
      write("circuit-foundry.mastery.v1", d.mastery);
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function parseBackupJson(text: string): LocalBackupV2 {
  const data = JSON.parse(text) as LocalBackupV2;
  if (!data || typeof data !== "object") throw new Error("Invalid backup JSON");
  return data;
}
