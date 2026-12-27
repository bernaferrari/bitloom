import { useEffect, useId } from "react";
import type { Circuit } from "../model/types";
import { liveSessionWritable } from "../multiplayer/active";
import { activeCircuit, editor } from "../state/editor";
import { shareView } from "../state/share";
import { createStore, useStore } from "../state/store";
import { shortcutText } from "./shortcutsCopy";
import { useModalDialog } from "./useModalDialog";
import { WireConnections } from "./WireConnections";

const dialog = createStore<{ origin: Circuit | null }>({ origin: null });
const close = () => dialog.set({ origin: null });

export function openWireDialog() {
  const state = editor.get();
  if (!liveSessionWritable() || shareView.get().view?.project.id === state.project.id) return;
  dialog.set({ origin: activeCircuit(state) });
}

export function WireDialog() {
  const origin = useStore(dialog, (s) => s.origin);
  const project = useStore(editor, (s) => s.project);
  const circuit = useStore(editor, activeCircuit);
  const locale = useStore(editor, (s) => s.locale);
  const selection = useStore(editor, (s) => s.selection);
  const title = useId();
  const open = !!origin && origin === circuit;
  const modal = useModalDialog(open, close);
  useEffect(() => {
    if (origin && origin !== circuit) close();
  }, [origin, circuit]);
  useEffect(() => () => close(), []);
  if (!open) return null;
  return (
    <dialog
      ref={modal}
      className="scrim cs-native-modal"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={title}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog" data-wire-dialog="">
        <h3 id={title}>{shortcutText(locale, "wireDialog")}</h3>
        <WireConnections
          project={project}
          circuit={circuit}
          wire={circuit.wires.find((w) => selection.includes(w.id))}
          locale={locale}
          selection={selection}
          onClose={close}
        />
      </div>
    </dialog>
  );
}
