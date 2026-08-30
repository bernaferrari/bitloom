import { uiText as t } from "../lib/i18n";
import { formatPlaytime } from "../lib/playtime";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormPlaytime(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3" data-studio-playtime>
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("settings.playtime", locale())}
      </div>
      <div class="mt-1 text-[12px] text-foreground/90" data-playtime-value>
        {formatPlaytime(props.playMs)}
      </div>
      <p class="mt-1 text-[12px] text-muted-foreground">{t("settings.playtimeHint", locale())}</p>
    </div>
  );
}
