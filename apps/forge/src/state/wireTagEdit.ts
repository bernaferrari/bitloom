import { createStore } from "./store";

/** The wire whose name is being typed on the board (L, Enter / F2 on a wire, or "Name wire" in its menu). */
export const wireTagEdit = createStore<{ id: string | null }>({ id: null });

export function startWireTagEdit(id: string) {
  wireTagEdit.set({ id });
}

export function stopWireTagEdit() {
  if (wireTagEdit.get().id) wireTagEdit.set({ id: null });
}
