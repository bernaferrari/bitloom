import { uiText as t } from "../lib/i18n";
import { Show } from "solid-js";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormBackup(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  let fileInput: HTMLInputElement | undefined;
  return (
    <>
      <Show when={props.backupFeedback}>
        <p
          class="mt-2 rounded-lg border border-border bg-muted/30 p-3 text-sm leading-relaxed"
          role="status"
          aria-live="polite"
          data-settings-backup-feedback
        >
          {props.backupFeedback}
        </p>
      </Show>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-backup-export
        onClick={props.onDownloadBackup}
      >
        {t("settings.downloadBackup", locale())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-study-export
        onClick={props.onExportStudyData}
      >
        {t("settings.downloadStudyData", locale())}
      </button>
      <label
        class="mt-2 flex w-full items-center justify-between gap-2 text-xs text-muted-foreground"
        data-study-consent
      >
        <span>{t("settings.studyConsent", locale())}</span>
        <input
          type="checkbox"
          class="h-4 w-4"
          checked={props.studyConsent}
          onChange={(event) => props.onStudyConsentChange(event.currentTarget.checked)}
        />
      </label>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-backup-import
        disabled={props.restoreBusy}
        onClick={() => fileInput?.click()}
      >
        {props.restoreBusy
          ? t("settings.restoringBackup", locale())
          : t("studio.restoreLocalBackup", locale())}
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        class="hidden"
        aria-label={t("studio.restoreLocalBackup", locale())}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) props.onRestoreBackup(file);
        }}
      />
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-reset-progress
        onClick={props.onResetCertification}
      >
        {t("status.resetProgressSoft", locale())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-3 w-full text-muted-foreground"
        onClick={props.onResetAll}
      >
        {t("studio.resetProgress", locale())}
      </button>
    </>
  );
}
