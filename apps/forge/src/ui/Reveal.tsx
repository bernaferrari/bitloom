import { useEffect } from "react";
import { partLabel, translate, tx } from "../i18n";
import { LIBRARY } from "../model/library";
import { nodeById, objectives, useResearchVersion } from "../game/research";
import { editor } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { PartPreview } from "./PartPreview";
import { goToNode } from "./Objectives";

/**
 * The unlock reveal: when research finishes, a card flips in showing the new parts as live
 * previews and the next goal. Never blocking — it fades by itself, and you can click away.
 */
export const revealStore = createStore<{ queue: string[] }>({ queue: [] });

export const showReveal = (nodeId: string) => revealStore.set((s) => ({ queue: s.queue.includes(nodeId) ? s.queue : [...s.queue, nodeId] }));
const next = () => revealStore.set((s) => ({ queue: s.queue.slice(1) }));

export function RevealCard() {
  const id = useStore(revealStore, (s) => s.queue[0]);
  const locale = useStore(editor, (s) => s.locale);
  // progress may land while the card is open (an order completing): keep "next" current
  useResearchVersion();
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(next, 7000);
    return () => clearTimeout(t);
  }, [id]);
  if (!id) return null;
  const n = nodeById(id);
  if (!n) return null;
  const parts = (n.unlocks ?? []).filter((k) => LIBRARY[k]);
  const goal = objectives(1)[0];
  return (
    <div className="reveal" key={id} role="status" onClick={next}>
      <div className="reveal-rays" />
      <div className="reveal-card" onClick={(e) => e.stopPropagation()}>
        <div className="reveal-badge">{n.icon}</div>
        <small>{translate(locale, "reveal.done")}</small>
        <h3>{tx(n.title, locale)}</h3>
        {parts.length > 0 && (
          <>
            <small className="reveal-sub">{translate(locale, "research.newParts")}</small>
            <div className="reveal-parts">
              {parts.map((k, i) => (
                <div key={k} className="reveal-part" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
                  <PartPreview kind={k} className="reveal-svg" />
                  <span>{partLabel(locale, k, LIBRARY[k]!.name)}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="reveal-actions">
          {goal && (
            <button
              className="btn sm go"
              onClick={() => {
                next();
                goToNode(goal);
              }}
            >
              🎯 {goal.icon} {tx(goal.title, locale)}
            </button>
          )}
          <button className="btn sm" onClick={next}>
            {translate(locale, "reveal.keep")}
          </button>
        </div>
      </div>
    </div>
  );
}
