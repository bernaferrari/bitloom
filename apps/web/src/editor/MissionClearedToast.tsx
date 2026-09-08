import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function completionTakeaway(source: string): string {
  return source
    .split(/\s*·\s*/, 1)[0]!
    .replace(/\s*[—-]\s*(?:watch\s+)?(?:(?:the\s+){1,2}board|a placa)\.?$/i, ".")
    .replace(/\s+(?:on (?:the\s+){1,2}board|na placa)\.?$/i, ".")
    .replace(/\.\.$/, ".")
    .trim();
}

export function completionTruth(source: string): string {
  return source
    .replace(/\s*·\s*(?:the board|a placa)\.?$/i, "")
    .replaceAll("->", "→")
    .trim();
}

export type MissionClearedModel = {
  continueOnBoard?: { label: string; hint: string };
  title: string;
  nextTitle: string | null;
  nextId: string | null;
  nextTrack: string;
  nextLabel: string;
  takeaway: string | null;
  pathChoiceNeeded: boolean;
  offerFold: boolean;
  spineDone: boolean;
  tip: { missionId: string; truth: string; blurb: string } | null;
};

export type MissionClearedToastProps = {
  locale: LocaleId;
  model: MissionClearedModel | null;
  onOpenSupport: (topic: "progress" | "factory") => void;
  onFoldModule: () => void;
  onNextMission: () => void;
  onEnterFreePlay: () => void;
  onKeepReviewing: () => void;
};

export function MissionClearedToast(props: MissionClearedToastProps) {
  return (
    <Show when={props.model}>
      {(model) => (
        <div
          class="cs-completion-wrap pointer-events-none absolute inset-x-0 top-16 z-50 flex justify-center"
          data-mission-cleared-toast
        >
          <div class="cs-completion-card pointer-events-auto" role="status">
            <div class="cs-completion-card__heading">
              <span class="cs-completion-card__check" aria-hidden="true">
                ✓
              </span>
              <div>
                <span class="cs-toast-kicker">
                  {props.locale === "pt-BR" ? "Concluída" : "Complete"}
                </span>
                <span class="cs-toast-title">{model().title}</span>
              </div>
            </div>
            <Show when={model().takeaway}>
              <p class="cs-completion-card__takeaway" data-clear-takeaway>
                {completionTakeaway(model().takeaway!)}
              </p>
            </Show>
            <Show when={model().tip}>
              {(tip) => (
                <div
                  class="cs-completion-card__truth"
                  data-clear-tip
                  data-clear-tip-mission={tip().missionId}
                  data-clear-tip-truth
                >
                  {completionTruth(tip().truth)}
                </div>
              )}
            </Show>
            <Show when={model().continueOnBoard}>
              {(next) => (
                <p class="cs-completion-card__takeaway" data-play-next-hint>
                  {next().hint}
                </p>
              )}
            </Show>
            <div class="cs-completion-card__actions">
              <Show when={model().continueOnBoard}>
                {(next) => (
                  <button
                    type="button"
                    class="cs-btn cs-btn--primary cs-btn--sm"
                    data-play-continue-board
                    onClick={props.onKeepReviewing}
                  >
                    {next().label}
                  </button>
                )}
              </Show>
              <Show when={model().nextId}>
                <button
                  type="button"
                  class="cs-btn cs-btn--primary cs-btn--sm"
                  data-next-mission
                  data-next-mission-track={model().nextTrack}
                  onClick={props.onNextMission}
                >
                  {props.locale === "pt-BR" ? "Próxima:" : "Next:"} {model().nextTitle}
                </button>
              </Show>
              <Show when={!model().nextId && model().spineDone}>
                <button
                  type="button"
                  class="cs-btn cs-btn--primary cs-btn--sm"
                  data-spine-complete
                  onClick={props.onEnterFreePlay}
                >
                  {t("rail.spineFree", props.locale)}
                </button>
              </Show>
              <Show when={model().offerFold}>
                <button
                  type="button"
                  class="cs-btn cs-btn--secondary cs-btn--sm"
                  data-clear-fold-module
                  data-make-chip
                  data-fold-module-clear
                  onClick={props.onFoldModule}
                >
                  {t("clear.foldModule", props.locale)}
                </button>
              </Show>
            </div>
            <div class="cs-completion-card__links">
              <Show when={model().tip}>
                <button
                  type="button"
                  data-clear-tip-support-faq
                  onClick={() => props.onOpenSupport("progress")}
                >
                  {props.locale === "pt-BR" ? "Como funciona" : "How it works"}
                </button>
              </Show>
              <button
                type="button"
                data-keep-reviewing
                data-review-circuit
                onClick={props.onKeepReviewing}
              >
                {props.locale === "pt-BR" ? "Continuar explorando" : "Keep exploring"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Show>
  );
}
