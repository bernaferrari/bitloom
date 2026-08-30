import { uiText as t } from "../lib/i18n";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormBackup(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <>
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
        class="mt-2 flex w-full items-center justify-between gap-2 text-[12px] text-muted-foreground"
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
      <label class="cs-btn cs-btn--sm mt-2 w-full cursor-pointer text-center" data-backup-import>
        {t("studio.restoreLocalBackup", locale())}
        <input
          type="file"
          accept="application/json,.json"
          class="hidden"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) props.onRestoreBackup(file);
          }}
        />
      </label>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-reset-progress
        onClick={props.onResetCertification}
      >
        {t("status.resetProgressSoft", locale())}
      </button>
    </>
  );
}
