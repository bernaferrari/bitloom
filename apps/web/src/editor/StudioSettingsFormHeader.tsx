import { t } from "../lib/i18n";
import { studioVersionLine } from "./studioSettingsModel";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormHeader(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <div class="sticky top-0 z-10 -mx-1 flex items-start justify-between gap-2 bg-card px-1 pb-2">
      <div>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("settings.studio", locale())}
        </div>
        <h2 class="text-lg font-650 tracking-normal">{t("settings.title", locale())}</h2>
        <div class="mt-0.5 font-mono text-[12px] text-muted-foreground" data-app-version>
          {studioVersionLine(props.desktopInfo, t("settings.web", locale()))}
        </div>
      </div>
      <button
        ref={props.closeButtonRef}
        type="button"
        class="cs-btn cs-btn--sm"
        data-settings-close
        onClick={props.onClose}
        aria-label={t("settings.closeAria", locale())}
      >
        {t("settings.close", locale())}
      </button>
    </div>
  );
}
