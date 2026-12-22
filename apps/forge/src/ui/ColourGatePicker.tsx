import { useEffect, useRef } from "react";
import { pictureText } from "../game/pictureCopy";
import type { Project } from "../model/types";
import { liveSessionWritable } from "../multiplayer/active";
import { editor, engine } from "../state/editor";
import { colourGates, pictureGate, setPictureGate } from "../state/pictureActivity";
import { shareView } from "../state/share";
import { useStore } from "../state/store";
import { PartPreview } from "./PartPreview";

export function ColourGatePicker({ project, size }: { project: Project; size: number }) {
  const locale = useStore(editor, (s) => s.locale);
  const shared = useStore(shareView, (s) => s.view);
  const slow = useStore(editor, (s) => s.slowmo);
  const gate = pictureGate(project);
  const previous = useRef({ project: project.id, gate });

  // Refresh from the simulator on a swap, including undo and redo. Merely opening
  // the inspector should never advance a paused machine.
  useEffect(() => {
    const before = previous.current;
    previous.current = { project: project.id, gate };
    if (
      before.project === project.id &&
      gate &&
      before.gate?.id === gate.id &&
      before.gate.kind !== gate.kind &&
      editor.get().project === project &&
      !shared &&
      !slow &&
      liveSessionWritable()
    ) {
      engine.runEdges(2 * size * size);
    }
  }, [gate, project, size, shared, slow]);

  if (!gate || gate.locked || shared || !liveSessionWritable()) return null;
  const label = pictureText(locale, "gate");
  return (
    <div data-colour-gates="" role="group" aria-label={label}>
      <span>{label}</span>
      {colourGates.map((kind) => (
        <button
          key={kind}
          type="button"
          disabled={slow || engine.busy}
          aria-pressed={gate.kind === kind}
          aria-label={kind.toUpperCase()}
          onClick={() => setPictureGate(kind)}
        >
          <span aria-hidden="true">
            <PartPreview kind={kind} />
          </span>
          {kind.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
