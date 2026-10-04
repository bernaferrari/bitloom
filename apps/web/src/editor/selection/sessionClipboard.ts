import type { SelectionClipboard } from "./clipboard";

/** A project clipboard survives sheet editor remounts for this application session. */
export function createSessionClipboardStore() {
  const projects = new Map<string, { circuitId: string; clipboard: SelectionClipboard }>();
  return {
    forEditor(projectId: string, circuitId: string, activeLayerId: () => string) {
      return {
        setSelectionClipboard(clipboard: SelectionClipboard): void {
          projects.set(projectId, { circuitId, clipboard });
        },
        selectionClipboard(): SelectionClipboard | null {
          const copied = projects.get(projectId);
          if (!copied) return null;
          if (copied.circuitId === circuitId) return copied.clipboard;
          const layerId = activeLayerId();
          return {
            ...copied.clipboard,
            comps: copied.clipboard.comps.map((component) => ({ ...component, layerId })),
            wires: copied.clipboard.wires.map((wire) => ({
              ...wire,
              options: { ...wire.options, layerId },
            })),
          };
        },
      };
    },
  };
}

export type SessionClipboardStore = ReturnType<typeof createSessionClipboardStore>;
