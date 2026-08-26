import type { MissionPredCoachProps } from "./missionPanelTypes";
import { MissionPredFull } from "./MissionPredFull";
import { MissionPredLite } from "./MissionPredLite";
import { MissionPredLocked } from "./MissionPredLocked";

export function MissionPredCoach(props: MissionPredCoachProps) {
  return (
    <>
      <MissionPredLite {...props} />
      <MissionPredFull {...props} />
      <MissionPredLocked {...props} />
    </>
  );
}
