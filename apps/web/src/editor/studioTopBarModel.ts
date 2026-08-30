import { uiText as t, type LocaleId } from "../lib/i18n";
import type { MoreCommand } from "./EditorCommandMenus";
import type { StudioSettingsPanelProps } from "./StudioSettingsPanel";

export function persistStudioFlag(key: string, enabled: boolean): void {
  try {
    localStorage.setItem(key, enabled ? "1" : "0");
  } catch {
    /* optional */
  }
}

export function createStudioTopBarCommandHandler(
  p: Readonly<{
    closeMore: () => void;
    runSim: () => void;
    openMission: () => void;
    openDebug: () => void;
    exportVhdl: () => void;
    exportVerilog: () => void;
    exportBlif: () => void;
    runAgent: () => void;
    saveBlueprint: () => void;
    foldModule: () => void;
    openAchievements: () => void;
    openSettings: () => void;
    openSupport: () => void;
    openResetViaSupport: () => void;
    saveVersion: () => void;
  }>,
): (command: MoreCommand) => void {
  return (command) => {
    p.closeMore();
    if (command === "run") p.runSim();
    else if (command === "mission") p.openMission();
    else if (command === "debug") p.openDebug();
    else if (command === "vhdl") p.exportVhdl();
    else if (command === "verilog") p.exportVerilog();
    else if (command === "blif") p.exportBlif();
    else if (command === "ai") p.runAgent();
    else if (command === "blueprint") p.saveBlueprint();
    else if (command === "fold") p.foldModule();
    else if (command === "achievements") p.openAchievements();
    else if (command === "settings") p.openSettings();
    else if (command === "support") p.openSupport();
    else if (command === "reset") p.openResetViaSupport();
    else if (command === "checkpoint") p.saveVersion();
  };
}

export function createStudioTopBarSettings(
  p: Omit<
    StudioSettingsPanelProps,
    "onPerformanceModeChange" | "onStayOnClearChange" | "onMutedChange"
  > &
    Readonly<{
      setPerformanceMode: (enabled: boolean) => void;
      setStayOnClear: (enabled: boolean) => void;
      setMuted: (enabled: boolean) => void;
    }>,
): StudioSettingsPanelProps {
  return {
    ...p,
    onPerformanceModeChange: (enabled) => {
      p.setPerformanceMode(enabled);
      persistStudioFlag("circuit-studio.perf", enabled);
    },
    onStayOnClearChange: (enabled) => {
      p.setStayOnClear(enabled);
      persistStudioFlag("circuit-studio.stayOnClear", enabled);
    },
    onMutedChange: (enabled) => {
      p.setMuted(enabled);
      persistStudioFlag("circuit-studio.mute", enabled);
    },
  };
}

export function studioMuteAttr(muted: boolean): "1" | "0" {
  return muted ? "1" : "0";
}

export function studioUndoTitle(locale: LocaleId): string {
  return `${t("chrome.undo", locale)} (⌘Z)`;
}

export function studioRedoTitle(locale: LocaleId): string {
  return `${t("chrome.redo", locale)} (⌘⇧Z)`;
}

export function studioMuteLabel(locale: LocaleId, muted: boolean): string {
  if (locale === "pt-BR") return muted ? "Reativar sons" : "Silenciar sons";
  return muted ? "Unmute sounds" : "Mute sounds";
}

export type StudioTopBarUtilityCommand = "pause" | "sound" | "theme";

export type StudioTopBarUtilityItem = Readonly<{
  command: StudioTopBarUtilityCommand;
  label: string;
  shortcut?: string;
}>;

function studioThemeActionLabel(locale: LocaleId, theme: "light" | "dark"): string {
  const useLight = theme === "dark";
  if (locale === "pt-BR") return useLight ? "Usar tema claro" : "Usar tema escuro";
  return useLight ? "Use light theme" : "Use dark theme";
}

export function studioTopBarUtilityItems(
  locale: LocaleId,
  muted: boolean,
  theme: "light" | "dark",
): readonly StudioTopBarUtilityItem[] {
  return [
    {
      command: "pause",
      label: t("chrome.pauseStudio", locale),
      shortcut: "Esc",
    },
    {
      command: "sound",
      label: studioMuteLabel(locale, muted),
    },
    {
      command: "theme",
      label: studioThemeActionLabel(locale, theme),
    },
  ];
}

export function createStudioTopBarUtilityHandler(
  p: Readonly<{
    closeMore: () => void;
    pause: () => void;
    toggleSound: () => void;
    toggleTheme: () => void;
  }>,
): (command: StudioTopBarUtilityCommand) => void {
  const actions: Record<StudioTopBarUtilityCommand, () => void> = {
    pause: p.pause,
    sound: p.toggleSound,
    theme: p.toggleTheme,
  };
  return (command) => {
    p.closeMore();
    actions[command]();
  };
}

export function studioMoreLabel(locale: LocaleId): string {
  return locale === "pt-BR" ? "Mais" : "More";
}

export function studioMoreMenuId(): "studio-more-command-menu" {
  return "studio-more-command-menu";
}

export function muteStatus(locale: LocaleId, muted: boolean): string {
  return muted ? t("status.soundMuted", locale) : t("status.soundOn", locale);
}

export function languageStatus(locale: LocaleId): string {
  return locale === "pt-BR" ? t("status.languagePt", locale) : t("status.languageEn", locale);
}

export function circuitCreatedStatus(
  locale: LocaleId,
  circuits: readonly { id: string; name?: string }[],
  circuitId: string,
): string {
  const name = circuits.find((circuit) => circuit.id === circuitId)?.name ?? "";
  return t("status.created", locale).replace("{name}", name);
}

export function circuitSelectedStatus(locale: LocaleId, name: string): string {
  return t("status.crumbChip", locale).replace("{name}", name);
}

export function confirmAndReset(message: string, apply: () => void, after: () => void): void {
  if (!confirm(message)) return;
  apply();
  after();
}
