import type { BoardTip } from "./BoardProgressToasts";
import { BoardDecisionPathOverlay } from "./BoardDecisionPathOverlay";
import { BoardDecisionWallOverlay } from "./BoardDecisionWallOverlay";

export interface BoardDecisionOverlaysProps {
  wall: {
    jobTitle: string;
    chips: readonly { label: string }[];
    stampBlurb: string | null;
    stampLabel: string;
    chainLabel: string;
    support: string;
    tipBlurb: string;
    tipSupport: string;
  } | null;
  path: {
    kicker: string;
    title: string;
    description: string;
    goal: string;
    blurb: string;
    tipSupport: string;
    continueLabel: string;
    allPathsLabel: string;
    support: string;
  } | null;
  tip: BoardTip | null;
  onStamp: () => void;
  onChain: () => void;
  onContinuePath: () => void;
  onShowPaths: () => void;
  onOpenSupport: (topic: "factory" | "hierarchy" | "pathChoice") => void;
}

export function BoardDecisionOverlays(props: BoardDecisionOverlaysProps) {
  return (
    <>
      <BoardDecisionWallOverlay {...props} />
      <BoardDecisionPathOverlay {...props} />
    </>
  );
}
