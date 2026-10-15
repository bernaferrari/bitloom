import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHAPTERS, levelById } from "../game/levels";
import { tx } from "../i18n";
import { LIBRARY } from "../model/library";
import { NODES, nodeById, researchProgress, type ResearchNode } from "../game/research";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { partLabel } from "../i18n";
import { I, Logo } from "./icons";
import { LocalePicker } from "./LocalePicker";
import { NextObjective, goToNode, openWorkshop, useResearch } from "./Objectives";
import { useT } from "./useT";
import { designScore, readRecords } from "./Hub";
import { ORDERS, readHub } from "../game/hub";
import { FactoryCard } from "./Factory";
import { UPGRADES, factory, lineRate, upgradeState } from "../game/factory";

const COL = 210;
const ROW = 96;
/** Room above the nodes for the chapter landmarks. */
const TOP = 64;
/** Extra room when chapter labels have to stack. */
const LABEL_ROW = 26;
const W = 176;
const H = 70;

export function Research() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const { state, objectives } = useResearch();
  const [hover, setHover] = useState<string | null>(null);
  const prog = researchProgress();

  const layout = useMemo(() => {
    // chapter landmarks: each chapter starts at the column of its earliest level
    const chapters: { name: string; x: number }[] = [];
    const names = CHAPTERS[locale] ?? CHAPTERS.en;
    names.forEach((name, c) => {
      const tiersOf = NODES.filter(
        (n) => n.kind === "level" && levelById(n.ref)?.chapter === c,
      ).map((n) => n.tier);
      if (tiersOf.length) chapters.push({ name, x: 40 + Math.min(...tiersOf) * COL - 14 });
    });
    chapters.sort((a, b) => a.x - b.x);
    // chapters that start in the same column would print on top of each other: stack them
    const placed: { x: number; row: number }[] = [];
    for (const c of chapters) {
      let row = 0;
      while (placed.some((p) => p.row === row && Math.abs(p.x - c.x) < 190)) row++;
      placed.push({ x: c.x, row });
      (c as { row?: number }).row = row;
    }
    const top =
      TOP + Math.max(0, ...chapters.map((c) => (c as { row?: number }).row ?? 0)) * LABEL_ROW;
    const byTier = new Map<number, ResearchNode[]>();
    for (const n of NODES) byTier.set(n.tier, [...(byTier.get(n.tier) ?? []), n]);
    const pos = new Map<string, { x: number; y: number }>();
    let maxRows = 0;
    for (const [tier, list] of byTier) {
      // keep each node near the average height of its parents to reduce crossings
      const ordered = [...list].sort((a, b) => avgY(a) - avgY(b));
      ordered.forEach((n, i) => pos.set(n.id, { x: 40 + tier * COL, y: top + i * ROW }));
      maxRows = Math.max(maxRows, list.length);
    }
    function avgY(n: ResearchNode) {
      const ys = n.deps.map((d) => pos.get(d)?.y ?? 0);
      return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
    }
    const tiers = Math.max(...NODES.map((n) => n.tier)) + 1;
    return { pos, chapters, width: 80 + tiers * COL, height: top + 40 + maxRows * ROW };
  }, [locale]);

  // open on the frontier: the next objective is centred, not the very first node
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const first = objectives[0] && layout.pos.get(objectives[0].id);
    const el = scroller.current;
    if (!first || !el) return;
    el.scrollTo({
      left: Math.max(0, first.x - el.clientWidth / 2 + W / 2),
      top: Math.max(0, first.y - el.clientHeight / 2 + H / 2),
    });
    // only on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const objIds = new Set(objectives.map((o) => o.id));
  const highlight = hover ? new Set([hover, ...(nodeById(hover)?.deps ?? [])]) : null;

  return (
    <div className="research">
      <header className="course-top">
        <button className="brand" onClick={() => editor.set({ screen: "home" })}>
          <Logo />
          <span className="wordmark">Forge</span>
        </button>
        <span className="course-title">{t("research.tree")}</span>
        <div className="forge-right">
          <div className="prog-pill">
            <div className="bar">
              <i
                className={`${true && `${(prog.done / prog.total) * 100}%` != null ? " forge-layout-width" : ""}`}
                style={
                  {
                    "--forge-layout-width": layoutLength(`${(prog.done / prog.total) * 100}%`),
                  } as CSSProperties
                }
              />
            </div>
            {prog.done}/{prog.total}
          </div>
          <button className="btn sm" onClick={openWorkshop}>
            🏭 {t("research.workshop")}
          </button>
          <LocalePicker />
        </div>
      </header>
      <div className="rs-objectives">
        <span className="label">🎯 {t("research.objectives")}</span>
        {objectives.map((n) => (
          <button key={n.id} className="rs-obj" onClick={() => goToNode(n)}>
            <span>{n.icon}</span>
            <b>{tx(n.title, locale)}</b>
            <small>
              {t(
                `research.${n.kind === "level" ? "build" : n.kind === "topic" ? "learn" : n.kind}`,
              )}
            </small>
            <I.arrowRight size={13} />
          </button>
        ))}
        {!objectives.length && <span className="good">🏆 {t("research.allDone")}</span>}
      </div>
      <div className="rs-canvas scroll" ref={scroller}>
        <div
          className={`rs-world${true && layout.width != null ? " forge-layout-width" : ""}${true && layout.height != null ? " forge-layout-height" : ""}`}
          style={
            {
              "--forge-layout-width": layoutLength(layout.width),
              "--forge-layout-height": layoutLength(layout.height),
            } as CSSProperties
          }
        >
          {layout.chapters.map((c, i) => (
            <div
              key={c.name}
              className={`rs-chapter${true && c.x != null ? " forge-layout-left" : ""}${true && layout.height != null ? " forge-layout-height" : ""}`}
              style={
                {
                  "--forge-layout-left": layoutLength(c.x),
                  "--forge-layout-height": layoutLength(layout.height),
                  "--row": (c as { row?: number }).row ?? 0,
                } as CSSProperties
              }
            >
              <span>
                <i>{i + 1}</i> {c.name}
              </span>
            </div>
          ))}
          <svg width={layout.width} height={layout.height} className="rs-edges">
            {NODES.flatMap((n) =>
              n.deps.map((d) => {
                const a = layout.pos.get(d);
                const b = layout.pos.get(n.id);
                if (!a || !b) return null;
                const x1 = a.x + W;
                const y1 = a.y + H / 2;
                const x2 = b.x;
                const y2 = b.y + H / 2;
                const mx = (x1 + x2) / 2;
                const doneEdge = state.get(d) === "done";
                const hot = highlight?.has(n.id) && highlight.has(d);
                return (
                  <path
                    key={`${d}-${n.id}`}
                    d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
                    className={`rs-edge${doneEdge ? " done" : ""}${hot ? " hot" : ""}`}
                  />
                );
              }),
            )}
          </svg>
          {NODES.map((n) => {
            const p = layout.pos.get(n.id)!;
            const s = state.get(n.id)!;
            return (
              <button
                key={n.id}
                className={`${`rs-node ${s} k-${n.kind}${objIds.has(n.id) ? " objective" : ""}`}${true && p.x != null ? " forge-layout-left" : ""}${true && p.y != null ? " forge-layout-top" : ""}${true && W != null ? " forge-layout-width" : ""}${true && H != null ? " forge-layout-height" : ""}`}
                style={
                  {
                    "--forge-layout-left": layoutLength(p.x),
                    "--forge-layout-top": layoutLength(p.y),
                    "--forge-layout-width": layoutLength(W),
                    "--forge-layout-height": layoutLength(H),
                  } as CSSProperties
                }
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => s !== "locked" && goToNode(n)}
                title={
                  n.unlocks?.length
                    ? `${t("research.unlocks")}: ${n.unlocks.map((k) => partLabel(locale, k, LIBRARY[k]?.name ?? k)).join(", ")}`
                    : undefined
                }
              >
                <span className="rs-icon">{s === "locked" ? "🔒" : n.icon}</span>
                <span className="rs-text">
                  <small>
                    {t(
                      `research.${n.kind === "level" ? "build" : n.kind === "topic" ? "learn" : n.kind}`,
                    )}
                  </small>
                  <b>{tx(n.title, locale)}</b>
                  {n.unlocks?.length ? (
                    <em>
                      +{n.unlocks.length} {t("research.parts")}
                    </em>
                  ) : null}
                </span>
                {s === "done" && <span className="rs-check">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
      {readHub().completed.length > 0 && <FactoryDock />}
      <Records />
      <div className="rs-foot">
        <NextObjective />
      </div>
    </div>
  );
}

/** The factory floats over the tree as a pill; it glows when an upgrade is affordable. */
function FactoryDock() {
  const t = useT();
  const [open, setOpen] = useState(false);
  useStore(factory, (f) => f.upgrades.length);
  const ready = UPGRADES.filter((u) => upgradeState(u) === "ready").length;
  return (
    <div className={`rs-factory${open ? " open" : ""}`}>
      {open && <FactoryCard />}
      <button className={`rs-fac-pill${ready ? " ready" : ""}`} onClick={() => setOpen(!open)}>
        🏭 {t("fac.title")}
        {ready > 0 && <span className="fac-badge">{ready}</span>}
        <small>{lineRate().toFixed(1)}/s</small>
      </button>
    </div>
  );
}

/** Personal bests per hub order: area × delay, the number real chip teams fight over. */
function Records() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const recs = readRecords();
  const done = ORDERS.filter((o) => recs[o.id]);
  if (!done.length) return null;
  return (
    <div className="rs-records">
      <span className="label">🏅 {t("research.records")}</span>
      {done.map((o) => {
        const r = recs[o.id]!;
        return (
          <span
            key={o.id}
            className="rs-rec"
            title={`${r.gatesPerLane} ${t("hub.gatesLane")} × ${r.critical + 1}`}
          >
            <b>{o.symbol}</b> {tx(o.title, locale)} ·{" "}
            <code>
              {r.gatesPerLane}g · {r.critical}d
            </code>{" "}
            <em>{designScore(r.gatesPerLane, r.critical)}</em>
          </span>
        );
      })}
    </div>
  );
}
