import type { MissionPanelViewProps } from "./missionPanelTypes";
import { MissionPanelChrome } from "./MissionPanelChrome";

export function MissionPanelView(props: MissionPanelViewProps) {
  return <MissionPanelChrome {...props} />;
}
