import type { BoardDocument, ProjectDocument } from "@signal-foundry/project-model";
import { canonicalizeBoard, sortKeysDeep, validateProject } from "@signal-foundry/project-model";
import { loadProject, saveProject } from "../lib/projectStore";

/** Local board edits merge into the current project and reject stale board revisions. */
export function createPhysicalBoardPersistence(
  project: () => ProjectDocument,
  publish: (project: ProjectDocument) => unknown,
  canMutate: () => boolean,
) {
  const projectId = project().id;
  return (board: BoardDocument | undefined, expected: BoardDocument | undefined): boolean => {
    if (!canMutate() || typeof localStorage === "undefined") return false;
    const id = board?.id ?? expected?.id;
    if (!id || (board && expected && board.id !== expected.id)) return false;
    const live = project();
    if (live.id !== projectId) return false;
    const saved = loadProject(live.id);
    // A missing/corrupt local store must not silently resurrect a deleted project or replace backups.
    if (!saved || saved.id !== projectId) return false;
    if (!validateProject(saved).ok) return false;
    const existing = saved.boards?.find((item) => item.id === id);
    const fingerprint = (item: BoardDocument | undefined) => item
      ? JSON.stringify(sortKeysDeep(canonicalizeBoard(item))) : undefined;
    if (fingerprint(existing) !== fingerprint(expected)) return false;
    const boards = saved.boards ?? [];
    const next: ProjectDocument = {
      ...saved,
      updatedAt: new Date().toISOString(),
      boards: board ? existing ? boards.map((item) => item.id === id ? board : item) : [...boards, board]
        : boards.filter((item) => item.id !== id),
    };
    if (!validateProject(next).ok) return false;
    saveProject(next);
    publish(next);
    return true;
  };
}
