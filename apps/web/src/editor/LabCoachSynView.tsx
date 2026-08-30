import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildPathSynthSnap, nextPathSynth } from "../lib/pathSynthCoach";
import { synRevealLabel, synRevealStatus } from "./labCoachPathRunModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachSynView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.synSnap()!;
  return (
    <div class="text-[12px]" data-pathsynth-coach data-syn-id={snap().id}>
      <div class="mb-0.5 font-650">
        {t("coach.sec.pathSynth", localeId())} · {p.faceLiving(snap().title)}
      </div>
      <p class="mb-1 font-650 text-sky-50/95" data-syn-prompt>
        {p.faceLiving(snap().prompt)}
      </p>
      <p class="mb-1 opacity-80" data-syn-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <Show when={p.synReveal()}>
        <div class="mb-1 rounded border border-border/40 bg-black/25 p-1" data-syn-model>
          <div class="mb-0.5 text-[12px] font-650 opacity-70">
            {t("coach.modelAnswer", localeId())}
          </div>
          <p class="mb-1" data-syn-model-text>
            {p.faceLiving(snap().model)}
          </p>
          <ul class="list-inside list-disc text-[12px]" data-syn-check>
            <For each={snap().checklist}>
              {(c) => <li data-syn-check-item>{p.faceLiving(c)}</li>}
            </For>
          </ul>
        </div>
      </Show>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-syn-reveal
        onClick={() => {
          p.setSynReveal((v) => {
            const n = !v;
            p.status(synRevealStatus(n, localeId()));
            return n;
          });
        }}
      >
        {synRevealLabel(p.synReveal(), localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-syn-next
        onClick={() => {
          const n = nextPathSynth(p.synId());
          p.setSynId(n);
          p.setSynReveal(false);
          p.status(buildPathSynthSnap(n).title);
        }}
      >
        {t("coach.nextPrompt", localeId())}
      </button>
    </div>
  );
}
