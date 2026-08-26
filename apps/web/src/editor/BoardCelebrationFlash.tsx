import { celebrationFlashClass } from "./boardProgressToastModel";
import type { BoardCelebration } from "./boardProgressToastModel";

export function BoardCelebrationFlash(props: { fanfare: BoardCelebration["fanfare"] }) {
  // Inline longhand beats the `.cs-stress-flash--*` shorthand (which omits
  // fill-mode): without `both` the veil snaps back to natural opacity 1 after
  // the animation ends and stays over the canvas for the whole celebration.
  return (
    <div
      class={celebrationFlashClass(props.fanfare)}
      style="animation-fill-mode: both;"
      data-fanfare={props.fanfare}
      aria-hidden="true"
    />
  );
}
