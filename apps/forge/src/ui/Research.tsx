import { ChipBadge } from "./screenKit";
import { layoutLength } from "../layoutStyle";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, levelById } from "../game/levels";
import { scoreKind } from "../game/score";
import { tx, type Locale } from "../i18n";
import { LIBRARY } from "../model/library";
import { NODES, mapFocus, nodeById, unlockFrontier, type NodeState, type ResearchNode } from "../game/research";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { getProgress } from "../state/storage";
import { partLabel } from "../i18n";
import { I } from "./icons";
import { AppHeader } from "./AppNav";
import { LocalePicker } from "./LocalePicker";
import { goToNode, useResearch } from "./Objectives";
import { useT } from "./useT";
import { readRecords } from "./Hub";
import { ORDERS, readHub } from "../game/hub";
import { FactoryCard } from "./Factory";
import { UPGRADES, factory, lineRate, upgradeState } from "../game/factory";
import { TOPICS } from "../course/syllabus";
import { homeText, kindLabel } from "./homeCopy";
import { mapText, type MapKey } from "./mapCopy";
import { chapterCount, layoutChapter, nextStep, nodeChapters, puzzleNumber, tallies } from "./mapLayout";
import { Stars, starCount } from "./game/Stars";
import { programText } from "../cpu8/programCopy";
import "./researchMap.css";

const KIND_ICON: Record<ResearchNode["kind"], (p: { size?: number }) => ReactNode> = {
  level: (p) => <I.chip {...p} />,
  topic: (p) => <I.book {...p} />,
  milestone: (p) => <I.sparkle {...p} />,
  order: (p) => <I.factory {...p} />,
  program: (p) => <I.terminal {...p} />,
};


/** Stars for a solved puzzle, from its saved score (lower is better). */
function levelStars(n: ResearchNode): number {
  if (n.kind !== "level") return 0;
  const best = getProgress()[n.ref]?.best;
  const level = levelById(n.ref);
  if (best === undefined || !level) return 0;
  return starCount(level, best);
}

function scoreValue(locale: Locale, n: ResearchNode, value: number) {
  const level = levelById(n.ref);
  const kind = level ? scoreKind(level) : "gates";
  return mapText(locale, kind === "delay" ? "delay" : kind === "gates" ? "gates" : "score", { n: value });
}

/** "Puzzle 4": the same number the puzzle shows in its own top bar. Other steps keep their kind. */
function nodeKind(n: ResearchNode, locale: Locale) {
  const number = puzzleNumber(n);
  return number ? mapText(locale, "puzzleN", { n: number }) : kindLabel(locale, n.kind);
}

function nodeTitle(n: ResearchNode, locale: Locale) {
  return n.kind === "program" ? programText(locale, n.ref, "title") || tx(n.title, locale) : tx(n.title, locale);
}

export function Research() {
  const locale = useStore(editor, (s) => s.locale);
  const { state, objectives } = useResearch();
  // Puzzles are counted the same way as Home and Progress; the other steps get their own counts.
  const count = tallies(state);
  const next = nextStep(state, objectives);
  const also = objectives.filter((o) => o.id !== next?.id).slice(0, 2);
  const chapters = nodeChapters();
  const names = CHAPTERS[locale] ?? CHAPTERS.en;
  // A link to a locked puzzle lands here with that puzzle open and what unlocks it.
  const [focus] = useState(() => {
    const f = mapFocus.get();
    if (f.node) mapFocus.set({ node: null, locked: false });
    return f;
  });
  const [selected, setSelected] = useState<string | null>(focus.node);
  const [overrides, setOverrides] = useState<Record<number, boolean>>({});
  const lane = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);

  useLayoutEffect(() => {
    const el = lane.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(280, Math.floor(el.clientWidth)));
    measure();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  const narrow = width < 560;
  // The lane sits inside the chapter card's side margins (see .cs-map-lane).
  const laneWidth = width - (width < 736 ? 26 : 50);
  const card = narrow
    ? { w: Math.floor((laneWidth - 12) / 2), h: 84, gapX: 12, gapY: 32 }
    : { w: 188, h: 80, gapX: 16, gapY: 36 };

  const summaries = useMemo(
    () =>
      Array.from({ length: chapterCount() }, (_, i) => {
        const members = NODES.filter((n) => chapters.get(n.id) === i);
        const done = members.filter((n) => state.get(n.id) === "done").length;
        const open = members.filter((n) => state.get(n.id) === "available").length;
        const status = done === members.length ? "done" : done + open === 0 ? "locked" : "current";
        const puzzles = tallies(state, i).level;
        return { i, total: members.length, done, open, status, puzzles } as const;
      }).filter((c) => c.total > 0),
    [chapters, state],
  );
  const layouts = useMemo(
    () => new Map(summaries.map((c) => [c.i, layoutChapter(c.i, laneWidth, card)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [summaries, width, narrow],
  );
  const focusChapter = focus.node ? chapters.get(focus.node) : undefined;
  const isOpen = (c: (typeof summaries)[number]) =>
    overrides[c.i] ?? (focusChapter !== undefined ? focusChapter === c.i : next ? chapters.get(next.id) === c.i : c.status === "current");

  // Open on the frontier: the next step is in view, not the very first node.
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    void nextRef.current?.scrollIntoView?.({ block: "center" });
    // only on open
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const sel = selected ? nodeById(selected) : undefined;

  return (
    <div className="research cs-map">
      <AppHeader current="research">
        <LocalePicker compact />
      </AppHeader>
      <div className="cs-map-scroll cs-kit-paper">
        <div className="cs-map-inner">
          <section className="cs-map-hero" aria-labelledby="map-title">
            <div className="cs-map-hero-copy">
              <h1 id="map-title" className="cs-kit-title">{homeText(locale, "playTitle")}</h1>
              <div className="cs-map-overall">
                <progress max={count.level.total} value={count.level.done} aria-hidden="true" />
                <span>{homeText(locale, "puzzlesSolved", { done: count.level.done, total: count.level.total })}</span>
              </div>
              <p className="cs-map-tallies">
                <span>{mapText(locale, "alsoOnMap")}</span>
                <span>{mapText(locale, "lessonsTally", count.topic)}</span>
                <span>{mapText(locale, "goalsTally", count.milestone)}</span>
                <span>{mapText(locale, "ordersTally", count.order)}</span>
                <span>{mapText(locale, "programsTally", count.program)}</span>
              </p>
            </div>
            {next ? (
              <div className="cs-map-next">
                <span className="cs-map-next-label">{mapText(locale, "upNext")}</span>
                <button className="cs-map-play" onClick={() => goToNode(next)}>
                  <span className="cs-map-play-icon" aria-hidden="true">
                    <I.play size={16} />
                  </span>
                  <span className="cs-map-play-text">
                    <small>{nodeKind(next, locale)}</small>
                    <b>{nodeTitle(next, locale)}</b>
                  </span>
                </button>
                {also.length > 0 && (
                  <div className="cs-map-also">
                    <span>{mapText(locale, "alsoReady")}</span>
                    {also.map((n) => (
                      <button key={n.id} className="cs-map-chip" onClick={() => setSelected(n.id)}>
                        {KIND_ICON[n.kind]({ size: 14 })}
                        {nodeTitle(n, locale)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="cs-map-alldone">{homeText(locale, "allSolved")}</p>
            )}
          </section>

          <div className="cs-map-legend" aria-hidden="true">
            <span className="cs-map-legend-item" data-state="done">
              <i />
              {mapText(locale, "legendDone")}
            </span>
            <span className="cs-map-legend-item" data-state="available">
              <i />
              {mapText(locale, "legendReady")}
            </span>
            <span className="cs-map-legend-item" data-state="locked">
              <i />
              {mapText(locale, "legendLocked")}
            </span>
          </div>

          <div className="cs-map-chapters" ref={lane}>
            {summaries.map((c) => {
              const open = isOpen(c);
              const layout = layouts.get(c.i)!;
              return (
                <section key={c.i} className="cs-map-chapter" data-state={c.status} aria-labelledby={`map-ch-${c.i}`}>
                  <button
                    className="cs-map-chapter-head"
                    aria-expanded={open}
                    onClick={() => setOverrides({ ...overrides, [c.i]: !open })}
                  >
                    <ChipBadge label={c.i + 1} ratio={c.total ? c.done / c.total : 0} locked={c.status === "locked"} size={48} />
                    <span className="cs-map-chapter-titles">
                      <small>{mapText(locale, "chapter", { n: c.i + 1 })}</small>
                      <b id={`map-ch-${c.i}`}>{names[c.i] ?? CHAPTERS.en[c.i]}</b>
                    </span>
                    <span className="cs-map-chapter-progress">
                      <progress max={c.puzzles.total} value={c.puzzles.done} aria-hidden="true" />
                      <span>
                        {c.status === "done"
                          ? mapText(locale, "chapterDone")
                          : c.status === "locked"
                            ? mapText(locale, "chapterLocked")
                            : mapText(locale, "chapterPuzzles", c.puzzles)}
                      </span>
                      {!open && c.status === "current" && c.open > 0 && (
                        <span className="cs-map-ready">{mapText(locale, "readyCount", { n: c.open })}</span>
                      )}
                    </span>
                    <span className="cs-map-chapter-toggle">
                      <span>{open ? mapText(locale, "hide") : mapText(locale, "show")}</span>
                      <I.chevronDown size={16} />
                    </span>
                  </button>
                  {open && (
                    <div
                      className="cs-map-lane forge-layout-height"
                      style={{ "--forge-layout-height": layoutLength(layout.height) } as CSSProperties}
                    >
                      <svg className="cs-map-edges" width={layout.width} height={layout.height} aria-hidden="true">
                        {layout.edges.map((e) => {
                          const lit = state.get(e.from) === "done";
                          const toNext = e.to === next?.id;
                          const quiet = state.get(e.from) === "locked";
                          return (
                            <path
                              key={`${e.from}-${e.to}`}
                              d={e.d}
                              className="cs-map-edge"
                              data-lit={lit || undefined}
                              data-next={toNext || undefined}
                              data-quiet={quiet || undefined}
                            />
                          );
                        })}
                      </svg>
                      {layout.nodes.map(({ node: n, x, y }) => {
                        const s = state.get(n.id)!;
                        const isNext = n.id === next?.id;
                        const stars = s === "done" ? levelStars(n) : 0;
                        return (
                          <button
                            key={n.id}
                            ref={isNext ? nextRef : undefined}
                            className="cs-map-node forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
                            style={
                              {
                                "--forge-layout-left": layoutLength(x),
                                "--forge-layout-top": layoutLength(y),
                                "--forge-layout-width": layoutLength(card.w),
                                "--forge-layout-height": layoutLength(card.h),
                              } as CSSProperties
                            }
                            data-state={s}
                            data-next={isNext || undefined}
                            data-selected={selected === n.id || undefined}
                            aria-label={`${nodeTitle(n, locale)}, ${nodeKind(n, locale)}, ${mapText(locale, s === "available" ? "ready" : s)}`}
                            onClick={() => setSelected(n.id)}
                          >
                            {isNext && <span className="cs-map-node-tag">{mapText(locale, "upNext")}</span>}
                            <span className="cs-map-node-icon" aria-hidden="true">
                              {KIND_ICON[n.kind]({ size: 16 })}
                            </span>
                            <span className="cs-map-node-text">
                              <b>{nodeTitle(n, locale)}</b>
                              <small>
                                {nodeKind(n, locale)}
                                {s === "available" && n.unlocks?.length ? (
                                  <span className="cs-map-plus">{mapText(locale, "plusParts", { n: n.unlocks.length })}</span>
                                ) : null}
                              </small>
                            </span>
                            {(s === "done" || s === "locked") && <span className="cs-map-node-status" aria-hidden="true">
                              {s === "done" ? (
                                stars ? (
                                  <Stars n={stars} />
                                ) : (
                                  <span className="cs-map-check">
                                    <I.check size={12} />
                                  </span>
                                )
                              ) : s === "locked" ? (
                                <I.lock size={13} />
                              ) : null}
                            </span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
          <Records locale={locale} />
        </div>
      </div>
      {sel && (
        <NodeDetail
          node={sel}
          state={state}
          locale={locale}
          lockedLink={focus.locked && sel.id === focus.node}
          onClose={() => setSelected(null)}
          onPick={(id) => setSelected(id)}
        />
      )}
      {readHub().completed.length > 0 && <FactoryDock />}
    </div>
  );
}

function nodeBlurb(n: ResearchNode, locale: Locale): string | undefined {
  if (n.kind === "level") {
    const story = levelById(n.ref)?.story;
    return story ? tx(story, locale) : undefined;
  }
  if (n.kind === "milestone") return n.goal ? tx(n.goal, locale) : undefined;
  if (n.kind === "topic") {
    const topic = TOPICS.find((x) => x.id === n.ref);
    return topic ? tx(topic.tagline, locale) : undefined;
  }
  if (n.kind === "program") return programText(locale, n.ref, "story") || undefined;
  return undefined;
}

function linkFor(n: ResearchNode) {
  if (n.kind === "level") return `#/level/${encodeURIComponent(n.ref)}`;
  if (n.kind === "topic") return `#/learn/${encodeURIComponent(n.ref)}`;
  if (n.kind === "program") return `#/cpu/${encodeURIComponent(n.ref)}`;
  return "#/workshop";
}

const ACTION: Record<ResearchNode["kind"], MapKey> = {
  level: "play",
  topic: "openLesson",
  milestone: "openWorkshop",
  order: "openWorkshop",
  program: "writeProgram",
};

function NodeDetail({
  node: n,
  state,
  locale,
  lockedLink = false,
  onClose,
  onPick,
}: {
  node: ResearchNode;
  state: Map<string, NodeState>;
  locale: Locale;
  /** Opened from a link to this puzzle while it is still locked. */
  lockedLink?: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const s = state.get(n.id)!;
  const blurb = nodeBlurb(n, locale);
  const missing = n.deps.filter((d) => state.get(d) !== "done").map((d) => nodeById(d)!);
  const frontier = s === "locked" ? unlockFrontier(n.id, state) : [];
  const way = frontier[0];
  const parts = (n.unlocks ?? []).map((k) => partLabel(locale, k, LIBRARY[k]?.name ?? k));
  const stars = s === "done" ? levelStars(n) : 0;
  const best = n.kind === "level" ? getProgress()[n.ref]?.best : undefined;
  const level = n.kind === "level" ? levelById(n.ref) : undefined;
  const copyLink = async () => {
    const url = `${location.origin}${location.pathname}${linkFor(n)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      prompt(homeText(locale, "copyPrompt"), url);
    }
  };
  return (
    <>
      <div className="cs-map-scrim" onClick={onClose} aria-hidden="true" />
      <aside className="cs-map-detail" role="dialog" aria-labelledby="map-detail-title" data-state={s}>
        <div className="cs-map-detail-head">
          <span className="cs-map-node-icon" aria-hidden="true">
            {KIND_ICON[n.kind]({ size: 18 })}
          </span>
          <span className="cs-map-detail-kind">
            {nodeKind(n, locale)} · {mapText(locale, s === "available" ? "ready" : s)}
          </span>
          <button className="cs-map-icon-btn" onClick={onClose} aria-label={mapText(locale, "close")} autoFocus>
            <I.x size={16} />
          </button>
        </div>
        <h2 id="map-detail-title">{nodeTitle(n, locale)}</h2>
        {lockedLink && s === "locked" && (
          <div className="cs-map-locked-link" role="status">
            <I.lock size={15} aria-hidden="true" />
            <span>
              <b>{mapText(locale, "lockedLink")}</b>
              {mapText(locale, "lockedLinkBody")}
            </span>
          </div>
        )}
        {blurb && <p className="cs-map-detail-blurb">{blurb}</p>}
        {stars > 0 && (
          <div className="cs-map-detail-score">
            <Stars n={stars} />
            <span>
              {best !== undefined && mapText(locale, "best", { value: scoreValue(locale, n, best) })}
              {level && stars < 3 && ` · ${mapText(locale, "target", { value: scoreValue(locale, n, level.par) })}`}
            </span>
          </div>
        )}
        {parts.length > 0 && (
          <div className="cs-map-detail-block">
            <h3>{mapText(locale, "unlocks")}</h3>
            <div className="cs-map-detail-chips">
              {parts.map((p) => (
                <span key={p} className="cs-map-part">
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}
        {s === "locked" && missing.length > 0 && (
          <div className="cs-map-detail-block">
            <h3>{mapText(locale, "needs")}</h3>
            <ul className="cs-map-needs">
              {missing.map((d) => (
                <li key={d.id}>
                  <button onClick={() => onPick(d.id)}>
                    {KIND_ICON[d.kind]({ size: 14 })}
                    <span>{nodeTitle(d, locale)}</span>
                    <small>{mapText(locale, state.get(d.id) === "available" ? "ready" : "locked")}</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="cs-map-detail-actions">
          {s !== "locked" && (
            <button className="cs-map-primary" onClick={() => goToNode(n)}>
              <I.play size={15} />
              {mapText(locale, s === "done" && n.kind === "level" ? "playAgain" : ACTION[n.kind])}
            </button>
          )}
          {s === "locked" && way && (
            <button className="cs-map-primary" onClick={() => goToNode(way)}>
              <I.play size={15} />
              <span className="cs-map-primary-text">
                {nodeKind(way, locale)} · {nodeTitle(way, locale)}
              </span>
            </button>
          )}
          {(n.kind === "level" || n.kind === "topic" || n.kind === "program") && (
            <button className="cs-map-secondary" onClick={() => void copyLink()}>
              {copied ? <I.check size={15} /> : <I.share size={15} />}
              {mapText(locale, copied ? "copied" : "copyLink")}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

/** The factory floats over the map as a pill; it is marked when an upgrade is affordable. */
function FactoryDock() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const [open, setOpen] = useState(false);
  useStore(factory, (f) => f.upgrades.length);
  const ready = UPGRADES.filter((u) => upgradeState(u) === "ready").length;
  return (
    <div className="cs-map-factory" data-open={open || undefined}>
      {open && <FactoryCard />}
      <button className="cs-map-factory-pill" data-ready={ready > 0 || undefined} onClick={() => setOpen(!open)} aria-expanded={open}>
        <I.factory size={16} />
        {t("fac.title")}
        {ready > 0 && <span className="cs-map-factory-badge">{ready}</span>}
        <small>{mapText(locale, "factoryRate", { n: lineRate().toFixed(1) })}</small>
      </button>
    </div>
  );
}

/** Personal bests per workshop order, in plain words. */
function Records({ locale }: { locale: Locale }) {
  const recs = readRecords();
  const done = ORDERS.filter((o) => recs[o.id]);
  if (!done.length) return null;
  return (
    <section className="cs-map-records" aria-labelledby="map-records-title">
      <h2 id="map-records-title">{mapText(locale, "recordsTitle")}</h2>
      <p>{mapText(locale, "recordsSub")}</p>
      <ul>
        {done.map((o) => {
          const r = recs[o.id]!;
          return (
            <li key={o.id}>
              <code>{o.symbol}</code>
              <b>{tx(o.title, locale)}</b>
              <span>
                {mapText(locale, "recordGates", { n: r.gatesPerLane })} ·{" "}
                {mapText(locale, "recordDelay", { n: r.critical })}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
