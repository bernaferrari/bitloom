import { lazy, Show, Suspense } from "solid-js";
import { BoardRecoveryOverlays } from "./BoardRecoveryOverlays";
import { buildRecoveryOverlays } from "./studioRecoveryOverlays";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";
import { shouldShowPostBossCoach } from "./postBossCoachModel";

const DeferredStudioRecoveryPostBoss = lazy(() =>
  import("./StudioRecoveryPostBoss").then((module) => ({
    default: module.StudioRecoveryPostBoss,
  })),
);

export type { StudioRecoverySurfaceProps };

/** Composes recovery and coaching chrome while leaving all state in Studio. */
export function StudioRecoverySurface(props: StudioRecoverySurfaceProps) {
  const missionId = () => props.mission()?.id ?? null;
  const completed = () =>
    new Set([...props.storedCompletedMissions(), ...props.completedMissions()]);
  const showPostBossCoach = () =>
    shouldShowPostBossCoach(
      missionId(),
      completed(),
      props.stuckOpen() || !!props.clearedToast(),
      props.coreLabPassed(),
    );

  return (
    <>
      <Show when={showPostBossCoach()}>
        <Suspense
          fallback={
            <div
              class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex min-h-28 justify-center"
              data-postboss-coach-loading
              aria-hidden="true"
            >
              <div class="cs-toast min-h-28 w-[min(400px,92vw)] motion-reduce:animate-none" />
            </div>
          }
        >
          <DeferredStudioRecoveryPostBoss {...props} />
        </Suspense>
      </Show>
      <BoardRecoveryOverlays {...buildRecoveryOverlays(props)} />
    </>
  );
}
