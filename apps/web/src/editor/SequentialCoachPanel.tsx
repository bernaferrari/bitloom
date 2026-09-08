import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { SequentialOutputReadout } from "./SequentialOutputReadout";
import { SequentialCoachActions } from "./SequentialCoachActions";
import { SequentialCoachTiming } from "./SequentialCoachTiming";

export type SequentialCoachPanelProps = {
  locale: LocaleId;
  visible: boolean;
  values?: Record<string, string> | undefined;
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
        class="pointer-events-auto absolute bottom-14 left-3 z-30 w-72 max-w-[calc(100%-1.5rem)] max-h-[60vh] overflow-y-auto rounded-lg border border-border/50 bg-background/95 p-3 text-[13px]"
        data-seq-coach
      >
        <div class="font-semibold mb-2" data-seq-coach-title>
          {t("status.seqCoachTitle", props.locale).replace("{level}", String(props.level))}
        </div>
        <SequentialOutputReadout values={props.values} />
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
