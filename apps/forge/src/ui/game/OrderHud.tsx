import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { layoutLength } from "../../layoutStyle";
import { tx } from "../../i18n";
import { ORDERS, readHub } from "../../game/hub";
import { factory } from "../../game/factory";
import { laneCost, outId } from "../../game/hubsim";
import { hubLive } from "../../game/hubLive";
import { objectives, useResearchVersion } from "../../game/research";
import { goToNode } from "../Objectives";
import { editor, undo } from "../../state/editor";
import { useStore } from "../../state/store";
import { blueprintFor } from "../../game/blueprints";
import { workshopWidthIssues } from "../../game/hubRepair";
import { unlockedParts } from "../../game/research";
import type { Project } from "../../model/types";
import {
  canAutoBuild,
  checkCurrentProductionLine,
  currentOrder,
  hubGhostStore,
  hubLanes,
  isRetool,
  productionCheckStore,
  repairWorkshop,
  type WorkshopRepair,
} from "../Hub";
import { orderHudText, type OrderHudCopyKey } from "./orderHudCopy";
import "./orderHud.css";
import { I } from "../icons";
import { useT } from "../useT";

/**
 * The big, glanceable order at the top of the Workshop (Shapez' hub goal).
 * It reads the running hub's live state (src/game/hubLive.ts); the HubPanel runs the factory.
 */
export function OrderHud({ dockOpen, onToggleDock }: { dockOpen: boolean; onToggleDock: () => void }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const running = useStore(editor, (s) => s.running);
  const project = useStore(editor, (s) => s.project);
  const rv = useResearchVersion();
  const fkey = useStore(factory, (f) => `${f.endless}|${f.retool}|${f.upgrades.length}`);
  const [hub, setHub] = useState(readHub);
  const order = useMemo(() => currentOrder(), [hub.completed.length, rv, fkey]);
  const lanes = useMemo(() => hubLanes(), [hub.completed.length, fkey]);
  const nextGoal = useMemo(() => objectives(1)[0], [rv, hub.completed.length]);
  const live = useStore(hubLive, (s) => s);
  const checking = useStore(productionCheckStore, (s) => s.busy);
  // completions change which order is active; refresh saved progress when the hub ticks
  useEffect(() => {
    const h = readHub();
    setHub((prev) => (prev.completed.length === h.completed.length ? prev : h));
  }, [live.seq]);

  const main = project.circuits[project.main];
  const linked = Array.from({ length: lanes }, (_, l) => !!order && !!main && order.outputs.every((io) => main.wires.some((w) => w.to.part === outId(l, io.label))));
  // The slowest connected lane sets the factory's pace: show it, so improving it is tempting, never required.
  const slowest = useMemo(() => {
    let worst: { lane: number; steps: number } | null = null;
    for (let l = 0; l < lanes; l++) {
      if (!main?.wires.some((w) => w.to.part.startsWith(`hub_o${l}_`))) continue;
      const steps = laneCost(project, l).critical;
      if (!worst || steps > worst.steps) worst = { lane: l, steps };
    }
    return worst;
  }, [project, lanes, main]);

  // Lanes wired for an older order (e.g. 4-bit supply into 1-bit gates): explain once, fix in one click.
  const widths = useMemo(() => (order ? workshopWidthIssues(project, lanes) : null), [order, project, lanes]);
  const bp = useMemo(() => (order ? blueprintFor(order, project, unlockedParts()) : null), [order, project, rv]);
  const showGhost = useStore(hubGhostStore, (s) => s.show);
  const [repaired, setRepaired] = useState<{ text: string; project: Project } | null>(null);
  const say = (key: OrderHudCopyKey, vars?: Record<string, string | number>) => orderHudText(locale, key, vars);

  if (!order)
    return (
      <section className="gm-order cs-order cs-order-idle" aria-label={t("research.next")}>
        <span className="cs-order-sym" aria-hidden>
          <I.factory size={22} />
        </span>
        <div className="cs-order-body">
          <p className="cs-order-eyebrow">{t("game.nothingToDo")}</p>
          {/* never a dead end: the next thing to do, one click away */}
          {nextGoal ? (
            <button type="button" className="cs-order-next" onClick={() => goToNode(nextGoal)}>
              {tx(nextGoal.title, locale)} <I.arrowRight size={14} aria-hidden />
            </button>
          ) : (
            <h2 className="cs-order-title">{hub.completed.length >= ORDERS.length ? t("gm.allDone") : t("gm.noOrder")}</h2>
          )}
        </div>
        <DockToggle open={dockOpen} onClick={onToggleDock} />
      </section>
    );

  const isLive = live.orderId === order.id;
  const rate = running && isLive ? live.rate : 0;
  const delivered = isLive ? live.progress : Math.min(order.amount, hub.delivered[order.id] ?? 0);
  const pct = Math.min(100, Math.round((delivered / order.amount) * 100));
  const idx = ORDERS.indexOf(order);
  const label = order.id.startsWith("endless-")
    ? t("fac.endless", { n: order.id.slice(8) })
    : isRetool(order) || idx < 0
      ? t("fac.retool")
      : `${t("hub.order")} ${idx + 1}`;
  const flowing = running && rate > 0.05;
  const title = tx(order.title, locale);
  const flow = `${order.inputs.map((i) => i.label).join(", ")} → ${order.outputs.map((o) => o.label).join(", ")}`;
  const signature = (ios: { label: string; bits: number }[]) => ios.map((io) => (io.bits > 1 ? `${io.label}[${io.bits}]` : io.label)).join(" ");
  const statusOf = (l: number) => (running && isLive ? live.status[l] : undefined);
  const okLanes = linked.filter((_, l) => statusOf(l) === "ok").length;
  const fix = widths && widths.issues.length > 0 && widths.typical ? widths : null;
  const rebuildable = canAutoBuild(order, bp);
  const runRepair = (mode: WorkshopRepair) => {
    const done = repairWorkshop(mode, order, lanes);
    if (!done) return;
    const text = mode === "wires" ? say("fixedWires", { count: done.wires }) : say(mode === "rebuild" ? "fixedRebuilt" : "fixedCleared", { n: done.lanes });
    setRepaired({ text, project: editor.get().project });
    // After clearing, the blueprint ghost shows what goes where.
    if (mode === "clear" && bp) hubGhostStore.set({ show: true });
  };
  const step = nextStep();

  function nextStep(): { text: string; tone: "build" | "fix" | "ok" | "wait"; action?: { label: string; run: () => void } } | null {
    if (fix || pct >= 100) return null;
    if (!running) return { text: say("stepPaused"), tone: "wait" };
    const why = { label: say("stepWhy"), run: () => !dockOpen && onToggleDock() };
    const big = linked.findIndex((_, l) => statusOf(l) === "big");
    if (big >= 0) return { text: say("stepTooBig", { n: big + 1 }), tone: "fix", action: why };
    const bad = linked.findIndex((_, l) => statusOf(l) === "bad");
    if (bad >= 0 && okLanes === 0) return { text: say("stepWrong", { n: bad + 1 }), tone: "fix", action: why };
    if (okLanes === 0) {
      if (linked.some((_, l) => statusOf(l) === "warm")) return { text: say("stepSettling"), tone: "wait" };
      const free = linked.findIndex((on) => !on);
      if (free < 0) return null;
      return {
        text: say("stepBuild", { inputs: order!.inputs.map((io) => io.label).join(", "), outputs: order!.outputs.map((io) => io.label).join(", "), n: free + 1 }),
        tone: "build",
        action: bp ? { label: showGhost ? say("hideGhost") : say("showMe"), run: () => hubGhostStore.set({ show: !showGhost }) } : undefined,
      };
    }
    if (okLanes < lanes) return { text: say("stepScale", { ok: okLanes, total: lanes }), tone: "build" };
    return { text: say("stepAll", { left: Math.max(0, order!.amount - delivered).toLocaleString() }), tone: "ok" };
  }

  return (
    <section className={`gm-order cs-order${flowing ? " flowing" : ""}${pct >= 100 ? " done" : ""}`} aria-label={`${label}: ${title}`}>
      <span className={`cs-order-sym${order.symbol.length > 3 ? " long" : ""}${order.symbol.length > 6 ? " xlong" : ""}`} title={flow}>
        {order.symbol}
      </span>
      <div className="cs-order-body">
        <p className="cs-order-eyebrow">
          {label} · {t("game.deliver", { n: order.amount.toLocaleString() })}
        </p>
        <h2 className="cs-order-title">{title}</h2>
        <p className="cs-order-io" aria-label={flow}>
          {signature(order.inputs)} <span aria-hidden>→</span> {signature(order.outputs)}
        </p>
        <div
          className="cs-order-progress"
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={order.amount}
          aria-valuenow={delivered}
          aria-valuetext={t("game.delivered", { n: delivered.toLocaleString(), total: order.amount.toLocaleString() })}
        >
          <span className="cs-order-track">
            <i className="forge-layout-width" style={({ "--forge-layout-width": layoutLength(`${pct}%`) } as CSSProperties)} />
          </span>
          <span className="cs-order-count">
            {delivered.toLocaleString()} <em>/ {order.amount.toLocaleString()}</em>
          </span>
        </div>
        <div className="cs-order-stats">
          <span className={`cs-order-rate${flowing ? " live" : ""}`} title={t("gm.rate")}>
            {t("game.rate", { n: rate.toFixed(1) })}
          </span>
          <span className="cs-order-lanes" title={t("gm.lanesTip", { n: linked.filter(Boolean).length, total: lanes })}>
            {linked.map((on, l) => {
              const st = statusOf(l);
              const cls = st === "ok" ? "ok" : st === "bad" || st === "big" ? "bad" : st === "warm" ? "warm" : on ? "wired" : "";
              return <i key={l} className={cls} aria-hidden />;
            })}
            <em>{say("lanes", { ok: okLanes, total: lanes })}</em>
          </span>
          {dockOpen && slowest && (
            <span className="cs-order-slow" title={t("game.slowestTip")}>
              {t("game.slowest", { l: slowest.lane + 1, steps: slowest.steps === 1 ? t("game.stepsOne") : t("game.stepsMany", { n: slowest.steps }) })}
            </span>
          )}
        </div>
      </div>
      {!order.id.startsWith("endless-") && !isRetool(order) && (
        <button
          type="button"
          className="cs-order-check"
          aria-label={t("hub.checkLine")}
          aria-busy={checking}
          title={t("hub.checkLineHelp")}
          disabled={checking || !linked.some(Boolean)}
          onClick={() => checkCurrentProductionLine()}
        >
          {checking ? t("hub.checkingLine") : t("hub.checkShort")}
        </button>
      )}
      <DockToggle open={dockOpen} onClick={onToggleDock} alert={running && isLive && live.status.some((x) => x === "bad" || x === "big")} />
      {fix && (
        <div className="cs-order-fix" role="alert">
          <p className="cs-order-fix-title">
            <span className="cs-order-fix-pill" aria-hidden>
              {fix.typical!.from} → {fix.typical!.to}
            </span>
            {say("fixTitle")}
          </p>
          <p className="cs-order-fix-body">{say("fixBody", { count: fix.issues.length, from: fix.typical!.from, to: fix.typical!.to })}</p>
          <div className="cs-order-fix-actions">
            {rebuildable && fix.lanes.length > 0 ? (
              <button type="button" className="cs-order-fix-primary" title={say("fixRebuildHelp")} onClick={() => runRepair("rebuild")}>
                {say("fixRebuild", { n: fix.lanes.length })}
              </button>
            ) : (
              fix.lanes.length > 0 && (
                <button type="button" className="cs-order-fix-primary" title={say("fixClearHelp")} onClick={() => runRepair("clear")}>
                  {say("fixClear")}
                </button>
              )
            )}
            <button type="button" className="cs-order-fix-secondary" title={say("fixWiresHelp")} onClick={() => runRepair("wires")}>
              {say("fixWires", { count: fix.issues.length })}
            </button>
          </div>
          <p className="cs-order-fix-note">{say("fixUndoable")}</p>
        </div>
      )}
      {!fix && repaired && repaired.project === project && (
        <div className="cs-order-step ok" role="status">
          <I.check size={14} aria-hidden />
          <span>{repaired.text}</span>
          <button type="button" className="cs-order-step-action" onClick={() => { undo(); setRepaired(null); }}>
            {say("undo")}
          </button>
        </div>
      )}
      {step && (
        <div className={`cs-order-step ${step.tone}`} role="status">
          <span className="cs-order-step-dot" aria-hidden />
          <span>{step.text}</span>
          {step.action && (
            <button type="button" className="cs-order-step-action" onClick={step.action.run}>
              {step.action.label}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function DockToggle({ open, onClick, alert = false }: { open: boolean; onClick: () => void; alert?: boolean }) {
  const t = useT();
  return (
    <button type="button" className={`cs-order-more${open ? " on" : ""}`} title={open ? t("gm.hideDetails") : t("gm.showDetails")} aria-label={open ? t("gm.hideDetails") : t("gm.showDetails")} aria-expanded={open} onClick={onClick}>
      <I.chevronDown size={18} aria-hidden />
      {alert && !open && <span className="cs-order-alert" aria-hidden>!</span>}
    </button>
  );
}
