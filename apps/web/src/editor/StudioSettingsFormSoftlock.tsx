import { uiText as t } from "../lib/i18n";
import { SOFTLOCK_STRANGER_LAW, SOFTLOCK_STRANGER_TIP } from "../lib/softlockRecovery";
import { teachingCopy } from "../lib/presentationCopy";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormSoftlock(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <div
      class="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3"
      data-settings-reset-progress
      data-settings-softlock
    >
      <div class="text-[12px] font-700 uppercase tracking-wide text-amber-200/90">
        {t("settings.softlock", locale())}
      </div>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
        {t("settings.softlockBlurb", locale())}
      </p>
      <div
        class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[12px] leading-snug"
        data-settings-softlock-tip
      >
        <div class="font-650 opacity-90">{t("settings.softlockTipGoal", locale())}</div>
        <div class="opacity-85">{t("settings.softlockTipBlurb", locale())}</div>
        <div class="opacity-80" data-softlock-stranger-tip>
          {teachingCopy(SOFTLOCK_STRANGER_TIP)}
        </div>
        <div class="opacity-75" data-softlock-stranger-law>
          {teachingCopy(SOFTLOCK_STRANGER_LAW)}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-settings-softlock-tip-support-faq
          onClick={() => props.onOpenSupport("softlock")}
        >
          {t("settings.softlockTipSupport", locale())}
        </button>
      </div>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-settings-reset-btn
        onClick={props.onResetProgress}
      >
        {t("settings.softlockBtn", locale())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-settings-reset-prefs-btn
        onClick={props.onResetProgressAndPrefs}
      >
        {t("settings.softlockPrefsBtn", locale())}
      </button>
    </div>
  );
}
