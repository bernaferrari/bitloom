import { For, Show } from "solid-js";
import { ACHIEVEMENTS, type AchievementState } from "../lib/achievements";
import { achievementCopy } from "../lib/achievementCopy";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { POCKET_MODULES, type OwnershipState } from "../lib/ownership";
import { moduleStateCopy, pocketModuleCopy } from "../lib/ownershipCopy";
import { layersModulesSummary } from "./layersPanelModel";

export function LayersPanelPocket(props: {
  locale: LocaleId;
  ownership: OwnershipState;
  ownershipFrontier: { owned: number; borrowed: number; total: number };
  achievements: AchievementState;
  onOpenSupport: (topic: "hierarchy" | "achievements") => void;
  onPlacePocketModule: (moduleId: string) => void;
  onPlaceCpuFactory: () => void;
}) {
  return (
    <details class="mt-3 border-t border-border/60 px-1 pt-2">
      <summary class="min-h-9 cursor-pointer py-2 text-[12px] font-600 text-muted-foreground">
        {layersModulesSummary(props.locale)}
      </summary>
      <div class="pt-2" data-pocket-compose>
        <div
          class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground"
          data-pocket-title
        >
          {t("status.pocketModulesTitle", props.locale)}
        </div>
        <div
          class="mb-1 text-[12px] leading-snug text-muted-foreground"
          data-pocket-frontier
          data-pocket-owned={props.ownershipFrontier.owned}
          data-pocket-borrowed={props.ownershipFrontier.borrowed}
        >
          {t("status.pocketFrontier", props.locale)
            .replace("{owned}", String(props.ownershipFrontier.owned))
            .replace("{total}", String(props.ownershipFrontier.total))
            .replace("{borrowed}", String(props.ownershipFrontier.borrowed))}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-pocket-support-faq
          onClick={() => props.onOpenSupport("hierarchy")}
        >
          {t("status.pocketSupport", props.locale)}
        </button>
        <div class="flex flex-col gap-1">
          <For each={POCKET_MODULES}>
            {(module) => (
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-lg border border-border/50 px-2 py-1.5 text-left text-[12px] hover:bg-muted/30"
                data-pocket-module={module.id}
                onClick={() => props.onPlacePocketModule(module.id)}
                title={pocketModuleCopy(module.id, props.locale, module).blurb}
              >
                <span class="font-600">
                  {pocketModuleCopy(module.id, props.locale, module).title}
                </span>
                <span class="font-mono text-[12px] text-muted-foreground">
                  {
                    moduleStateCopy(
                      props.ownership.modules[module.id] ?? "borrowed",
                      props.locale,
                      { title: props.ownership.modules[module.id] ?? "borrowed" },
                    ).title
                  }
                </span>
              </button>
            )}
          </For>
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-place-cpu-factory
          onClick={props.onPlaceCpuFactory}
        >
          {t("cta.nestRv32i", props.locale)}
        </button>
        <div class="mt-3 border-t border-border/50 pt-2" data-achievement-gallery>
          <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
            {t("settings.achievements", props.locale)} {props.achievements.unlocked.length}/
            {ACHIEVEMENTS.length}
          </div>
          <p class="mb-1 text-[12px] leading-snug text-muted-foreground" data-achievements-tip>
            {t("settings.achievementsTip", props.locale)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mb-1 w-full"
            data-achievements-support-faq
            onClick={() => props.onOpenSupport("achievements")}
          >
            {t("settings.achievementsSupport", props.locale)}
          </button>
          <ul class="flex max-h-36 flex-col gap-0.5 overflow-auto">
            <For each={ACHIEVEMENTS}>
              {(achievement) => (
                <li
                  class="flex items-center gap-1.5 rounded px-1 py-0.5 text-[12px]"
                  classList={{
                    "text-foreground": props.achievements.unlocked.includes(achievement.id),
                    "text-muted-foreground/50": !props.achievements.unlocked.includes(
                      achievement.id,
                    ),
                  }}
                >
                  <span class="w-4 text-center">{achievement.icon}</span>
                  <span class="min-w-0 flex-1 truncate font-600">
                    {achievementCopy(achievement.id, props.locale, achievement).title}
                  </span>
                  <Show when={props.achievements.unlocked.includes(achievement.id)}>
                    <span class="text-[12px] text-emerald-400/90">✓</span>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
    </details>
  );
}
