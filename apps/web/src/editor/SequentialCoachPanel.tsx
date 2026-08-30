import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { SequentialCoachActions } from "./SequentialCoachActions";
import { SequentialCoachTiming } from "./SequentialCoachTiming";

export type SequentialCoachPanelProps = {
  locale: LocaleId;
  visible: boolean;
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
  return (
    <Show when={props.visible}>
      <div
        class="pointer-events-auto absolute bottom-14 left-3 z-30 rounded border border-border/50 bg-background/90 p-1.5 text-[12px]"
        data-seq-coach
      >
        <div class="font-650 mb-0.5" data-seq-coach-title>
          {t("status.seqCoachTitle", props.locale).replace("{level}", String(props.level))}
        </div>
        <SequentialCoachActions
          locale={props.locale}
          labelsRequired={props.labelsRequired}
          onOpenSupport={props.onOpenSupport}
          onAddClock={props.onAddClock}
          onDistributeClock={props.onDistributeClock}
          onStepEdge={props.onStepEdge}
        />
        <SequentialCoachTiming
          locale={props.locale}
          edges={props.edges}
          timing={props.timing}
          onTick={props.onTick}
        />
      </div>
    </Show>
  );
}
