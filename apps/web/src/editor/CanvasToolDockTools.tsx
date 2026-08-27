import {
  LucideBinary,
  LucideBox,
  LucideBug,
  LucideCable,
  LucideHand,
  LucideMessageSquare,
  LucideMousePointer2,
  LucidePlay,
  LucideTimer,
} from "lucide-solid";
import { For } from "solid-js";
import { Dynamic } from "solid-js/web";
import { t, type LocaleId } from "../lib/i18n";
import {
  dockTimedClass,
  dockToolChipLabel,
  dockToolLabel,
  dockToolPressed,
  dockToolTitle,
  type CanvasDockTool,
} from "./canvasToolDockRailModel";

const TOOLS = [
  { id: "select" as const, key: "V", titleKey: "dock.move", icon: LucideMousePointer2 },
  { id: "place" as const, key: "P", titleKey: "dock.place", icon: LucideBox },
  { id: "wire" as const, key: "W", titleKey: "dock.wire", icon: LucideCable },
  { id: "pan" as const, key: "H", titleKey: "dock.hand", icon: LucideHand },
];

export function CanvasToolDockTools(props: {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  showLabels: boolean | undefined;
  onToolChange: (tool: CanvasDockTool) => void;
  onCommentModeChange: (enabled: boolean) => void;
  onRun: () => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
}) {
  return (
    <>
      <For each={TOOLS}>
        {(item) => {
          const label = () => dockToolLabel(props.locale, item.id, item.titleKey);
          return (
            <button
              type="button"
              data-dock-tool={item.id}
              title={dockToolTitle(label(), item.key)}
              aria-label={label()}
              aria-pressed={dockToolPressed(props.tool, item.id, props.commentMode)}
              class="cs-rail-btn cs-dock-tool-btn"
              onClick={() => props.onToolChange(item.id)}
            >
              <Dynamic component={item.icon} size={18} stroke-width={1.8} aria-hidden="true" />
              <span class="cs-dock-tool-chip">{dockToolChipLabel(props.locale, item.id)}</span>
              {props.showLabels ? <span class="cs-dock-tool-label">{label()}</span> : null}
            </button>
          );
        }}
      </For>
      <button
        type="button"
        title={`${t("dock.comment", props.locale)} (C)`}
        aria-label={t("dock.comment", props.locale)}
        aria-pressed={props.commentMode}
        class="cs-rail-btn"
        data-dock-comment
        onClick={() => props.onCommentModeChange(!props.commentMode)}
      >
        <LucideMessageSquare size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
      <div class="cs-dock-sep" aria-hidden="true" />
      <button
        type="button"
        data-dock-run
        title={t("dock.runAria", props.locale)}
        aria-label={t("dock.runAria", props.locale)}
        data-dock-run-label={t("dock.run", props.locale)}
        class="cs-rail-btn text-primary"
        onClick={props.onRun}
      >
        <LucidePlay size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        title={t("chrome.timedPath", props.locale)}
        aria-label={t("chrome.timedPath", props.locale)}
        aria-pressed={props.timedSimulation}
        class="cs-rail-btn"
        classList={dockTimedClass(props.timedSimulation)}
        data-dock-timed
        onClick={() => props.onTimedSimulationChange(!props.timedSimulation)}
      >
        <LucideTimer size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        title={t("chrome.showValues", props.locale)}
        aria-label={t("chrome.showValues", props.locale)}
        aria-pressed={props.showValues}
        class="cs-rail-btn"
        classList={dockTimedClass(props.showValues)}
        data-show-values-toggle
        onClick={() => props.onShowValuesChange(!props.showValues)}
      >
        <LucideBinary size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        title={t("chrome.debugger", props.locale)}
        aria-label={t("chrome.debugger", props.locale)}
        class="cs-rail-btn"
        data-dock-debug
        onClick={props.onOpenDebugger}
      >
        <LucideBug size={18} stroke-width={1.8} aria-hidden="true" />
      </button>
    </>
  );
}
