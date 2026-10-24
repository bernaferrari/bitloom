/*
 * Zachtronics-style standings for one hub order: a histogram per metric with your position marked,
 * your rank/percentile, and the top list. Works offline (shows your local numbers + a friendly note).
 */
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { T, useTx } from "../../course/kit";
import {
  getLeaderboard,
  submitScore,
  type Histogram,
  type Leaderboard as Board,
} from "../../net/api";
import { NameField, OfflineNote, S, useApi, useTimeAgo } from "./common";

const L = {
  title: T("Leaderboard", "Ranking", "Classement", "लीडरबोर्ड", "排行榜", "排行榜"),
  score: T("Score", "Pontuação", "Score", "स्कोर", "分數", "分数"),
  gates: T("Gates", "Portas", "Portes", "गेट", "閘數", "门数"),
  delay: T("Delay", "Atraso", "Délai", "देरी", "延遲", "延迟"),
  lanes: T("Lanes", "Faixas", "Voies", "लेन", "通道", "通道"),
  you: T("You", "Você", "Toi", "तुम", "你", "你"),
  rank: T("Rank", "Posição", "Rang", "रैंक", "名次", "名次"),
  player: T("Player", "Jogador", "Joueur", "खिलाड़ी", "玩家", "玩家"),
  players: T("players", "jogadores", "joueurs", "खिलाड़ी", "名玩家", "名玩家"),
  better: T("better than", "melhor que", "meilleur que", "इनसे बेहतर:", "勝過", "胜过"),
  ofPlayers: T("of players", "dos jogadores", "des joueurs", "खिलाड़ी", "的玩家", "的玩家"),
  scoreHint: T(
    "Score = gates × (delay + 1). Lower is better.",
    "Pontuação = portas × (atraso + 1). Menor é melhor.",
    "Score = portes × (délai + 1). Plus bas, c'est mieux.",
    "स्कोर = गेट × (देरी + 1)। जितना कम, उतना बेहतर।",
    "分數 = 閘數 × (延遲 + 1)。越低越好。",
    "分数 = 门数 × (延迟 + 1)。越低越好。",
  ),
  empty: T(
    "No designs yet. Be the first on the board!",
    "Nenhum projeto ainda. Seja o primeiro!",
    "Aucun design pour l'instant. Sois le premier !",
    "अभी कोई डिज़ाइन नहीं है। बोर्ड पर सबसे पहले तुम आओ!",
    "還沒有任何設計。搶先登上排行榜吧！",
    "还没有任何设计。抢先登上排行榜吧！",
  ),
  notRanked: T(
    "Finish this order to get on the board.",
    "Complete este pedido para entrar no ranking.",
    "Termine cette commande pour entrer au classement.",
    "बोर्ड पर आने के लिए यह ऑर्डर पूरा करो।",
    "完成這張訂單就能登上排行榜。",
    "完成这张订单就能登上排行榜。",
  ),
  showAll: T(
    "Show top 50",
    "Ver top 50",
    "Voir le top 50",
    "टॉप 50 देखो",
    "顯示前 50 名",
    "显示前 50 名",
  ),
  showLess: T("Show less", "Ver menos", "Voir moins", "कम दिखाओ", "顯示較少", "收起"),
  yourBest: T("Your best", "Seu melhor", "Ton meilleur", "तुम्हारा बेस्ट", "你的最佳", "你的最佳"),
  count: T("designs", "projetos", "designs", "डिज़ाइन", "個設計", "个设计"),
};

type Metric = "score" | "gates" | "critical";

export interface LeaderboardProps {
  /** Hub order id (e.g. from `Order.id`). */
  order: string;
  /**
   * Your local best for this order (e.g. `readRecords()[order]`). It is uploaded first (unless
   * `submit` is false) and marked on the histogram even when the server is unreachable.
   */
  mine?: { gatesPerLane: number; critical: number; lanes: number } | null;
  /** Upload `mine` before loading. Default true. */
  submit?: boolean;
  /** Rows shown before "Show top 50". Default 10. */
  rows?: number;
  /** Hide the title row (when embedding in a panel that has its own header). */
  bare?: boolean;
}

const scoreOf = (g: number, c: number) => Math.max(1, g) * (c + 1);

export function Leaderboard({ order, mine, submit = true, rows = 10, bare }: LeaderboardProps) {
  const t = useTx();
  const ago = useTimeAgo();
  const [metric, setMetric] = useState<Metric>("score");
  const [all, setAll] = useState(false);
  const mineKey = mine ? `${mine.gatesPerLane}/${mine.critical}/${mine.lanes}` : "";
  const [state, reload] = useApi<Board>(
    async (signal) => {
      if (mine && submit)
        await submitScore({
          order,
          gatesPerLane: mine.gatesPerLane,
          critical: mine.critical,
          lanes: Math.max(1, mine.lanes),
        });
      return getLeaderboard(order, signal);
    },
    [order, mineKey, submit],
  );
  useEffect(() => setAll(false), [order]);

  const board = state.status === "done" ? state.data : null;
  const me =
    board?.me ??
    (mine
      ? {
          gatesPerLane: mine.gatesPerLane,
          critical: mine.critical,
          score: scoreOf(mine.gatesPerLane, mine.critical),
        }
      : null);
  const myValue = me
    ? metric === "score"
      ? me.score
      : metric === "gates"
        ? me.gatesPerLane
        : me.critical
    : null;
  const hist = board ? board.histograms[metric] : null;

  const tabs: [Metric, typeof L.score][] = [
    ["score", L.score],
    ["gates", L.gates],
    ["critical", L.delay],
  ];

  return (
    <section className="soc-board" aria-label={t(L.title)}>
      {!bare && (
        <header className="soc-head">
          <h3>{t(L.title)}</h3>
          {board && (
            <span className="pill">
              {board.total} {t(L.count)}
            </span>
          )}
        </header>
      )}

      <div className="w-row">
        {me && (
          <>
            <div className="readout cs-readout-mine">
              <b>{me.score}</b>
              <span>{t(L.yourBest)}</span>
            </div>
            <div className="readout">
              <b>{me.gatesPerLane}</b>
              <span>{t(L.gates)}</span>
            </div>
            <div className="readout">
              <b>{me.critical}</b>
              <span>{t(L.delay)}</span>
            </div>
          </>
        )}
        {board?.me && (
          <div className="readout">
            <b>
              #{board.me.rank}
              <small className="soc-of"> / {board.me.total}</small>
            </b>
            <span>
              {t(L.better)} {board.me.percentile}% {t(L.ofPlayers)}
            </span>
          </div>
        )}
      </div>
      {!me && <p className="w-note">{t(L.notRanked)}</p>}

      {state.status === "failed" && <OfflineNote failure={state.failure} onRetry={reload} />}
      {state.status === "loading" && (
        <div className="soc-skeleton" aria-busy="true">
          {t(S.loading)}
        </div>
      )}

      {board && board.total === 0 && <p className="w-note">{t(L.empty)}</p>}

      {board && board.total > 0 && hist && (
        <>
          <div className="seg soc-tabs" role="tablist">
            {tabs.map(([m, label]) => (
              <button
                key={m}
                role="tab"
                aria-selected={metric === m}
                className={metric === m ? "on" : ""}
                onClick={() => setMetric(m)}
              >
                {t(label)}
              </button>
            ))}
          </div>
          <HistogramChart hist={hist} mark={myValue} youLabel={t(L.you)} />
          {metric === "score" && <p className="w-note">{t(L.scoreHint)}</p>}

          <table className="soc-top">
            <thead>
              <tr>
                <th>{t(L.rank)}</th>
                <th>{t(L.player)}</th>
                <th className="num">{t(L.gates)}</th>
                <th className="num">{t(L.delay)}</th>
                <th className="num">{t(L.score)}</th>
              </tr>
            </thead>
            <tbody>
              {board.top.slice(0, all ? 50 : rows).map((e, i) => (
                <tr key={i} className={e.you ? "you" : ""} title={ago(e.at)}>
                  <td className="rank">{e.rank}</td>
                  <td className="who">
                    {e.name || t(S.anonymous)}
                    {e.you && <span className="soc-you">{t(L.you)}</span>}
                  </td>
                  <td className="num">{e.gatesPerLane}</td>
                  <td className="num">{e.critical}</td>
                  <td className="num">
                    <b>{e.score}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {board.top.length > rows && (
            <button className="btn ghost sm" onClick={() => setAll((v) => !v)}>
              {t(all ? L.showLess : L.showAll)}
            </button>
          )}
        </>
      )}

      <NameField onChange={() => mine && submit && reload()} />
    </section>
  );
}

/** Bars for each bin; the bin holding `mark` glows and carries a "You" flag. */
export function HistogramChart({
  hist,
  mark,
  youLabel,
}: {
  hist: Histogram;
  mark: number | null;
  youLabel: string;
}) {
  const peak = useMemo(() => Math.max(1, ...hist.bins.map((b) => b.count)), [hist]);
  const markIdx = useMemo(() => {
    if (mark === null || hist.bins.length === 0) return -1;
    const i = hist.bins.findIndex((b) => mark >= b.lo && mark <= b.hi);
    if (i >= 0) return i;
    return mark < hist.bins[0]!.lo ? 0 : hist.bins.length - 1;
  }, [hist, mark]);
  if (hist.bins.length === 0) return null;
  const last = hist.bins[hist.bins.length - 1]!;
  return (
    <figure className="soc-hist">
      <div className="soc-bars">
        {hist.bins.map((b, i) => (
          <div
            key={i}
            className={`soc-bar${i === markIdx ? " forge-me" : ""}`}
            title={`${b.lo === b.hi ? b.lo : `${b.lo}–${b.hi}`}${i === hist.bins.length - 1 && hist.overflow ? "+" : ""}: ${b.count}`}
          >
            {i === markIdx && <span className="soc-flag">{youLabel}</span>}
            <i
              style={
                {
                  "--soc-h": `${Math.max(b.count ? 6 : 0, (b.count / peak) * 100)}%`,
                } as CSSProperties
              }
            />
          </div>
        ))}
      </div>
      <figcaption className="soc-axis">
        <span>{hist.bins[0]!.lo}</span>
        <span>{hist.overflow ? `${last.hi}+` : last.hi}</span>
      </figcaption>
    </figure>
  );
}
