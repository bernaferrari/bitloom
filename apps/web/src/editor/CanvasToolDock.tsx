import type { LocaleId } from "../lib/i18n";
import { CanvasToolDockRail } from "./CanvasToolDockRail";
import { CanvasToolDockZoom } from "./CanvasToolDockZoom";

export type StudioTool = "select" | "place" | "wire" | "pan";

export type CanvasToolDockProps = {
  locale: LocaleId;
  tool: string;
  commentMode: boolean;
  timedSimulation: boolean;
  showValues: boolean;
  debugOpen: boolean;
  partsOpen: boolean;
  moreOpen: boolean;
  zoomLabel: string;
  onToolChange: (tool: StudioTool) => void;
  onCommentModeChange: (enabled: boolean) => void;
  onRun: () => void;
  onTimedSimulationChange: (enabled: boolean) => void;
  onShowValuesChange: (enabled: boolean) => void;
  onOpenDebugger: () => void;
  onMoreOpenChange: (open: boolean) => void;
  onPartsOpenChange: (open: boolean) => void;
  onOpenInspector: () => void;
  onToggleIconParts: () => void;
  onToggleGrid: () => void;
  onFrameSelection: () => void;
  onZoom: (direction: -1 | 1) => void;
  onResetZoom: () => void;
};

export function CanvasToolDock(props: CanvasToolDockProps) {
  return (
    <>
      <CanvasToolDockRail
        locale={props.locale}
        tool={props.tool}
        commentMode={props.commentMode}
        timedSimulation={props.timedSimulation}
        showValues={props.showValues}
        debugOpen={props.debugOpen}
        partsOpen={props.partsOpen}
        moreOpen={props.moreOpen}
        onToolChange={props.onToolChange}
        onCommentModeChange={props.onCommentModeChange}
        onRun={props.onRun}
        onTimedSimulationChange={props.onTimedSimulationChange}
        onShowValuesChange={props.onShowValuesChange}
        onOpenDebugger={props.onOpenDebugger}
        onMoreOpenChange={props.onMoreOpenChange}
        onPartsOpenChange={props.onPartsOpenChange}
        onOpenInspector={props.onOpenInspector}
        onToggleIconParts={props.onToggleIconParts}
        onToggleGrid={props.onToggleGrid}
        onFrameSelection={props.onFrameSelection}
      />
      <CanvasToolDockZoom
        locale={props.locale}
        zoomLabel={props.zoomLabel}
        onZoom={props.onZoom}
        onResetZoom={props.onResetZoom}
        onFrameSelection={props.onFrameSelection}
      />
    </>
  );
}
