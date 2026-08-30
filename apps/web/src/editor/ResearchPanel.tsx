import { Button } from "@signal-foundry/ui";
import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { researchNodeCopy, researchTrackCopy, unlockCopy } from "../lib/researchCopy";
import { RESEARCH_NODES, isNodeResearched, type ResearchProgress } from "../lib/researchTreeMulti";
import { UNLOCKS, isUnlocked, type UnlockProgress } from "../lib/unlocks";

export type ResearchPanelProps = {
  locale: LocaleId;
  unlocks: UnlockProgress;
  research: ResearchProgress;
  onOpenSupport: () => void;
  onCrystallize: (unlockId: string) => void;
  onResearch: (nodeId: string) => void;
};

export function ResearchPanel(props: ResearchPanelProps) {
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-3" data-research-panel>
      <div class="cs-insp-empty-title mb-1">{t("research.title", props.locale)}</div>
      <p class="mb-3 text-[12px] leading-relaxed text-muted-foreground" data-research-help>
        {t("research.help", props.locale)}
      </p>
      <p class="mb-2 text-[12px] leading-snug text-muted-foreground" data-research-tip>
        {t("research.tip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mb-2 w-full"
        data-research-support-faq
        onClick={props.onOpenSupport}
      >
        {t("research.supportFaq", props.locale)}
      </button>
      <div class="flex flex-col gap-2">
        <div class="cs-fig-section-title">{t("research.crystallized", props.locale)}</div>
        <p class="mb-2 text-[12px] text-muted-foreground">{t("research.foldHint", props.locale)}</p>
        <div class="mb-3 flex flex-col gap-1.5">
          <For each={UNLOCKS}>
            {(unlock) => (
              <div
                class="cs-unlock-row"
                data-unlock={unlock.id}
                data-on={isUnlocked(unlock.id, props.unlocks) ? "1" : "0"}
              >
                <div>
                  <div class="text-[12px] font-semibold">
                    {unlockCopy(unlock.id, props.locale, unlock).title}
                  </div>
                  <div class="text-[12px] text-muted-foreground">
                    {unlockCopy(unlock.id, props.locale, unlock).blurb}
                  </div>
                </div>
                <Show
                  when={!isUnlocked(unlock.id, props.unlocks)}
                  fallback={
                    <span class="text-[12px] font-bold text-emerald-600">
                      {t("research.earned", props.locale)}
                    </span>
                  }
                >
                  <Button
                    size="xs"
                    variant="soft"
                    data-crystallize={unlock.id}
                    onClick={() => props.onCrystallize(unlock.id)}
                  >
                    {t("rail.crystallize", props.locale)}
                  </Button>
                </Show>
              </div>
            )}
          </For>
        </div>
        <div class="cs-fig-section-title">{t("rail.curriculumSpinePlain", props.locale)}</div>
        <For each={RESEARCH_NODES}>
          {(node) => {
            const done = () => isNodeResearched(node, props.research);
            const locked = () =>
              !done() &&
              node.requires.some(
                (id) =>
                  !isNodeResearched(
                    RESEARCH_NODES.find((entry) => entry.id === id) ?? node,
                    props.research,
                  ),
              );
            return (
              <div
                class="cs-research-node"
                data-research-node={node.id}
                data-done={done() ? "1" : "0"}
                data-locked={locked() ? "1" : "0"}
              >
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="text-[12px] font-semibold tracking-normal">
                      {researchNodeCopy(node.id, props.locale, node).title}
                    </div>
                    <div class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                      {researchNodeCopy(node.id, props.locale, node).blurb}
                    </div>
                    <div class="mt-1 text-[12px] uppercase tracking-wide text-muted-foreground">
                      {researchTrackCopy(node.track, props.locale)} · ⭐{node.cost}
                    </div>
                    <Show when={locked() && !done()}>
                      <div
                        class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[12px] leading-snug"
                        data-research-lock-tip
                        data-research-lock-tip-node={node.id}
                      >
                        <div class="font-650 opacity-90" data-research-lock-tip-goal>
                          {t("research.lockTipGoal", props.locale)}
                        </div>
                        <div class="opacity-85" data-research-lock-tip-blurb>
                          {node.requires.length ? node.requires.join(" · ") + " · " : ""}
                          {t("research.lockTipBlurb", props.locale)}
                        </div>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs mt-1 w-full"
                          data-research-lock-support-faq
                          onClick={props.onOpenSupport}
                        >
                          {t("research.lockSupport", props.locale)}
                        </button>
                      </div>
                    </Show>
                  </div>
                  <Show
                    when={!done()}
                    fallback={
                      <span class="text-[12px] font-bold text-emerald-600">
                        {t("research.on", props.locale)}
                      </span>
                    }
                  >
                    <Button
                      size="xs"
                      variant="soft"
                      data-research-do={node.id}
                      disabled={locked()}
                      title={
                        locked()
                          ? t("research.requiresTitle", props.locale).replace(
                              "{list}",
                              node.requires.join(", ") || t("research.earlier", props.locale),
                            )
                          : undefined
                      }
                      onClick={() => props.onResearch(node.id)}
                    >
                      {t("research.do", props.locale)}
                    </Button>
                  </Show>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
