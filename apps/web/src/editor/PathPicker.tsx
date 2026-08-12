import { createSignal, For, Show } from "solid-js"
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { pathCopy, difficultyCopy, pathTopicCopy } from "../lib/pathCopy";
import {
  ARCHITECTURE_PATHS,
  PATH_DIFFICULTIES,
  chooseArchitecturePath,
  loadCampaign,
  pathChallengeScore,
  readyForArchitecturePath,
  markGate1StaticReady,
  type ArchitecturePathId,
  type PathDifficulty,
} from "../lib/campaignPaths";
import { loadIsaFamily, saveIsaFamily } from "../lib/isaLab";

export function PathPicker(props: {
  onChosen?: (pathId: ArchitecturePathId, difficulty: PathDifficulty) => void;
}) {
  const localeId = () => configuredLocale() as LocaleId;
  const initial = (() => {
    try {
      return loadCampaign();
    } catch {
      return null;
    }
  })();
  const [pathId, setPathId] = createSignal<ArchitecturePathId>(
    (initial?.pathId as ArchitecturePathId | undefined) || "riscv",
  );
  const [diff, setDiff] = createSignal<PathDifficulty>(
    (initial?.difficulty as PathDifficulty | undefined) || "standard",
  );

  function commit() {
    const p = pathId();
    const d = diff();
    chooseArchitecturePath(p, d);
    const path = ARCHITECTURE_PATHS.find((x) => x.id === p);
    if (path?.isaId) {
      try {
        saveIsaFamily(path.isaId);
      } catch {
        /* ignore */
      }
    }
    props.onChosen?.(p, d);
  }

  return (
    <div class="flex h-full min-h-0 flex-col px-3 py-4" data-path-picker="1">
      <div class="mb-1 text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-400/90">
        {t("path.certComplete", configuredLocale())}
      </div>
      <Show when={!readyForArchitecturePath(loadCampaign())}>
        <p class="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[12px] text-amber-50/90" data-path-static-tip>
{t("path.staticTip", localeId())}
        </p>
      </Show>
      <div class="text-[15px] font-650 tracking-normal">{t("path.choose", configuredLocale())}</div>
      <p class="mt-2 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1.5 text-[12px] leading-snug" data-path-picker-tip>
        {t("path.pickerTip", localeId())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-path-picker-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: "pathChoice" } }),
          );
        }}
      >
        {t("path.pickerSupport", localeId())}
      </button>
      <p class="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
{t("path.shapez", localeId())}
      </p>

      <div class="mt-4 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("path.difficulty", configuredLocale())}
      </div>
      <div class="mt-1.5 flex flex-col gap-1.5">
        <For each={PATH_DIFFICULTIES}>
          {(d) => (
            <button
              type="button"
              class="rounded-xl border px-2.5 py-2 text-left transition-colors"
              classList={{
                "border-primary/50 bg-primary/10": diff() === d.id,
                "border-border/70 bg-background/40 hover:bg-muted/30": diff() !== d.id,
              }}
              data-path-diff={d.id}
              onClick={() => setDiff(d.id)}
            >
              <div class="text-[12px] font-600">{difficultyCopy(d.id, localeId(), d).title}</div>
              <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">{difficultyCopy(d.id, localeId(), d).blurb}</div>
            </button>
          )}
        </For>
      </div>

      <div class="mt-4 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("path.section", localeId())}
      </div>
      <div class="mt-1.5 min-h-0 flex-1 space-y-1.5 overflow-auto pr-0.5">
        <For each={ARCHITECTURE_PATHS}>
          {(p) => {
            const score = () => pathChallengeScore(p.id, diff());
            return (
              <button
                type="button"
                class="w-full rounded-xl border px-2.5 py-2 text-left transition-colors"
                classList={{
                  "border-primary/50 bg-primary/10": pathId() === p.id,
                  "border-border/70 bg-background/40 hover:bg-muted/30": pathId() !== p.id,
                }}
                data-path-option={p.id}
                onClick={() => setPathId(p.id)}
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[12px] font-600">{pathCopy(p.id, localeId(), p).title}</span>
                  <span class="font-mono text-[12px] text-muted-foreground">
                    ★ {score().toFixed(1)}
                  </span>
                </div>
                <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">{pathCopy(p.id, localeId(), p).blurb}</div>
                <Show when={p.topics.length}>
                  <div class="mt-1 flex flex-wrap gap-1">
                    <For each={p.topics.slice(0, 3)}>
                      {(topic) => (
                        <span class="rounded-md bg-muted/50 px-1.5 py-0.5 text-[12px] text-muted-foreground">
                          {pathTopicCopy(topic, localeId())}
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

      <button type="button" class="cs-btn mt-3 w-full" data-path-enter onClick={commit}>
        {t("path.enterPath", localeId()).replace(
          "{name}",
          (() => {
            const p = ARCHITECTURE_PATHS.find((x) => x.id === pathId());
            return pathCopy(pathId(), localeId(), p ?? { title: "lab", blurb: "" }).short || p?.short || "lab";
          })(),
        )}
      </button>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-path-isa-skin>
        {t("path.isaSkinLine", localeId()).replace("{isa}", String(loadIsaFamily()))}
      </p>
    </div>
  );
}
