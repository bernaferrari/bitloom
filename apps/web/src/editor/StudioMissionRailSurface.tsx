import { MissionPreludeRail } from "./MissionPreludeRail";
import { MissionRailHost } from "./MissionRailHost";
import { buildMissionRailHostProps, buildPreludeRailProps } from "./studioMissionRailPrelude";
import type { StudioMissionRailSurfaceProps } from "./studioMissionRailSurfaceTypes";

export type { StudioMissionRailSurfaceProps };

/**
 * Presentation boundary for the mission rail inside the Studio shell.
 *
 * The editor owns all Solid signals, persistence, and commands. This surface
 * only maps a typed snapshot and action ports into the curriculum rail and
 * mission host, which makes the dense rail independently renderable.
 */
export function StudioMissionRailSurface(props: StudioMissionRailSurfaceProps) {
  return (
    <MissionPreludeRail {...buildPreludeRailProps(props)}>
      <MissionRailHost {...buildMissionRailHostProps(props)} />
    </MissionPreludeRail>
  );
}
