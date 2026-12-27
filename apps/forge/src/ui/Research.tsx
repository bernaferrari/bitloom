import { layoutLength } from "../layoutStyle";
import type { CSSProperties, ReactNode, Ref } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { levelById } from "../game/levels";
import { machineChapters } from "../game/machineCampaign";
import { campaignSummary } from "./campaignSummary";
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
import { ChipTileArt } from "./PartsBar";
import { levelText } from "./game/levelCopy";
import { goToNode, useResearch } from "./Objectives";
import { useT } from "./useT";
import { readRecords } from "./Hub";
import { ORDERS, readHub } from "../game/hub";
import { FactoryCard } from "./Factory";
import { UPGRADES, factory, lineRate, upgradeState } from "../game/factory";
import { TOPICS } from "../course/syllabus";
import { homeText, kindLabel } from "./homeCopy";
import { mapText, type MapKey } from "./mapCopy";
import { NODE_SLOT } from "./mapLayout";
import {
  anchorOf,
  chapterStops,
  layoutMap,
  nextStep,
  nodeChapters,
  puzzleNumber,
  tallies,
  type ChapterStop,
  type MapItem,
  type MapLayout,
} from "./mapLayout";
import { puzzleCodeOf, puzzleSequence } from "../game/puzzleOrder";
import { programText } from "../cpu8/programCopy";
import "./researchMap.css";

const KIND_ICON: Record<ResearchNode["kind"], (p: { size?: number }) => ReactNode> = {
  level: (p) => <I.chip {...p} />,
  topic: (p) => <I.book {...p} />,
  milestone: (p) => <I.sparkle {...p} />,
  order: (p) => <I.factory {...p} />,
  program: (p) => <I.terminal {...p} />,
};

/** Puzzles solved the last time the map was open, so a newly solved one can fill its road once. */
const SEEN_KEY = "forge:map-seen";

/** A solved puzzle's best saved score (lower is better), or undefined. */
function levelBest(n: ResearchNode): number | undefined {
  if (n.kind !== "level") return undefined;
  const best = getProgress()[n.ref]?.best;
  return typeof best === "number" && best > 0 ? best : undefined;
}

const two = (n: number) => String(n).padStart(2, "0");

function scoreValue(locale: Locale, n: ResearchNode, value: number) {
  const level = levelById(n.ref);
  const kind = level ? scoreKind(level) : "gates";
  return mapText(locale, kind === "delay" ? "delay" : kind === "gates" ? "gates" : "score", { n: value });
}

/** "Puzzle 02.06": the puzzle's id (chapter.place). Other steps keep their kind. */
function nodeKind(n: ResearchNode, locale: Locale) {
  const code = n.kind === "level" ? puzzleCodeOf(n.ref) : "";
  return code ? mapText(locale, "puzzleN", { n: code }) : kindLabel(locale, n.kind);
}

function nodeTitle(n: ResearchNode, locale: Locale) {
  return n.kind === "program" ? programText(locale, n.ref, "title") || tx(n.title, locale) : tx(n.title, locale);
}

function stateWord(s: NodeState): MapKey {
  return s === "available" ? "ready" : s;
}

/** The newly solved puzzles since the map was last open; the first visit animates nothing. */
function useFreshlySolved(state: Map<string, NodeState>): Set<string> {
  const solved = useMemo(
    () => NODES.filter((n) => n.kind === "level" && state.get(n.id) === "done").map((n) => n.id),
    [state],
  );
  const [fresh] = useState(() => {
    try {
      const raw = localStorage.getItem(SEEN_KEY);
      if (raw === null) return new Set<string>();
      const seen = new Set<string>(JSON.parse(raw) as string[]);
      return new Set(solved.filter((id) => !seen.has(id)));
    } catch {
      return new Set<string>();
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify(solved));
    } catch {
      // private mode: the road simply does not animate
    }
  }, [solved]);
  return fresh;
}

export function Research() {
  const locale = useStore(editor, (s) => s.locale);
  const { state, objectives } = useResearch();
  // Puzzles are counted the same way as Home and Progress.
  const { done, total } = tallies(state).level;
  const campaign = useMemo(() => campaignSummary(locale, done, total), [locale, done, total]);
  const next = nextStep(state, objectives);
  const chapters = nodeChapters();
  const fresh = useFreshlySolved(state);
  // A link to a locked puzzle lands here with that puzzle open and what unlocks it.
  const [focus] = useState(() => {
    const f = mapFocus.get();
    if (f.node) mapFocus.set({ node: null, locked: false });
    return f;
  });
  const [selected, setSelected] = useState<string | null>(focus.node);
  const [overrides, setOverrides] = useState<Record<number, boolean>>({});
  const [unfolded, setUnfolded] = useState<Record<number, boolean>>(() => {
    const chapter = focus.node ? chapters.get(focus.node) : undefined;
    return chapter === undefined ? {} : { [chapter]: true };
  });
  const scroller = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = lane.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(280, Math.floor(el.clientWidth)));
    measure();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  const summaries = useMemo(
    () =>
      machineChapters(locale).map(({ title, goal }, i) => {
        const puzzles = tallies(state, i).level;
        const members = NODES.filter((n) => chapters.get(n.id) === i && n.kind === "level");
        const open = members.filter((n) => state.get(n.id) === "available").length;
        const status = puzzles.done === puzzles.total ? "done" : puzzles.done + open === 0 ? "locked" : "current";
        return { i, status, puzzles, title, goal } as const;
      }).filter((c) => c.puzzles.total > 0),
    [chapters, state, locale],
  );
  const focusChapter = focus.node ? chapters.get(focus.node) : undefined;
  const nextChapter = next ? chapters.get(next.id) : undefined;
  const home = focusChapter ?? nextChapter ?? summaries.find((c) => c.status === "current")?.i;
  const isOpen = (i: number) => overrides[i] ?? home === i;

  const stuck = useMemo(() => stuckChoices(state, next), [state, next]);
  const map = useMemo(() => {
    if (!width) return null;
    const stops = new Map<string, ChapterStop>();
    for (const c of summaries) for (const s of chapterStops(c.i)) stops.set(s.node.id, s);
    return layoutMap(
      width,
      summaries.map((c) => ({ index: c.i, expanded: overrides[c.i] ?? home === c.i })),
      {
        state: (id) => state.get(id) ?? "locked",
        quiet: (id) => quietStop(stops.get(id)!, state, next),
        stuckAfter: stuck.length && next ? next.id : undefined,
        showAllLocked: (c) => !!unfolded[c],
      },
    );
  }, [width, summaries, overrides, unfolded, home, state, next, stuck.length]);

  // Keep the summary visible when the next puzzle is already on screen.
  // For a deep link or a later chapter, bring the selected stop into view.
  const nextRef = useRef<HTMLButtonElement>(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    if (placed.current || !map) return;
    placed.current = true;
    const box = scroller.current;
    const target = box?.querySelector(".cs-map-stop[data-selected] .cs-map-dot") ?? nextRef.current;
    if (!box || !target) return;
    const r = target.getBoundingClientRect();
    if (r.bottom > window.innerHeight * 0.75)
      box.scrollTop = Math.max(0, box.scrollTop + r.top + r.height / 2 - window.innerHeight * 0.4);
  }, [map]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const sel = selected ? nodeById(selected) : undefined;
  const byChapter = new Map(summaries.map((c) => [c.i, c]));

  return (
    <div className="research cs-map">
      <AppHeader current="research" />
      <div className="cs-map-scroll cs-kit-paper" ref={scroller}>
        <div className="cs-map-inner">
          <section className="cs-map-hero" aria-labelledby="map-title">
            <div className="cs-map-hero-copy">
              <h1 id="map-title" className="cs-kit-title">{mapText(locale, "guidedMap")}</h1>
              <div className="cs-map-overall">
                <progress max={campaign.total} value={campaign.complete} aria-hidden="true" />
                <span>{campaign.solved}</span>
              </div>
            </div>
            {next ? (
              <button className="cs-map-play" onClick={() => goToNode(next)}>
                <span className="cs-map-play-text">
                  <small>
                    {mapText(locale, "upNext")} · {nodeKind(next, locale)}
                  </small>
                  <b>{nodeTitle(next, locale)}</b>
                </span>
                <I.arrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <p className="cs-map-alldone">{homeText(locale, "allSolved")}</p>
            )}
          </section>

          <div className="cs-map-lane" ref={lane}>
            {map && (
              <div
                className="cs-map-road forge-layout-height"
                data-mode={map.mode}
                style={{ "--forge-layout-height": layoutLength(map.height) } as CSSProperties}
              >
                <Road map={map} state={state} next={next} fresh={fresh} />
                <ol className="cs-map-items">
                  {map.items.map((item) =>
                    item.kind === "sign" ? (
                      <Signpost
                        key={`sign-${item.chapter}`}
                        item={item}
                        summary={byChapter.get(item.chapter)!}
                        side={map.mode === "band" ? item.x - NODE_SLOT.band - 8 : 0}
                        state={state}
                        locale={locale}
                        onToggle={() => setOverrides({ ...overrides, [item.chapter]: !isOpen(item.chapter) })}
                      />
                    ) : item.kind === "more" ? (
                      <MoreRow
                        key={`more-${item.chapter}`}
                        item={item}
                        locale={locale}
                        onOpen={() => setUnfolded({ ...unfolded, [item.chapter]: true })}
                      />
                    ) : item.kind === "stuck" ? (
                      <StuckRow key="stuck" item={item} choices={stuck} state={state} locale={locale} onSelect={setSelected} />
                    ) : (
                      <Stop
                        key={item.stop.node.id}
                        item={item}
                        mode={map.mode}
                        state={state}
                        next={next}
                        nextRef={nextRef}
                        selected={selected}
                        fresh={fresh.has(item.stop.node.id)}
                        locale={locale}
                        onSelect={setSelected}
                      />
                    ),
                  )}
                </ol>
              </div>
            )}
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

/**
 * "Stuck? Try one of these": only what the road beside Up next does not already show — the open
 * lesson nearest to where you are, and at most one open puzzle from another chapter.
 */
function stuckChoices(state: Map<string, NodeState>, next: ResearchNode | undefined): ResearchNode[] {
  if (!next || next.kind !== "level") return [];
  const chapters = nodeChapters();
  const here = puzzleNumber(next);
  const lesson = NODES.filter((n) => n.kind === "topic" && state.get(n.id) === "available")
    .map((n) => ({ n, at: puzzleNumber(nodeById(anchorOf(n.id)!)!) }))
    .sort((a, b) => Math.abs(here - a.at) - Math.abs(here - b.at))[0]?.n;
  const elsewhere = puzzleSequence()
    .map((s) => nodeById(s.id)!)
    .find((n) => state.get(n.id) === "available" && chapters.get(n.id) !== chapters.get(next.id));
  return [lesson, elsewhere].filter((n): n is ResearchNode => !!n);
}

/** The track: a hairline, dashed where it is still locked, green where it is solved, indigo to Up next. */
function Road({
  map,
  state,
  next,
  fresh,
}: {
  map: MapLayout;
  state: Map<string, NodeState>;
  next: ResearchNode | undefined;
  fresh: Set<string>;
}) {
  // A chapter's signpost counts as reached once the chapter has started.
  const reached = (id: string) => {
    if (!id.startsWith("sign:")) return state.get(id) === "done";
    const c = Number(id.slice(5));
    return c === 0 || NODES.some((n) => n.kind === "level" && nodeChapters().get(n.id) === c && state.get(n.id) !== "locked");
  };
  const lockedPoint = (id: string) =>
    id.startsWith("more:") ? true : id.startsWith("sign:") ? !reached(id) : state.get(id) === "locked";
  // Quiet only where both ends are still locked: the way on from an open puzzle stays a clear road.
  const locked = (s: { from: string; to: string }) => lockedPoint(s.from) && lockedPoint(s.to);
  return (
    <svg className="cs-map-road-svg" width={map.width} height={map.height} aria-hidden="true">
      {map.segments.map((s) => (
        <path
          key={`b${s.from}-${s.to}`}
          d={s.d}
          className="cs-map-road-base"
          data-locked={locked(s) || undefined}
          data-next={s.to === next?.id || undefined}
        />
      ))}
      {map.segments.map((s) =>
        reached(s.from) && reached(s.to) ? (
          <path key={`f${s.from}-${s.to}`} d={s.d} pathLength={1} className="cs-map-road-fill" data-fresh={fresh.has(s.to) || undefined} />
        ) : null,
      )}
    </svg>
  );
}

type SignItem = Extract<MapItem, { kind: "sign" }>;
type StopItem = Extract<MapItem, { kind: "stop" }>;
type StuckItem = Extract<MapItem, { kind: "stuck" }>;
type MoreItem = Extract<MapItem, { kind: "more" }>;

/** The rest of a long locked run, folded into one quiet row that unfolds on click. */
function MoreRow({ item, locale, onOpen }: { item: MoreItem; locale: Locale; onOpen: () => void }) {
  return (
    <li className="cs-map-more">
      <span
        className="cs-map-at cs-map-more-dot forge-layout-left forge-layout-top"
        style={{ "--forge-layout-left": layoutLength(item.x), "--forge-layout-top": layoutLength(item.y) } as CSSProperties}
        aria-hidden="true"
      >
      </span>
      <button
        className="cs-map-box cs-map-more-text forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
        style={
          {
            "--forge-layout-left": layoutLength(item.text.left),
            "--forge-layout-top": layoutLength(item.y - item.height / 2),
            "--forge-layout-width": layoutLength(item.text.width),
            "--forge-layout-height": layoutLength(item.height),
          } as CSSProperties
        }
        onClick={onOpen}
      >
        {mapText(locale, item.count === 1 ? (item.toEnd ? "morePuzzleChapter" : "moreLockedOne") : item.toEnd ? "morePuzzlesChapter" : "moreLocked", { n: item.count })}
        <I.chevronDown size={14} aria-hidden="true" />
      </button>
    </li>
  );
}

const CHIPS_SHOWN = 6;

/** The chips a chapter gives you, on the free side of the road: solid once built, faint until then. */
function ChapterChips({ chapter, width, y, state, locale }: { chapter: number; width: number; y: number; state: Map<string, NodeState>; locale: Locale }) {
  const chips = puzzleSequence().flatMap(({ id }) => {
    const node = nodeById(id);
    const unlock = node && nodeChapters().get(id) === chapter ? levelById(node.ref)?.unlock : undefined;
    return unlock ? [{ id, unlock, built: state.get(id) === "done" }] : [];
  });
  if (!chips.length) return null;
  const rest = chips.length - CHIPS_SHOWN;
  return (
    <span
      className="cs-map-box cs-map-chips forge-layout-left forge-layout-top forge-layout-width"
      role="img"
      aria-label={levelText(locale, "earns", { names: chips.map((c) => c.unlock.name).join(", ") })}
      style={{ "--forge-layout-left": layoutLength(0), "--forge-layout-top": layoutLength(y - 18), "--forge-layout-width": layoutLength(width) } as CSSProperties}
    >
      {chips.slice(0, CHIPS_SHOWN).map((c) => (
        <span key={c.id} className="cs-map-chip" data-built={c.built || undefined} title={c.unlock.name}>
          <ChipTileArt chip={c.unlock} />
        </span>
      ))}
      {rest > 0 && <small>+{rest}</small>}
    </span>
  );
}

/** A chapter's signpost on the road: its badge, title, goal and how far along you are. */
function Signpost({
  item,
  summary: c,
  side,
  state,
  locale,
  onToggle,
}: {
  item: SignItem;
  /** Free width left of the road, where the chapter's chips are shown; 0 on phones. */
  side: number;
  state: Map<string, NodeState>;
  summary: { i: number; title: string; goal: string; status: "done" | "locked" | "current"; puzzles: { done: number; total: number } };
  locale: Locale;
  onToggle: () => void;
}) {
  const countText = mapText(locale, c.puzzles.total === 1 ? "chapterOfOne" : "chapterOf", c.puzzles);
  return (
    <li className="cs-map-sign" data-state={c.status} data-expanded={item.expanded || undefined}>
      <span className="cs-map-at cs-map-sign-node forge-layout-left forge-layout-top" style={{ "--forge-layout-left": layoutLength(item.x), "--forge-layout-top": layoutLength(item.y) } as CSSProperties} aria-hidden="true">
        {c.status === "done" ? <I.check size={14} /> : two(c.i + 1)}
      </span>
      {side > 0 && <ChapterChips chapter={c.i} width={side} y={item.y} state={state} locale={locale} />}
      <button
        className="cs-map-box cs-map-sign-text forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
        style={
          {
            "--forge-layout-left": layoutLength(item.text.left),
            "--forge-layout-top": layoutLength(item.y - item.height / 2),
            "--forge-layout-width": layoutLength(item.text.width),
            "--forge-layout-height": layoutLength(item.height),
          } as CSSProperties
        }
        aria-expanded={item.expanded}
        onClick={onToggle}
      >
        <span className="cs-map-sign-copy">
          <small>
            {mapText(locale, "chapter", { n: two(c.i + 1) })}
          </small>
          <b>{c.title}</b>
          {item.expanded && <span className="cs-map-sign-goal">{c.goal}</span>}
          {item.expanded && (
            <span className="cs-map-sign-progress">
              <progress max={c.puzzles.total} value={c.puzzles.done} aria-hidden="true" />
              <span className="mono">
                {c.puzzles.done}/{c.puzzles.total}
              </span>
            </span>
          )}
        </span>
        {!item.expanded && (
          <span className="cs-map-sign-count mono" title={countText}>
            {c.puzzles.done}/{c.puzzles.total}
          </span>
        )}
        <span className="cs-map-sign-toggle" aria-hidden="true">
          <I.chevronDown size={16} />
        </span>
      </button>
    </li>
  );
}

function Stop({
  item,
  mode,
  state,
  next,
  nextRef,
  selected,
  fresh,
  locale,
  onSelect,
}: {
  item: StopItem;
  mode: MapLayout["mode"];
  state: Map<string, NodeState>;
  next: ResearchNode | undefined;
  nextRef: Ref<HTMLButtonElement>;
  selected: string | null;
  fresh: boolean;
  locale: Locale;
  onSelect: (id: string) => void;
}) {
  const n = item.stop.node;
  const s = state.get(n.id)!;
  const isNext = n.id === next?.id;
  const best = s === "done" ? levelBest(n) : undefined;
  const code = puzzleCodeOf(n.ref);
  const title = nodeTitle(n, locale);
  const tag = isNext ? mapText(locale, "upNext") : item.lane ? mapText(locale, "orTry") : null;
  const status =
    s === "done" ? (best !== undefined ? mapText(locale, "solvedIn", { value: scoreValue(locale, n, best) }) : mapText(locale, "done")) : s === "available" && !tag ? mapText(locale, "open") : null;
  const label = `${title}, ${nodeKind(n, locale)}, ${tag ?? mapText(locale, stateWord(s))}`;
  const { blockers, satellites } = item.lane ? { blockers: [], satellites: [] } : besideStop(item.stop, state, next);
  const max = mode === "band" ? 2 : 1;
  const room = Math.max(0, max - blockers.length);
  const shown = satellites.slice(0, room);
  const hidden = satellites.length - shown.length;
  const activate = () => (isNext ? goToNode(n) : onSelect(n.id));
  const chips = (blockers.length > 0 || shown.length > 0 || hidden > 0) && (
    <span className="cs-map-sats">
      {blockers.length > 0 && <span className="cs-map-sats-label">{mapText(locale, "needsFirst")}</span>}
      {blockers.map((b) => (
        <Satellite key={b.id} node={b} state={state} next={next} nextRef={nextRef} needed locale={locale} onSelect={onSelect} />
      ))}
      {shown.map((x) => (
        <Satellite key={x.id} node={x} state={state} next={next} nextRef={nextRef} locale={locale} onSelect={onSelect} />
      ))}
      {hidden > 0 && (
        <button className="cs-map-sat" data-more onClick={() => onSelect(n.id)}>
          {mapText(locale, "moreSteps", { n: hidden })}
        </button>
      )}
    </span>
  );
  return (
    <li
      className="cs-map-stop"
      data-state={s}
      data-next={isNext || undefined}
      data-lane={item.lane ? item.lane.index : undefined}
      data-quiet={item.quiet || undefined}
      data-selected={selected === n.id || undefined}
    >
      <button
        ref={isNext ? nextRef : undefined}
        className="cs-map-at cs-map-dot forge-layout-left forge-layout-top"
        style={{ "--forge-layout-left": layoutLength(item.x), "--forge-layout-top": layoutLength(item.y) } as CSSProperties}
        data-fresh={fresh || undefined}
        aria-label={label}
        onClick={activate}
      >
        {s !== "locked" && <span className="cs-map-code">{code}</span>}
      </button>
      <span
        className="cs-map-box cs-map-label forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
        style={
          {
            "--forge-layout-left": layoutLength(item.text.left),
            "--forge-layout-top": layoutLength(item.y - item.height / 2),
            "--forge-layout-width": layoutLength(item.text.width),
            "--forge-layout-height": layoutLength(item.height),
          } as CSSProperties
        }
      >
        <button className="cs-map-title" onClick={activate} tabIndex={-1} aria-hidden="true">
          {(tag || status) && (
            <small>
              {tag && <span className="cs-map-up">{tag}</span>}
              {status && <span>{status}</span>}
            </small>
          )}
          <b>
            {s === "locked" && <span className="cs-map-code">{code}</span>}
            {title}
          </b>
        </button>
        {isNext && (
          <button className="cs-map-go" onClick={activate} tabIndex={-1} aria-hidden="true">
            <I.play size={10} />
            {mapText(locale, "play")}
          </button>
        )}
        {!item.side && chips}
      </span>
      {item.side && chips && (
        <span
          className="cs-map-box cs-map-side forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
          style={
          {
            "--forge-layout-left": layoutLength(item.side.left),
            "--forge-layout-top": layoutLength(item.y - item.height / 2),
            "--forge-layout-width": layoutLength(item.side.width),
            "--forge-layout-height": layoutLength(item.height),
          } as CSSProperties
        }
        >
          {chips}
        </span>
      )}
    </li>
  );
}

/** A calm way out for a stuck player: the other open puzzles and the nearest lesson. */
function StuckRow({
  item,
  choices,
  state,
  locale,
  onSelect,
}: {
  item: StuckItem;
  choices: ResearchNode[];
  state: Map<string, NodeState>;
  locale: Locale;
  onSelect: (id: string) => void;
}) {
  return (
    <li
      className="cs-map-box cs-map-stuck forge-layout-left forge-layout-top forge-layout-width forge-layout-height"
      style={
          {
            "--forge-layout-left": layoutLength(item.text.left),
            "--forge-layout-top": layoutLength(item.y - item.height / 2),
            "--forge-layout-width": layoutLength(item.text.width),
            "--forge-layout-height": layoutLength(item.height),
          } as CSSProperties
        }
    >
      <span className="cs-map-stuck-label">{mapText(locale, "stuck")}</span>
      <span className="cs-map-stuck-chips">
        {choices.map((x) => (
          <button key={x.id} className="cs-map-sat" data-state={state.get(x.id)} onClick={() => goToNode(x)}>
            <span className="cs-map-sat-icon" aria-hidden="true">
              {x.kind === "level" ? <span className="cs-map-sat-num">{puzzleCodeOf(x.ref)}</span> : KIND_ICON[x.kind]({ size: 12 })}
            </span>
            <span className="cs-map-sat-text">{nodeTitle(x, locale)}</span>
          </button>
        ))}
      </span>
    </li>
  );
}

/** Lessons, goals and orders a locked puzzle is still waiting for, once its puzzles are done. */
function blockersOf(n: ResearchNode, state: Map<string, NodeState>): ResearchNode[] {
  if (state.get(n.id) !== "locked") return [];
  const deps = n.deps.map((d) => nodeById(d)!);
  if (deps.some((d) => d.kind === "level" && state.get(d.id) !== "done")) return [];
  return deps.filter((d) => d.kind !== "level" && state.get(d.id) !== "done");
}

/** Open things first, then what is still locked, then what is done. */
const SATELLITE_RANK: Record<NodeState, number> = { available: 0, locked: 1, done: 2 };

/** What shows beside a puzzle: the steps it still needs, then the steps it opens. */
function besideStop(stop: ChapterStop, state: Map<string, NodeState>, next: ResearchNode | undefined) {
  const locked = state.get(stop.node.id) === "locked";
  const blockers = blockersOf(stop.node, state);
  // A locked puzzle stays quiet: only what you can already do beside it (a CPU program) shows.
  const satellites = stop.satellites
    .filter((x) => !blockers.includes(x) && (!locked || state.get(x.id) !== "locked"))
    .sort((a, b) => (b.id === next?.id ? 1 : 0) - (a.id === next?.id ? 1 : 0) || SATELLITE_RANK[state.get(a.id)!] - SATELLITE_RANK[state.get(b.id)!]);
  return { blockers, satellites };
}

/** A locked puzzle with nothing beside it gets a short, quiet row. */
function quietStop(stop: ChapterStop, state: Map<string, NodeState>, next: ResearchNode | undefined) {
  if (state.get(stop.node.id) !== "locked") return false;
  const { blockers, satellites } = besideStop(stop, state, next);
  return blockers.length + satellites.length === 0;
}

/** A lesson, workshop goal, order or program, shown small beside the puzzle that opens it. */
function Satellite({
  node: x,
  state,
  next,
  nextRef,
  needed = false,
  locale,
  onSelect,
}: {
  node: ResearchNode;
  state: Map<string, NodeState>;
  next: ResearchNode | undefined;
  nextRef: Ref<HTMLButtonElement>;
  needed?: boolean;
  locale: Locale;
  onSelect: (id: string) => void;
}) {
  const s = state.get(x.id)!;
  const isNext = x.id === next?.id;
  const title = nodeTitle(x, locale);
  return (
    <button
      ref={isNext ? nextRef : undefined}
      className="cs-map-sat"
      data-state={s}
      data-next={isNext || undefined}
      data-needed={needed || undefined}
      aria-label={`${needed ? `${mapText(locale, "needsFirst")}: ` : ""}${title}, ${kindLabel(locale, x.kind)}, ${mapText(locale, stateWord(s))}`}
      onClick={() => (isNext ? goToNode(x) : onSelect(x.id))}
    >
      <span className="cs-map-sat-icon" aria-hidden="true">
        {s === "done" ? <I.check size={12} /> : KIND_ICON[x.kind]({ size: 12 })}
      </span>
      <span className="cs-map-sat-text">{title}</span>
    </button>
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
  const best = s === "done" ? levelBest(n) : undefined;
  const code = n.kind === "level" ? puzzleCodeOf(n.ref) : "";
  const level = n.kind === "level" ? levelById(n.ref) : undefined;
  // CPU program anchors can be prerequisites. They belong in the list of
  // required steps while locked, never in a list of rewards for solving it.
  const practice = level && s !== "locked" ? NODES.filter((x) => anchorOf(x.id) === n.id) : [];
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
          <span className="cs-map-node-icon" data-code={code ? true : undefined} aria-hidden="true">
            {code || KIND_ICON[n.kind]({ size: 16 })}
          </span>
          <span className="cs-map-detail-kind">
            {nodeKind(n, locale)} · {mapText(locale, stateWord(s))}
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
        {best !== undefined && (
          <div className="cs-map-detail-score">
            <span>{mapText(locale, "best", { value: scoreValue(locale, n, best) })}</span>
            {level && <span>{mapText(locale, "target", { value: scoreValue(locale, n, level.par) })}</span>}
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
        {practice.length > 0 && (
          <div className="cs-map-detail-block">
            <h3>{mapText(locale, "practice")}</h3>
            <ul className="cs-map-needs">
              {practice.map((d) => (
                <li key={d.id}>
                  <button onClick={() => onPick(d.id)} data-state={state.get(d.id)}>
                    {state.get(d.id) === "done" ? <I.check size={14} /> : KIND_ICON[d.kind]({ size: 14 })}
                    <span>{nodeTitle(d, locale)}</span>
                    <small>{kindLabel(locale, d.kind)}</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {s === "locked" && missing.length > 0 && (
          <div className="cs-map-detail-block">
            <h3>{mapText(locale, level ? "courseNeeds" : "needs")}</h3>
            <ul className="cs-map-needs">
              {missing.map((d) => (
                <li key={d.id}>
                  <button onClick={() => onPick(d.id)}>
                    {KIND_ICON[d.kind]({ size: 14 })}
                    <span>
                      {d.kind === "level" && <span className="mono">{puzzleCodeOf(d.ref)} · </span>}
                      {nodeTitle(d, locale)}
                    </span>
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
              {mapText(locale, s === "done" && n.kind === "level" ? "playAgain" : ACTION[n.kind])}
            </button>
          )}
          {s === "locked" && way && (
            <button className="cs-map-primary" onClick={() => goToNode(way)}>
              <span className="cs-map-primary-text">
                {mapText(locale, "startWith", { title: nodeTitle(way, locale) })}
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
        {level && s === "locked" && (
          <a className="cs-map-console-link" href={`#/machine/${encodeURIComponent(level.id)}`}>
            {mapText(locale, "tryConsole", { code })}
            <I.arrowRight size={14} aria-hidden="true" />
          </a>
        )}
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
