import type { MissionPanelHeaderProps } from "./missionPanelTypes";
import { MissionPanelHeaderChrome } from "./MissionPanelHeaderChrome";

export function MissionPanelHeader(props: MissionPanelHeaderProps) {
  return <MissionPanelHeaderChrome {...props} />;
}
