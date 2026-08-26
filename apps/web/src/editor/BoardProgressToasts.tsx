import { Show } from "solid-js";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import { ghostToastVisible, type BoardProgressToastsProps } from "./boardProgressToastModel";
import {
  BoardAchievementToast,
  BoardCelebrationFlash,
  BoardCelebrationToast,
  BoardGhostToast,
  BoardSeedRescueToast,
  BoardUnlockToast,
} from "./BoardProgressToastItems";

export type {
  BoardCelebration,
  BoardProgressToastsProps,
  BoardTip,
} from "./boardProgressToastModel";

export function BoardProgressToasts(props: BoardProgressToastsProps) {
  return (
    <>
      <BoardOverlayRegion slot="progress">
        <div class="cs-board-overlay-stack cs-board-overlay-stack--progress" role="status">
          <Show when={props.achievement} keyed>
            {(achievement) => (
              <BoardAchievementToast
                achievement={achievement}
                kicker={props.achievementKicker}
                saved={props.achievementSaved}
                support={props.achievementSupport}
                onOpenSupport={props.onOpenSupport}
              />
            )}
          </Show>
          <Show when={ghostToastVisible(props.ghost, props.celebration)} keyed>
            {(ghost) => (
              <BoardGhostToast ghost={ghost} tip={props.tip} onOpenSupport={props.onOpenSupport} />
            )}
          </Show>
          <Show when={props.celebration} keyed>
            {(celebration) => (
              <BoardCelebrationToast
                celebration={celebration}
                truthGreen={props.celebrationTruthGreen}
                support={props.celebrationSupport}
                tip={props.tip}
                onOpenNextLab={props.onOpenNextLab}
                onOpenSupport={props.onOpenSupport}
              />
            )}
          </Show>
          <Show when={props.nextUnlock} keyed>
            {(unlock) => (
              <BoardUnlockToast
                unlock={unlock}
                tip={props.tip}
                onOpenSupport={props.onOpenSupport}
              />
            )}
          </Show>
          <Show when={props.seedRescue} keyed>
            {(rescue) => (
              <BoardSeedRescueToast
                rescue={rescue}
                tip={props.tip}
                onSeedMission={props.onSeedMission}
                onOpenSupport={props.onOpenSupport}
              />
            )}
          </Show>
        </div>
      </BoardOverlayRegion>
      <Show when={props.celebration} keyed>
        {(celebration) => <BoardCelebrationFlash fanfare={celebration.fanfare} />}
      </Show>
    </>
  );
}
