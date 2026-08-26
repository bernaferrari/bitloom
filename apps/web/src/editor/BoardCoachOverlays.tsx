import type { BoardTip } from "./BoardProgressToasts";
import { BoardCoachHierarchyOverlay } from "./BoardCoachHierarchyOverlay";
import { BoardCoachInventoryOverlay } from "./BoardCoachInventoryOverlay";
import { BoardCoachModeOverlay } from "./BoardCoachModeOverlay";

export interface BoardCoachOverlaysProps {
  primary: { verb: string; label: string; detail: string } | null;
  tip: BoardTip | null;
  hierarchy: {
    label: string;
    message: string;
    hint: string;
    fold: string;
    support: string;
    tipBlurb: string;
    tipSupport: string;
  } | null;
  mode: { kind: "stamp" | "wire" | "place"; goal: string; blurb: string; support: string } | null;
  inventory: {
    title: string;
    hint: string;
    support: string;
    modules: readonly { id: string; ref: string; name: string; armed: boolean; title: string }[];
  } | null;
  onPrimary: () => void;
  onFold: () => void;
  onArmModule: (id: string) => void;
  onOpenSupport: (
    topic: "progress" | "testStructure" | "hierarchy" | "factory" | "softlock",
  ) => void;
}

export function BoardCoachOverlays(props: BoardCoachOverlaysProps) {
  return (
    <>
      <BoardCoachHierarchyOverlay {...props} />
      <BoardCoachModeOverlay {...props} />
      <BoardCoachInventoryOverlay {...props} />
    </>
  );
}
