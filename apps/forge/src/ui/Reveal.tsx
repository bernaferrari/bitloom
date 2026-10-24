import { useEffect } from "react";
import { partLabel, translate, tx } from "../i18n";
import { LIBRARY } from "../model/library";
import { nodeById, useResearchVersion } from "../game/research";
import { editor } from "../state/editor";
import { experimentStore } from "../state/experiments";
import { createStore, useStore } from "../state/store";
import { PartPreview } from "./PartPreview";
import { I } from "./icons";
import { mapText } from "./mapCopy";
import "./game/gameClear.css";

/**
 * Brief, non-blocking notice of newly available parts: one quiet line and the parts, never a fanfare.
 * The lesson owns its Continue action.
 */
export const revealStore = createStore<{ queue: string[] }>({ queue: [] });

export const showReveal = (nodeId: string) => {
  // Unlocks stay recorded, but delayed presentation must not interrupt an exploration copy.
  if (experimentStore.get().session || editor.get().project.sandbox) return;
  revealStore.set((s) => ({ queue: s.queue.includes(nodeId) ? s.queue : [...s.queue, nodeId] }));
};
const next = () => revealStore.set((s) => ({ queue: s.queue.slice(1) }));

export function RevealCard() {
  const id = useStore(revealStore, (s) => s.queue[0]);
  const locale = useStore(editor, (s) => s.locale);
  const experimenting = useStore(experimentStore, (s) => !!s.session);
  const sandbox = useStore(editor, (s) => !!s.project.sandbox);
  const quiet = experimenting || sandbox;
  // progress may land while the card is open (an order completing): keep "next" current
  useResearchVersion();
  useEffect(() => {
    if (quiet) {
      if (id) revealStore.set({ queue: [] });
      return;
    }
    if (!id) return;
    const t = setTimeout(next, 7000);
    return () => clearTimeout(t);
  }, [id, quiet]);
  if (!id || quiet) return null;
  const n = nodeById(id);
  if (!n) return null;
  const parts = (n.unlocks ?? []).filter((k) => LIBRARY[k]);
  const names = parts.map((k) => partLabel(locale, k, LIBRARY[k]!.name));
  return (
    <div className="reveal cs-unlock" key={id}>
      <div className="reveal-card cs-unlock-card" role="status">
        {/* One quiet line: what you finished, and what it gave you. */}
        <p className="cs-unlock-line">
          <I.check size={14} aria-hidden className="cs-unlock-check" />
          <span>
            {parts.length > 0 ? `${tx(n.title, locale)} · ${mapText(locale, "newWorkshopParts")}` : `${translate(locale, "game.unlocked")} · ${tx(n.title, locale)}`}
          </span>
        </p>
        <button className="icon-btn cs-unlock-close" type="button" aria-label={translate(locale, "gm.close")} onClick={next}><I.x size={14} aria-hidden /></button>
        {parts.length > 0 && (
          <ul className="cs-unlock-parts">
            {parts.map((k, i) => (
              <li key={k} className="cs-unlock-part">
                <PartPreview kind={k} className="cs-unlock-svg" />
                <span>{names[i]}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
