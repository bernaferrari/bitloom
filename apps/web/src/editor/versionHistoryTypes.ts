export type StudioDiffPart = { id: string; typeId: string; label: string; x?: number; y?: number };
export type StudioDiffMoved = {
  id: string;
  typeId: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
};

export type StudioCircuitDiff = {
  added: StudioDiffPart[];
  removed: StudioDiffPart[];
  moved: StudioDiffMoved[];
  changed: string[];
  wireAdded: string[];
  wireRemoved: string[];
  summary: string;
};
