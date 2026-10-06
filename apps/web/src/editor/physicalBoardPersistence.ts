import type { BoardDocument, ProjectDocument } from "@signal-foundry/project-model";
import { loadProject, saveProject } from "../lib/projectStore";

/** Local board edits merge into the current project and reject stale board revisions. */
export function createPhysicalBoardPersistence(
  project: () => ProjectDocument,
  publish: (project: ProjectDocument) => unknown,
  canMutate: () => boolean,
) {
  return (board: BoardDocument | undefined, expected: BoardDocument | undefined): boolean => {
    if (!canMutate()) return false;
    const id = board?.id ?? expected?.id;
    if (!id || (board && expected && board.id !== expected.id)) return false;
    const live = project();
    const saved = loadProject(live.id) ?? live;
    const existing = saved.boards?.find((item) => item.id === id);
    if (JSON.stringify(existing) !== JSON.stringify(expected)) return false;
    const next: ProjectDocument = {
      ...saved,
      updatedAt: new Date().toISOString(),
      boards: [...(saved.boards ?? []).filter((item) => item.id !== id), ...(board ? [board] : [])],
    };
    saveProject(next);
    publish(next);
    return true;
  };
}
