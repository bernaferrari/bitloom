import { BoardRecoveryOverlays } from "./BoardRecoveryOverlays";
import { StudioRecoveryPostBoss } from "./StudioRecoveryPostBoss";
import { buildRecoveryOverlays } from "./studioRecoveryOverlays";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";

export type { StudioRecoverySurfaceProps };

/** Composes recovery and coaching chrome while leaving all state in Studio. */
export function StudioRecoverySurface(props: StudioRecoverySurfaceProps) {
  return (
    <>
      <StudioRecoveryPostBoss {...props} />
      <BoardRecoveryOverlays {...buildRecoveryOverlays(props)} />
    </>
  );
}
