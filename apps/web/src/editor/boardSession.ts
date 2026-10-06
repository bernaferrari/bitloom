import { createSignal } from "solid-js";
import { validateBoard, type BoardDocument } from "@signal-foundry/project-model";

/** Persist first, then publish history. A failed/stale save cannot become a successful edit. */
export function createBoardSession(initial: BoardDocument | undefined,
  save: (next: BoardDocument | undefined, expected: BoardDocument | undefined) => boolean,
  canMutate: () => boolean,
) {
  const [board, setBoard] = createSignal(initial);
  const [past, setPast] = createSignal<readonly (BoardDocument | undefined)[]>([]);
  const [future, setFuture] = createSignal<readonly (BoardDocument | undefined)[]>([]);
  const [error, setError] = createSignal(false);
  const persist = (next: BoardDocument | undefined) => {
    if (!canMutate() || (next && !validateBoard(next).ok)) return false;
    try {
      if (!save(next, board())) { setError(true); return false; }
      setBoard(next); setError(false); return true;
    } catch { setError(true); return false; }
  };
  return { board, error, canUndo: () => !!past().length, canRedo: () => !!future().length,
    commit: (next: BoardDocument) => {
      const previous = board();
      if (JSON.stringify(next) === JSON.stringify(previous) || !persist(next)) return false;
      setPast((items) => [...items, previous].slice(-100)); setFuture([]); return true;
    },
    undo: () => {
      const previous = past().at(-1), current = board();
      if (!past().length || !persist(previous)) return false;
      setPast((items) => items.slice(0, -1)); setFuture((items) => [...items, current]); return true;
    },
    redo: () => {
      const next = future().at(-1), previous = board();
      if (!future().length || !persist(next)) return false;
      setFuture((items) => items.slice(0, -1)); setPast((items) => [...items, previous]); return true;
    },
  };
}
