import { celebrationFlashClass } from "./boardProgressToastModel";
import type { BoardCelebration } from "./boardProgressToastModel";

export function BoardCelebrationFlash(props: { fanfare: BoardCelebration["fanfare"] }) {
  // The explicit fill-mode class beats the `.cs-stress-flash--*` shorthand,
  // which omits `both`; without it the veil snaps back to natural opacity 1.
  return (
    <div
      class={`${celebrationFlashClass(props.fanfare)} cs-celebration-flash`}
      data-fanfare={props.fanfare}
      aria-hidden="true"
    />
  );
}
