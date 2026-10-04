import { SCORE_CONTROLS_MISSION_ID } from "../lib/playScoreMachine";

type InputControl = Readonly<{ id: string; value: string }>;
export type SequentialScoreControls = Readonly<{
  enable: InputControl | null;
  reset: InputControl | null;
  toggle: (componentId: string) => void;
}>;

/** Read real labeled scalar inputs; ambiguous labels never toggle an arbitrary part. */
export function sequentialScoreControls(
  missionId: string | null | undefined,
  components: readonly { id: string; typeId: string; label?: string }[],
  drives: Readonly<Record<string, string>>,
  toggle: (componentId: string) => void,
): SequentialScoreControls | null {
  if (missionId !== SCORE_CONTROLS_MISSION_ID) return null;
  const input = (label: string): InputControl | null => {
    const matches = components.filter((component) => component.typeId === "C-INPUT" && component.label === label);
    if (matches.length !== 1) return null;
    const id = matches[0]!.id;
    return { id, value: drives[id] ?? "0" };
  };
  return { enable: input("EN"), reset: input("RESET"), toggle };
}
