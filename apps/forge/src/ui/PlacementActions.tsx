import { LIBRARY } from "../model/library";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { editorChromeCopy } from "./editorChromeCopy";
import { cancelPlacing, rotatePlacing } from "./game/placing";
import { I } from "./icons";
import { usePartText, useT } from "./useT";
import "./editorChrome.css";

/** Visible placement state and recovery, shared by the professional canvas in every dimension. */
export function PlacementActions() {
  const placing = useStore(editor, (s) => s.placing);
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const t = useT();
  const pt = usePartText();
  if (!placing) return null;
  const name = placing.chip
    ? (project.circuits[placing.chip]?.name ?? pt.name(placing.kind, placing.kind))
    : pt.name(placing.kind, LIBRARY[placing.kind]?.name ?? placing.kind);
  return (
    <section
      className="cs-placement-actions"
      tabIndex={-1}
      aria-label={editorChromeCopy(locale, "placing", { part: name })}
    >
      <div className="cs-placement-description" role="status">
        <strong>{name}</strong>
        <span>{editorChromeCopy(locale, "placeHint")}</span>
      </div>
      <button type="button" className="btn" onClick={() => rotatePlacing(1)}>
        <I.rotate size={16} /> {t("gm.rotate")} <kbd>R</kbd>
      </button>
      <button type="button" className="btn" onClick={cancelPlacing}>
        <I.x size={16} /> {t("placement.cancel")} <kbd>Esc</kbd>
      </button>
    </section>
  );
}
