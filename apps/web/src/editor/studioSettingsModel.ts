import type { ProjectDocument } from "@signal-foundry/project-model";
import type { LocaleId } from "../lib/i18n";
import { applyLocalBackup, parseBackupJson } from "../lib/localBackup";

export type UiScale = "100" | "115" | "130" | "150";
export type SupportTopic = "deck" | "crash" | "softlock";

export type StudioSettingsPanelProps = {
  open: boolean;
  locale: LocaleId;
  getBackupProject: () => ProjectDocument;
  desktopInfo: {
    version?: string | undefined;
    platform?: string | undefined;
    name?: string | undefined;
  } | null;
  playMs: number;
  supportOpen: boolean;
  unlockedAchievements: readonly string[];
  cleanMode: boolean;
  performanceMode: boolean;
  stayOnClear: boolean;
  reduceMotion: boolean;
  muted: boolean;
  deckMode: boolean;
  uiScale: UiScale;
  onClose: () => void;
  onSupportOpenChange: (open: boolean) => void;
  onOpenSupport: (topic: SupportTopic) => void;
  onCleanModeChange: (enabled: boolean) => void;
  onPerformanceModeChange: (enabled: boolean) => void;
  onStayOnClearChange: (enabled: boolean) => void;
  onReduceMotionChange: (enabled: boolean) => void;
  onMutedChange: (enabled: boolean) => void;
  onDeckModeChange: (enabled: boolean) => void;
  onUiScaleChange: (scale: UiScale) => void;
  onLocaleChange: (locale: LocaleId) => void;
  onStatus: (message: string) => void;
  onExportStudyData: () => void;
  studyConsent: boolean;
  onStudyConsentChange: (granted: boolean) => void;
  onResetCertification: () => void;
  onResetProgress: () => void;
  onResetProgressAndPrefs: () => void;
  onResetAll: () => void;
};

export const STUDIO_PREFERENCE_PORTS = [
  { id: "cleanMode", labelKey: "settings.cleanMode", dataAttribute: "data-settings-clean" },
  { id: "performanceMode", labelKey: "settings.perfMode", dataAttribute: "data-settings-perf" },
  {
    id: "stayOnClear",
    labelKey: "settings.stayOnClear",
    dataAttribute: "data-settings-stay-clear",
  },
  {
    id: "reduceMotion",
    labelKey: "settings.reduceMotion",
    dataAttribute: "data-settings-reduce-motion",
  },
  { id: "muted", labelKey: "settings.mute", dataAttribute: "data-settings-mute" },
  { id: "deckMode", labelKey: "settings.deck", dataAttribute: "data-settings-deck" },
] as const;

export type StudioPreferenceId = (typeof STUDIO_PREFERENCE_PORTS)[number]["id"];

export const STUDIO_KEYMAP_ROWS = [
  {
    id: "tools",
    parts: [
      { key: "V", labelKey: "settings.keymap.move" },
      { key: "W", labelKey: "settings.keymap.wire" },
      { key: "Q", labelKey: "settings.keymap.placeLast" },
    ],
  },
  {
    id: "palette",
    parts: [
      { key: "/ or P", labelKey: "settings.keymap.palette" },
      { key: "R", labelKey: "arrange.rotateCw" },
      { key: "F8", labelKey: "settings.keymap.freeze" },
    ],
  },
  {
    id: "flip",
    parts: [
      { key: "⇧H", labelKey: "arrange.flipH" },
      { key: "⇧V", labelKey: "arrange.flipV" },
    ],
  },
  {
    id: "edit",
    parts: [
      { key: "⌘Z", labelKey: "settings.keymap.undo" },
      { key: "⇧⌘Z", labelKey: "settings.keymap.redo" },
      { key: "⌘Enter", labelKey: "settings.keymap.test" },
    ],
  },
  {
    id: "nav",
    parts: [
      { key: "Space", labelKey: "settings.keymap.pan" },
      { key: "Esc", labelKey: "settings.keymap.cancel" },
      { key: "?", labelKey: "settings.keymap.thisHelp" },
    ],
  },
  { id: "controller", parts: [], noteKey: "settings.keymap.controller" },
] as const;

export const STUDIO_TIP_CARDS = [
  {
    id: "studio",
    data: "data-settings-studio-tip",
    topic: "deck" as const,
    goalKey: "settings.studioTipGoal",
    blurbKey: "settings.studioTipBlurb",
    supportKey: "settings.studioTipSupport",
    goalAttr: "data-settings-studio-tip-goal",
    blurbAttr: "data-settings-studio-tip-blurb",
    supportAttr: "data-settings-studio-tip-support-faq",
  },
  {
    id: "deck",
    data: "data-settings-deck-tip",
    topic: "deck" as const,
    goalKey: "settings.deckTipGoal",
    blurbKey: "settings.deckTipBlurb",
    supportKey: "settings.deckTipSupport",
    supportAttr: "data-settings-deck-tip-support-faq",
  },
  {
    id: "backup",
    data: "data-settings-backup-tip",
    topic: "crash" as const,
    goalKey: "settings.backupTipGoal",
    blurbKey: "settings.backupTipBlurb",
    supportKey: "settings.backupTipSupport",
    goalAttr: "data-settings-backup-tip-goal",
    blurbAttr: "data-settings-backup-tip-blurb",
    supportAttr: "data-settings-backup-tip-support-faq",
  },
] as const;

export const STUDIO_UI_SCALES = [
  { value: "100" as const, label: "100% — default" },
  { value: "115" as const, label: "115% — comfortable" },
  { value: "130" as const, label: "130% — Big Picture" },
  { value: "150" as const, label: "150% — couch / TV / arm length" },
] as const;

export function preferencePort(id: StudioPreferenceId) {
  return STUDIO_PREFERENCE_PORTS.find((p) => p.id === id);
}

export function parseUiScale(value: string): UiScale | null {
  return STUDIO_UI_SCALES.some((s) => s.value === value) ? (value as UiScale) : null;
}

export function parseLocaleId(
  value: string,
  allowed: readonly { id: LocaleId }[],
): LocaleId | null {
  return allowed.some((item) => item.id === value) ? (value as LocaleId) : null;
}

export function studioVersionLine(
  desktopInfo: {
    version?: string | undefined;
    platform?: string | undefined;
    name?: string | undefined;
  } | null,
  webSuffix: string,
): string {
  const base = "Signal Foundry v0.1.0";
  if (!desktopInfo) return `${base}${webSuffix}`;
  return `${base} · ${desktopInfo.name ?? "desktop"} ${desktopInfo.version ?? ""} (${desktopInfo.platform ?? ""})`;
}

export function backupDownloadStatusKey(ok: boolean): "settings.backupOk" | "settings.backupFail" {
  return ok ? "settings.backupOk" : "settings.backupFail";
}

export function backupRestoreStatusKey(
  ok: boolean,
): "status.backupRestored" | "status.restoreFailed" {
  return ok ? "status.backupRestored" : "status.restoreFailed";
}

export function applyBackupText(text: string): { ok: true } | { ok: false; error?: string } {
  try {
    const result = applyLocalBackup(parseBackupJson(text));
    if (!result.ok) return { ok: false, ...(result.error ? { error: result.error } : {}) };
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
