import { t, type LocaleId } from "../lib/i18n";
import { CanvasToolDockMore } from "./CanvasToolDockMore";
import { CanvasToolDockTools } from "./CanvasToolDockTools";

export function CanvasToolDockRail(props: {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  showLabels: boolean | undefined;
  moreOpen: boolean;
  onToolChange: (tool: "select" | "place" | "wire" | "pan") => void;
  onCommentModeChange: (enabled: boolean) => void;
  onRun: () => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
  onMoreOpenChange: (open: boolean) => void;
  onOpenParts: () => void;
  onOpenInspector: () => void;
  onToggleIconParts: () => void;
  onToggleGrid: () => void;
  onFrameSelection: () => void;
}) {
  return (
    <div
      class="cs-dock absolute bottom-5 left-1/2 z-20 -translate-x-1/2 max-[520px]:bottom-4"
      role="toolbar"
      aria-label={t("dock.tools", props.locale)}
      data-canvas-tool-dock
    >
      <CanvasToolDockTools
        locale={props.locale}
        tool={props.tool}
        commentMode={props.commentMode}
        timedSimulation={props.timedSimulation}
        showValues={props.showValues}
        showLabels={props.showLabels}
        onToolChange={props.onToolChange}
        onCommentModeChange={props.onCommentModeChange}
        onRun={props.onRun}
        onTimedSimulationChange={props.onTimedSimulationChange}
        onShowValuesChange={props.onShowValuesChange}
        onOpenDebugger={props.onOpenDebugger}
      />
      <CanvasToolDockMore
        locale={props.locale}
        moreOpen={props.moreOpen}
        onMoreOpenChange={props.onMoreOpenChange}
        onOpenParts={props.onOpenParts}
        onOpenInspector={props.onOpenInspector}
        onToggleIconParts={props.onToggleIconParts}
        onToggleGrid={props.onToggleGrid}
        onFrameSelection={props.onFrameSelection}
      />
    </div>
  );
}
