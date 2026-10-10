import { useEffect, useState } from "react";
import { translate, tx } from "../i18n";
import { orderById } from "../game/hub";
import { endlessOrder } from "../game/factory";
import { editor } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { Leaderboard } from "./social";
import { isConfigured } from "../net/api";
import { objectives } from "../game/research";
import { goToNode } from "./Objectives";

/**
 * The order-complete ceremony: a big, satisfying moment with your design's numbers, stars
 * against par, and where you stand worldwide. Stars teach optimisation without a lecture:
 * ★ delivered · ★★ as good as the reference design · ★★★ better than it.
 */
export interface Completion {
  orderId: string;
  seconds: number;
  gatesPerLane: number;
  critical: number;
  rate: number;
  lanes: number;
  par: { gates: number; critical: number } | null;
}

export const completeStore = createStore<{ current: Completion | null }>({ current: null });

const STARS_KEY = "forge:stars";
export function readStars(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(STARS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** Matching par is a perfect score (★★★); within half again of par is ★★; any working design is ★. */
export function starsFor(c: Pick<Completion, "gatesPerLane" | "critical" | "par">) {
  if (!c.par) return 3;
  const mine = Math.max(1, c.gatesPerLane) * (c.critical + 1);
  const par = Math.max(1, c.par.gates) * (c.par.critical + 1);
  return mine <= par ? 3 : mine <= par * 1.5 ? 2 : 1;
}

/** Better than the reference design — worth saying out loud. */
export function beatsPar(c: Pick<Completion, "gatesPerLane" | "critical" | "par">) {
  if (!c.par) return false;
  return Math.max(1, c.gatesPerLane) * (c.critical + 1) < Math.max(1, c.par.gates) * (c.par.critical + 1);
}

export function showCompletion(c: Completion) {
  const stars = starsFor(c);
  const all = readStars();
  if ((all[c.orderId] ?? 0) < stars) {
    all[c.orderId] = stars;
    try {
      localStorage.setItem(STARS_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }
  completeStore.set({ current: c });
}

const productOf = (id: string) => (id.startsWith("endless-") ? endlessOrder(Number(id.slice(8))) : orderById(id));

export function OrderComplete() {
  const c = useStore(completeStore, (s) => s.current);
  const locale = useStore(editor, (s) => s.locale);
  const [shown, setShown] = useState(0);
  const [board, setBoard] = useState(false);
  const stars = c ? starsFor(c) : 0;
  // stars land one by one
  useEffect(() => {
    if (!c) return;
    setShown(0);
    setBoard(false);
    const ts = [1, 2, 3].map((n) => setTimeout(() => setShown(n), 350 + n * 280));
    return () => ts.forEach(clearTimeout);
  }, [c]);
  if (!c) return null;
  const o = productOf(c.orderId);
  if (!o) return null;
  const t = (k: string, v?: Record<string, string | number>) => translate(locale, k, v);
  const close = () => completeStore.set({ current: null });
  const mm = Math.floor(c.seconds / 60);
  const ss = Math.round(c.seconds % 60);
  return (
    <div className="oc" onClick={close}>
      <div className="oc-card" onClick={(e) => e.stopPropagation()}>
        <div className="oc-burst" />
        <small className="oc-kicker">{t("oc.complete")}</small>
        <div className="oc-symbol">{o.symbol}</div>
        <h2>{tx(o.title, locale)}</h2>
        <div className="oc-stars" aria-label={`${stars}/3`}>
          {[1, 2, 3].map((n) => (
            <span key={n} className={`oc-star${n <= stars && n <= shown ? " on" : ""}`}>
              ★
            </span>
          ))}
        </div>
        <p className="oc-why">{t(beatsPar(c) ? "oc.beatPar" : stars === 3 ? "oc.matchPar" : "oc.overPar")}</p>
        <div className="oc-stats">
          <div>
            <b>{c.gatesPerLane}</b>
            <small>{t("oc.gates")}</small>
            {c.par && <em className={c.gatesPerLane <= c.par.gates ? "good" : ""}>par {c.par.gates}</em>}
          </div>
          <div>
            <b>{c.critical}</b>
            <small>{t("oc.delay")}</small>
            {c.par && <em className={c.critical <= c.par.critical ? "good" : ""}>par {c.par.critical}</em>}
          </div>
          <div>
            <b>{c.rate.toFixed(1)}</b>
            <small>{t("oc.rate")}</small>
            <em>×{c.lanes}</em>
          </div>
          <div>
            <b>
              {mm ? `${mm}:${String(ss).padStart(2, "0")}` : `${ss}s`}
            </b>
            <small>{t("oc.time")}</small>
          </div>
        </div>
        <p className="oc-line">🏭 {t("oc.line", { n: (c.rate * 0.25).toFixed(1) })}</p>
        {board ? (
          <div className="oc-board">
            <Leaderboard order={c.orderId} mine={{ gatesPerLane: c.gatesPerLane, critical: c.critical, lanes: c.lanes }} rows={5} bare />
          </div>
        ) : null}
        <div className="oc-actions">
          {!board && isConfigured() && !c.orderId.startsWith("endless-") && (
            <button className="btn" onClick={() => setBoard(true)}>
              🌍 {t("oc.compare")}
            </button>
          )}
          <button
            className="btn primary go"
            autoFocus
            onClick={() => {
              close();
              const n = objectives(1)[0];
              if (n) goToNode(n);
            }}
          >
            {t("oc.next")} →
          </button>
        </div>
      </div>
    </div>
  );
}
