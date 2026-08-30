import { For, Show } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { pathCopy, difficultyCopy, pathTopicCopy } from "../lib/pathCopy";
import {
  ARCHITECTURE_PATHS,
  PATH_DIFFICULTIES,
  pathChallengeScore,
  type ArchitecturePathId,
  type PathDifficulty,
} from "../lib/campaignPaths";
import { pathOptionSelectedClass, pathTopicPreview } from "./pathPickerModel";

export function PathPickerChoices(props: {
  locale: LocaleId;
  pathId: ArchitecturePathId;
  difficulty: PathDifficulty;
  onPath: (id: ArchitecturePathId) => void;
  onDifficulty: (id: PathDifficulty) => void;
}) {
  return (
    <>
      <div class="mt-4 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("path.difficulty", configuredLocale())}
      </div>
      <div class="mt-1.5 flex flex-col gap-1.5">
        <For each={PATH_DIFFICULTIES}>
          {(d) => (
            <button
              type="button"
              class="rounded-xl border px-2.5 py-2 text-left transition-colors"
              classList={pathOptionSelectedClass(props.difficulty === d.id)}
              data-path-diff={d.id}
              onClick={() => props.onDifficulty(d.id)}
            >
              <div class="text-[12px] font-600">{difficultyCopy(d.id, props.locale, d).title}</div>
              <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                {difficultyCopy(d.id, props.locale, d).blurb}
              </div>
            </button>
          )}
        </For>
      </div>
      <div class="mt-4 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("path.section", props.locale)}
      </div>
      <div class="mt-1.5 min-h-0 flex-1 space-y-1.5 overflow-auto pr-0.5">
        <For each={ARCHITECTURE_PATHS}>
          {(p) => {
            const score = () => pathChallengeScore(p.id, props.difficulty);
            return (
              <button
                type="button"
                class="w-full rounded-xl border px-2.5 py-2 text-left transition-colors"
                classList={pathOptionSelectedClass(props.pathId === p.id)}
                data-path-option={p.id}
                onClick={() => props.onPath(p.id)}
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[12px] font-600">{pathCopy(p.id, props.locale, p).title}</span>
                  <span class="font-mono text-[12px] text-muted-foreground">
                    ★ {score().toFixed(1)}
                  </span>
                </div>
                <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                  {pathCopy(p.id, props.locale, p).blurb}
                </div>
                <Show when={p.topics.length}>
                  <div class="mt-1 flex flex-wrap gap-1">
                    <For each={pathTopicPreview(p.topics)}>
                      {(topic) => (
                        <span class="rounded-md bg-muted/50 px-1.5 py-0.5 text-[12px] text-muted-foreground">
                          {pathTopicCopy(topic, props.locale)}
                        </span>
                      )}
                    </For>
                  </div>
                </Show>
              </button>
            );
          }}
        </For>
      </div>
    </>
  );
}
