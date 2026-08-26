import type { MissionPanelProgressProps } from "./missionPanelTypes";
import { MissionPanelCapsuleList } from "./MissionPanelCapsuleList";
import { MissionPanelMasteryBlock } from "./MissionPanelMasteryBlock";
import { MissionPanelOwnershipBlock } from "./MissionPanelOwnershipBlock";
import { MissionPanelReadinessBlock } from "./MissionPanelReadinessBlock";
import { MissionPanelTruthBlock } from "./MissionPanelTruthBlock";

export function MissionPanelProgress(props: MissionPanelProgressProps) {
  return (
    <>
      <MissionPanelTruthBlock {...props} />
      <MissionPanelReadinessBlock {...props} />
      <MissionPanelMasteryBlock {...props} />
      <MissionPanelOwnershipBlock {...props} />
      <MissionPanelCapsuleList {...props} />
    </>
  );
}
