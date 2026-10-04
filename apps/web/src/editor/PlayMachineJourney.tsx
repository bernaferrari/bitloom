import type { ProjectDocument } from "@signal-foundry/project-model";
import { For, onCleanup, onMount, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  SCORE_MACHINE_STAGES,
  scoreMachineProgress,
  scoreMachineResume,
  scoreMachineStage,
  scoreMachineStageWasTested,
} from "../lib/playScoreMachine";

export type PlayMachineJourneyProps = {
  project: ProjectDocument;
  circuitId?: string | undefined;
  locale: LocaleId;
  activeMissionId?: string | undefined;
  activeMissionPassed?: boolean | undefined;
  onSelectCircuit?: ((id: string) => void) | undefined;
  onContinue?: (() => void | Promise<void>) | undefined;
};

export function PlayMachineJourney(props: PlayMachineJourneyProps) {
  let disclosure: HTMLDetailsElement | undefined;
  let trigger: HTMLElement | undefined;
  const progress = () => {
    const active = scoreMachineProgress(props.project.metadata, props.circuitId);
    if (active) return active;
    const resume = scoreMachineResume(props.project);
    return resume ? { ...resume, index: SCORE_MACHINE_STAGES.indexOf(resume.stage) } : null;
  };
  const savedCircuit = (stage: (typeof SCORE_MACHINE_STAGES)[number]) => {
    const id = props.project.metadata[stage.circuitMetadataKey];
    return props.project.circuits.find(
      (circuit) => circuit.id === id && !!props.project.circuitDocuments[circuit.id],
    );
  };
  const isCurrent = (stage: (typeof SCORE_MACHINE_STAGES)[number]) => {
    const circuit = savedCircuit(stage);
    return !!circuit && circuit.id === props.circuitId;
  };
  const isPassing = (stage: (typeof SCORE_MACHINE_STAGES)[number]) =>
    isCurrent(stage) &&
    props.activeMissionId === stage.missionId &&
    props.activeMissionPassed === true;
  const wasTested = (stage: (typeof SCORE_MACHINE_STAGES)[number]) =>
    !!savedCircuit(stage) && scoreMachineStageWasTested(props.project.metadata, stage.missionId);
  const nextStage = () =>
    SCORE_MACHINE_STAGES.find((stage) => !wasTested(stage) && !isPassing(stage));
  const continuation = () => {
    const stage = progress()?.stage;
    return stage && isPassing(stage) && props.onContinue
      ? scoreMachineStage(stage.nextMissionId)
      : undefined;
  };
  const stageState = (
    stage: (typeof SCORE_MACHINE_STAGES)[number],
  ): "passing" | "current" | "tested" | "saved" | "ahead" => {
    if (isPassing(stage)) return "passing";
    if (isCurrent(stage)) return "current";
    if (wasTested(stage)) return "tested";
    return savedCircuit(stage) ? "saved" : "ahead";
  };
  const stateKeys = {
    passing: "play.scoreMachine.passing",
    current: "play.scoreMachine.current",
    tested: "play.scoreMachine.tested",
    saved: "play.scoreMachine.saved",
    ahead: "play.scoreMachine.ahead",
  } as const;
  onMount(() => {
    const dismiss = (event: PointerEvent) => {
      if (disclosure?.open && event.target instanceof Node && !disclosure.contains(event.target)) {
        disclosure.open = false;
      }
    };
    document.addEventListener("pointerdown", dismiss);
    onCleanup(() => document.removeEventListener("pointerdown", dismiss));
  });
  const openCircuit = (id: string) => {
    if (disclosure) disclosure.open = false;
    trigger?.focus();
    props.onSelectCircuit?.(id);
  };
  const continueMachine = () => {
    if (!continuation()) return;
    if (disclosure) disclosure.open = false;
    trigger?.focus();
    void props.onContinue?.();
  };
  return (
    <Show when={progress()}>
      {(current) => (
        <details
          ref={(element) => {
            disclosure = element;
          }}
          class="cs-machine-journey"
          data-play-machine-journey="score"
          data-escape-dismiss
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            trigger?.focus();
          }}
        >
          <summary
            ref={(element) => {
              trigger = element;
            }}
            class="cs-machine-journey__trigger"
            data-play-machine-progress
          >
            <span>{t("play.scoreMachine.title", props.locale)}</span>
            <strong>
              {t("play.scoreMachine.summary", props.locale)
                .replace("{stage}", String(current().index + 1))
                .replace("{total}", String(current().total))
                .replace("{goal}", current().stage.title[props.locale])}
            </strong>
            <span class="cs-machine-journey__chevron" aria-hidden="true">
              ⌄
            </span>
          </summary>
          <div class="cs-machine-journey__panel">
            <p class="cs-machine-journey__purpose">
              {t("play.scoreMachine.purpose", props.locale)}
            </p>
            <ol class="cs-machine-journey__stages">
              <For each={SCORE_MACHINE_STAGES}>
                {(stage, index) => (
                  <li
                    class="cs-machine-journey__stage"
                    data-play-machine-stage={stage.missionId}
                    data-stage-state={stageState(stage)}
                    aria-current={isCurrent(stage) ? "step" : undefined}
                  >
                    <div class="cs-machine-journey__stage-heading">
                      <span class="cs-machine-journey__number" aria-hidden="true">
                        {index() + 1}
                      </span>
                      <strong>{stage.title[props.locale]}</strong>
                      <span class="cs-machine-journey__state">
                        {t(stateKeys[stageState(stage)], props.locale)}
                      </span>
                    </div>
                    <p>{stage.goal[props.locale]}</p>
                    <Show when={savedCircuit(stage)}>
                      {(circuit) => (
                        <div class="cs-machine-journey__saved">
                          <span>
                            {t("play.scoreMachine.savedAs", props.locale).replace(
                              "{name}",
                              circuit().name,
                            )}
                          </span>
                          <Show when={!isCurrent(stage) && props.onSelectCircuit}>
                            <button
                              type="button"
                              class="cs-machine-journey__open"
                              data-play-machine-open={stage.missionId}
                              aria-label={t("play.scoreMachine.revisitLabel", props.locale)
                                .replace("{stage}", stage.title[props.locale])
                                .replace("{name}", circuit().name)}
                              onClick={() => openCircuit(circuit().id)}
                            >
                              {t(
                                wasTested(stage)
                                  ? "play.scoreMachine.revisit"
                                  : "play.scoreMachine.open",
                                props.locale,
                              )}
                            </button>
                          </Show>
                        </div>
                      )}
                    </Show>
                    <Show when={isCurrent(stage) && wasTested(stage) && !isPassing(stage)}>
                      <p class="cs-machine-journey__recheck">
                        {t("play.scoreMachine.checkAgain", props.locale)}
                      </p>
                    </Show>
                  </li>
                )}
              </For>
            </ol>
            <p class="cs-machine-journey__next" data-play-machine-next>
              {nextStage()
                ? t("play.scoreMachine.next", props.locale).replace(
                    "{goal}",
                    nextStage()!.goal[props.locale],
                  )
                : t("play.scoreMachine.complete", props.locale)}
            </p>
            <Show when={continuation()}>
              {(next) => (
                <button
                  type="button"
                  class="cs-machine-journey__open"
                  data-play-machine-continue={next().missionId}
                  onClick={continueMachine}
                >
                  {t("play.scoreMachine.continue", props.locale).replace(
                    "{title}",
                    next().title[props.locale],
                  )}
                </button>
              )}
            </Show>
          </div>
        </details>
      )}
    </Show>
  );
}
