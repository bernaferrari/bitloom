import type { CircuitLayer } from "@signal-foundry/collab";
import type { LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import type { VizLens } from "../lib/productLenses";
import { CanvasFloorChip } from "./CanvasFloorChip";
import { CanvasLensBar } from "./CanvasLensBar";
import { CanvasMissionPin } from "./CanvasMissionPin";

export type CanvasMissionOverlayProps = {
  locale: LocaleId;
  mission: Mission | null;
  completed: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  vizLens: VizLens;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
  onOpenMission: () => void;
  onNextMission: () => void;
  onTestStructure: () => void;
  onVizLensChange: (lens: VizLens) => void;
  onAskWhy: () => void;
};

export function CanvasMissionOverlay(props: CanvasMissionOverlayProps) {
  return (
    <>
      <CanvasMissionPin
        locale={props.locale}
        mission={props.mission}
        completed={props.completed}
        predictionLocked={props.predictionLocked}
        checkPassed={props.checkPassed}
        onOpenMission={props.onOpenMission}
        onNextMission={props.onNextMission}
        onTestStructure={props.onTestStructure}
      />
      <CanvasLensBar
        locale={props.locale}
        vizLens={props.vizLens}
        onVizLensChange={props.onVizLensChange}
        onAskWhy={props.onAskWhy}
      />
      <CanvasFloorChip
        locale={props.locale}
        activeLayerId={props.activeLayerId}
        layers={props.layers}
      />
    </>
  );
}
