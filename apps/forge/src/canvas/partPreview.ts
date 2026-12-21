import { useEffect } from "react";
import type { Part } from "../model/types";
import { createStore } from "../state/store";

// The row owns the preview. Opening a chip, closing the panel or switching
// projects must never leave an outline on another instance with the same ID.
export const partPreview = createStore<{ part: Part | null }>({ part: null });

export function usePartPreview() {
  useEffect(() => () => partPreview.set({ part: null }), []);
  return (part: Part) => {
    const show = () => partPreview.set({ part });
    const clear = () => {
      if (partPreview.get().part === part) partPreview.set({ part: null });
    };
    return { onMouseEnter: show, onFocus: show, onMouseLeave: clear, onBlur: clear };
  };
}
