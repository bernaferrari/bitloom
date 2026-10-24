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
 * Brief, non-blocking notice of newly available parts. The lesson owns its Continue action.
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
  return (
    <div className="reveal cs-unlock" key={id}>
      <div className="reveal-card cs-unlock-card" role="status">
        <button className="icon-btn" type="button" aria-label={translate(locale, "gm.close")} onClick={next}><I.x size={16} aria-hidden /></button>
        {/* What you finished is the small line; what you earned is the headline. */}
        {parts.length > 0 ? (
          <>
            <small><I.check size={14} aria-hidden /> {tx(n.title, locale)}</small>
            <h3>{mapText(locale, "newWorkshopParts")}</h3>
          </>
        ) : (
          <>
            <small><I.check size={14} aria-hidden /> {translate(locale, "game.unlocked")}</small>
            <h3>{tx(n.title, locale)}</h3>
          </>
        )}
        {parts.length > 0 && (
          <>
            <div className="reveal-parts">
              {parts.map((k) => (
                <div key={k} className="reveal-part">
                  <PartPreview kind={k} className="reveal-svg" />
                  <span>{partLabel(locale, k, LIBRARY[k]!.name)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
