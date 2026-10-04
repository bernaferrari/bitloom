import { onCleanup, onMount, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { SequentialOutputReadout } from "./SequentialOutputReadout";
import { SequentialCoachActions, SequentialCoachSetup } from "./SequentialCoachActions";
import { SequentialCoachTiming } from "./SequentialCoachTiming";
import { SequentialScoreControls } from "./SequentialScoreControls";
import type { SequentialScoreControls as ScoreControls } from "./sequentialScoreControlsModel";

export type SequentialCoachPanelProps = {
  locale: LocaleId;
  missionId?: string | null | undefined;
  visible: boolean;
  values?: Record<string, string> | undefined;
  scoreControls?: ScoreControls | null | undefined;
  clockStepPending?: boolean | undefined;
  level: string | number;
  labelsRequired: boolean;
  edges: readonly string[];
  timing: { blurb: string; chips: Array<{ id: string; label: string; ok: boolean }> } | null;
  onOpenSupport: (topic: "softlock" | "testStructure") => void;
  onAddClock: () => void;
  onDistributeClock: () => void;
  onStepEdge: () => void;
  onTick: () => void;
};

export function SequentialCoachPanel(props: SequentialCoachPanelProps) {
  let help: HTMLDetailsElement | undefined;
  const dismissHelp = () => {
    if (!help?.open) return;
    const restoreFocus = help.contains(document.activeElement);
    help.open = false;
    if (restoreFocus) help.querySelector("summary")?.focus();
  };
  onMount(() => {
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !help?.contains(event.target)) dismissHelp();
    };
    document.addEventListener("pointerdown", dismissOutside);
    onCleanup(() => document.removeEventListener("pointerdown", dismissOutside));
  });
  return (
    <Show when={props.visible}>
      <section
        class="cs-simulation-dock"
        data-seq-coach
        aria-label={t("status.seqCoachTitle", props.locale)}
        aria-busy={!!props.clockStepPending}
      >
        <header class="cs-simulation-dock__header">
          <span data-seq-coach-title>
            {t("status.seqCoachTitle", props.locale).replace("{level}", String(props.level))}
          </span>
          <Show when={props.edges.length}>
            <span class="cs-simulation-dock__edge" aria-hidden="true">
              {props.edges.slice(-6).join(" ")}
            </span>
          </Show>
        </header>
        <SequentialOutputReadout locale={props.locale} values={props.values} />
        <Show when={props.scoreControls}>
          {(controls) => (
            <SequentialScoreControls
              locale={props.locale}
              controls={controls()}
              busy={props.clockStepPending}
            />
          )}
        </Show>
        <SequentialCoachActions
          locale={props.locale}
          labelsRequired={props.labelsRequired}
          busy={props.clockStepPending}
          onStepEdge={props.onStepEdge}
        />
        <details
          ref={help}
          class="cs-simulation-dock__help"
          data-seq-setup
          data-escape-dismiss
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            event.stopPropagation();
            dismissHelp();
          }}
        >
          <summary>{t("status.clockSetup", props.locale)}</summary>
          <div class="cs-simulation-dock__help-body">
            <SequentialCoachTiming
              locale={props.locale}
              missionId={props.missionId}
              edges={props.edges}
              timing={props.timing}
              busy={props.clockStepPending}
              onTick={props.onTick}
            />
            <SequentialCoachSetup
              locale={props.locale}
              labelsRequired={props.labelsRequired}
              onOpenSupport={props.onOpenSupport}
              onAddClock={props.onAddClock}
              onDistributeClock={props.onDistributeClock}
            />
          </div>
        </details>
      </section>
    </Show>
  );
}
