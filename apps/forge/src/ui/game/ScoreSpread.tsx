import type { CSSProperties } from "react";
import { useEffect, useId, useMemo, useState } from "react";
import type { Locale } from "../../i18n";
import type { Level } from "../../game/levels";
import { binIndex, metricOf, scoredMetric, spreadOf, typicalSamples, type Histogram, type Measure, type Metric } from "../../game/typicalScores";
import { getLeaderboard, isConfigured, submitScore } from "../../net/api";
import { formatPs } from "../../sim/timing";
import { layoutLength } from "../../layoutStyle";
import { I } from "../icons";
import { scoreText } from "./scoreCopy";
import "./scoreSpread.css";

/*
 * Turing Complete's "where do I rank" loop, calmly: after a solve, one small histogram per measure
 * (gates, delay, gates × delay) with your bar marked. Real standings when a community server is
 * configured and has enough players; otherwise the seeded "Typical solutions" (game/typicalScores),
 * labelled as such and explained in one tap.
 */

const METRICS: Metric[] = ["gates", "delay", "product"];
/** Below this many players the real board says more about who is online than about the puzzle. */
const MIN_PLAYERS = 10;

export interface SpreadView {
  source: "typical" | "players";
  total: number;
  hist: Record<Metric, Histogram>;
  /** Your value on each measure, as this source counts it. */
  mine: Record<Metric, number>;
  /** Share strictly worse than you on the scored measure, 0..100. */
  better: number;
}

/** Build the typical-solutions view for a solved puzzle (null when the puzzle has no comparable reference). */
export function typicalView(level: Level, mine: Measure): SpreadView | null {
  const samples = typicalSamples(level);
  if (!samples) return null;
  const s = spreadOf(samples, mine);
  const metric = scoredMetric(level);
  return {
    source: "typical",
    total: s.total,
    hist: s.hist,
    mine: { gates: mine.gates, delay: mine.ps, product: metricOf(mine, "product") },
    better: s.better[metric],
  };
}

/** Real standings for a puzzle from the community server, or null (no server, offline, too few players). */
function usePlayers(levelId: string, mine: Measure): SpreadView | null {
  const [view, setView] = useState<SpreadView | null>(null);
  useEffect(() => {
    setView(null);
    if (!isConfigured()) return;
    const ctrl = new AbortController();
    let live = true;
    void (async () => {
      const order = `puzzle.${levelId}`;
      await submitScore({ order, gatesPerLane: mine.gates, critical: Math.min(10_000, Math.max(0, Math.round(mine.ps))), lanes: 1 });
      const r = await getLeaderboard(order, ctrl.signal);
      if (!live || !r.ok || r.data.total < MIN_PLAYERS || !r.data.me) return;
      const { histograms: h, me, total } = r.data;
      setView({
        source: "players",
        total,
        hist: { gates: h.gates, delay: h.critical, product: h.score },
        mine: { gates: me.gatesPerLane, delay: me.critical, product: me.score },
        better: me.percentile,
      });
    })();
    return () => {
      live = false;
      ctrl.abort();
    };
  }, [levelId, mine.gates, mine.ps]);
  return view;
}

export interface ScoreCardProps {
  level: Level;
  locale: Locale;
  mine: Measure;
  /** The level's score for this board (lower is better) and par. */
  score: number;
  /** Your best before this solve, in the level's unit (undefined on a first solve). */
  previousBest?: number;
  /** "4 gates", "3 steps": the level's unit, in words. */
  formatScore: (n: number) => string | null;
  /** Filled stars: the note waits for them to land, so the words never run ahead of the stars. */
  stars: number;
  /** The localized result notes, from the existing goal-card copy. */
  notes: { beat: string; met: string; tryIt: string };
  /** Shown instead of the histograms when a puzzle has nothing comparable: "Yours  4 gates · 3 steps". */
  yours: { label: string; text: string };
  onTryAgain: () => void;
}

/** Your result, how it compares, and one click to try for better with the same board. */
export function ScoreCard({ level, locale, mine, score, previousBest, formatScore, stars, notes, yours, onTryAgain }: ScoreCardProps) {
  const id = useId();
  const [why, setWhy] = useState(false);
  const typical = useMemo(() => typicalView(level, mine), [level, mine.gates, mine.ps]);
  const players = usePlayers(level.id, mine);
  const view = players ?? typical;
  const scored = scoredMetric(level);
  const met = score <= level.par;
  const beat = score < level.par;
  const improved = previousBest !== undefined && score < previousBest;
  const best = formatScore(level.par);
  const was = previousBest !== undefined ? formatScore(previousBest) : null;
  const value = (m: Metric, n: number) => (m === "delay" ? formatPs(n) : n.toLocaleString(locale));
  const s = (key: Parameters<typeof scoreText>[1], vars?: Record<string, string | number>) => scoreText(locale, key, vars);

  return (
    <div className="cs-spread" data-stars={stars}>
      {view && (
        <>
          <div className="cs-spread-head">
            {view.source === "typical" ? (
              <button type="button" className="cs-spread-source" aria-expanded={why} aria-controls={`${id}-why`} onClick={() => setWhy(!why)}>
                {s("typical")}
                <span className="cs-spread-info" aria-hidden>
                  i
                </span>
              </button>
            ) : (
              <span className="cs-spread-source">{s("players", { n: view.total.toLocaleString(locale) })}</span>
            )}
            <span className="cs-spread-rank">{view.better > 0 ? s(view.source === "players" ? "betterThan" : scored === "gates" ? "fewerGates" : scored === "delay" ? "fasterThan" : "betterThan", { p: view.better }) : met ? s("atFront") : null}</span>
          </div>
          {why && view.source === "typical" && (
            <p className="cs-spread-why" id={`${id}-why`}>
              {s("typicalTip", { n: view.total.toLocaleString(locale) })}
            </p>
          )}
          <ul className="cs-spread-rows">
            {METRICS.map((m) => (
              <li key={m} className="cs-spread-row" data-scored={m === scored || undefined}>
                <span className="cs-spread-label">{s(m)}</span>
                <b className="cs-spread-value">{value(m, view.mine[m])}</b>
                <Bars hist={view.hist[m]} mark={view.mine[m]} label={`${s(m)} ${value(m, view.mine[m])}`} />
              </li>
            ))}
          </ul>
        </>
      )}
      {!view && (
        <div className="cs-spread-yours">
          <span>{yours.label}</span>
          <b>{yours.text}</b>
        </div>
      )}
      <div className="cs-spread-foot">
        <p className="cs-spread-note" data-met={met || undefined} data-beat={beat || improved || undefined} role="status">
          {met && <I.sparkle size={14} aria-hidden />}
          <span>
            {improved && was ? `${s("newBest", { value: was })} ` : ""}
            {beat ? notes.beat : met ? notes.met : best ? `${s("ourBestIs", { value: best })} ${notes.tryIt}` : notes.tryIt}
          </span>
        </p>
        <button type="button" className="cs-spread-again" title={s("tryAgainTip")} onClick={onTryAgain}>
          <I.undo size={14} aria-hidden />
          {s("tryAgain")}
        </button>
      </div>
    </div>
  );
}

/** One small histogram: a bar per bin, yours in the accent colour with a caret under it. */
function Bars({ hist, mark, label }: { hist: Histogram; mark: number; label: string }) {
  const peak = Math.max(1, ...hist.bins.map((b) => b.count));
  const at = binIndex(hist, mark);
  return (
    <span className="cs-spread-bars" role="img" aria-label={label}>
      {hist.bins.map((b, i) => (
        <i
          key={i}
          className="cs-spread-bar forge-layout-height"
          data-me={i === at || undefined}
          data-empty={b.count === 0 || undefined}
          style={{ "--forge-layout-height": layoutLength(`${b.count ? Math.max(10, (b.count / peak) * 100) : 0}%`) } as CSSProperties}
        />
      ))}
    </span>
  );
}
