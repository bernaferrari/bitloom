import { For } from "solid-js";
import { ACHIEVEMENTS } from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { uiText as t } from "../lib/i18n";
import type { StudioSettingsFormProps } from "./studioSettingsFormModel";

export function StudioSettingsFormAchievements(props: StudioSettingsFormProps) {
  const locale = () => props.locale;
  return (
    <div class="mt-3 rounded-xl border border-border/60 bg-black/20 p-3">
      <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
        {t("settings.achievements", locale())} {props.unlockedAchievements.length}/
        {ACHIEVEMENTS.length}
      </div>
      <ul
        class="mt-2 max-h-40 space-y-1 overflow-auto text-[12px]"
        tabIndex={0}
        aria-label={t("settings.achievements", locale())}
      >
        <For each={ACHIEVEMENTS}>
          {(achievement) => (
            <li
              class="flex items-center gap-1.5"
              classList={{ "opacity-40": !props.unlockedAchievements.includes(achievement.id) }}
            >
              <span class="w-4 text-center">{achievement.icon}</span>
              <span class="font-600">
                {achievementCopy(achievement.id, locale(), achievement).title}
              </span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
