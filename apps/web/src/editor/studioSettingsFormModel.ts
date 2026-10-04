import type { StudioPreferenceId, StudioSettingsPanelProps } from "./studioSettingsModel";

export function preferenceChecked(
  props: StudioSettingsPanelProps,
  id: StudioPreferenceId,
): boolean {
  if (id === "cleanMode") return props.cleanMode;
  if (id === "performanceMode") return props.performanceMode;
  if (id === "stayOnClear") return props.stayOnClear;
  if (id === "reduceMotion") return props.reduceMotion;
  if (id === "muted") return props.muted;
  return props.deckMode;
}

export function preferenceChange(
  props: StudioSettingsPanelProps,
  id: StudioPreferenceId,
): (enabled: boolean) => void {
  if (id === "cleanMode") return props.onCleanModeChange;
  if (id === "performanceMode") return props.onPerformanceModeChange;
  if (id === "stayOnClear") return props.onStayOnClearChange;
  if (id === "reduceMotion") return props.onReduceMotionChange;
  if (id === "muted") return props.onMutedChange;
  return props.onDeckModeChange;
}

export function boolAttr(name: string | undefined): Record<string, string> {
  return name ? { [name]: "" } : {};
}

export type StudioSettingsFormProps = StudioSettingsPanelProps & {
  closeButtonRef: (el: HTMLButtonElement) => void;
  onDownloadBackup: () => void;
  onRestoreBackup: (file: File) => void;
  restoreBusy?: boolean;
  backupFeedback?: string | null;
};
