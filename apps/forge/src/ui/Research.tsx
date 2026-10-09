import { useMemo, useState } from "react";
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
import { readStars } from "./OrderComplete";
import { UPGRADES, factory, lineRate, upgradeState } from "../game/factory";

const COL = 210;
const ROW = 96;
const W = 176;
const H = 70;

export function Research() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const { state, objectives } = useResearch();
  const [hover, setHover] = useState<string | null>(null);
  const prog = researchProgress();
  const stars = readStars();

  const layout = useMemo(() => {
    const byTier = new Map<number, ResearchNode[]>();
    for (const n of NODES) byTier.set(n.tier, [...(byTier.get(n.tier) ?? []), n]);
    const pos = new Map<string, { x: number; y: number }>();
    let maxRows = 0;
    for (const [tier, list] of byTier) {
      // keep each node near the average height of its parents to reduce crossings
      const ordered = [...list].sort((a, b) => avgY(a) - avgY(b));
      ordered.forEach((n, i) => pos.set(n.id, { x: 40 + tier * COL, y: 40 + i * ROW }));
      maxRows = Math.max(maxRows, list.length);
    }
    function avgY(n: ResearchNode) {
      const ys = n.deps.map((d) => pos.get(d)?.y ?? 0);
      return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
    }
    const tiers = Math.max(...NODES.map((n) => n.tier)) + 1;
    return { pos, width: 80 + tiers * COL, height: 80 + maxRows * ROW };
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
        <div className="right">
          <div className="prog-pill">
            <div className="bar">
              <i style={{ width: `${(prog.done / prog.total) * 100}%` }} />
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
            <small>{t(`research.${n.kind === "level" ? "build" : n.kind === "topic" ? "learn" : n.kind}`)}</small>
            <I.arrowRight size={13} />
          </button>
        ))}
        {!objectives.length && <span className="good">🏆 {t("research.allDone")}</span>}
      </div>
      <div className="rs-canvas scroll">
        <div className="rs-world" style={{ width: layout.width, height: layout.height }}>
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
                return <path key={`${d}-${n.id}`} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} className={`rs-edge${doneEdge ? " done" : ""}${hot ? " hot" : ""}`} />;
              }),
            )}
          </svg>
          {NODES.map((n) => {
            const p = layout.pos.get(n.id)!;
            const s = state.get(n.id)!;
            return (
              <button
                key={n.id}
                className={`rs-node ${s} k-${n.kind}${objIds.has(n.id) ? " objective" : ""}`}
                style={{ left: p.x, top: p.y, width: W, height: H }}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => s !== "locked" && goToNode(n)}
                title={n.unlocks?.length ? `${t("research.unlocks")}: ${n.unlocks.map((k) => partLabel(locale, k, LIBRARY[k]?.name ?? k)).join(", ")}` : undefined}
              >
                <span className="rs-icon">{s === "locked" ? "🔒" : n.icon}</span>
                <span className="rs-text">
                  <small>{t(`research.${n.kind === "level" ? "build" : n.kind === "topic" ? "learn" : n.kind}`)}</small>
                  <b>{tx(n.title, locale)}</b>
                  {n.unlocks?.length ? <em>+{n.unlocks.length} {t("research.parts")}</em> : null}
                </span>
                {s === "done" && <span className="rs-check">✓</span>}
                {n.kind === "order" && stars[n.ref] ? (
                  <span className="rs-stars" title={`${stars[n.ref]}/3`}>
                    {"★".repeat(stars[n.ref]!)}
                    <i>{"★".repeat(3 - stars[n.ref]!)}</i>
                  </span>
                ) : null}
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
          <span key={o.id} className="rs-rec" title={`${r.gatesPerLane} ${t("hub.gatesLane")} × ${r.critical + 1}`}>
            <b>{o.symbol}</b> {tx(o.title, locale)} · <code>{r.gatesPerLane}g · {r.critical}d</code> <em>{designScore(r.gatesPerLane, r.critical)}</em>
          </span>
        );
      })}
    </div>
  );
}
