import type { MissionPanelBodyProps } from "./missionPanelTypes";
import { MissionPanelSections } from "./MissionPanelSections";

export function MissionPanelBody(props: MissionPanelBodyProps) {
  return <MissionPanelSections {...props} />;
}
