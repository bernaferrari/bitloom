import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { tx } from "../../i18n";
import { ORDERS, readHub } from "../../game/hub";
import { factory } from "../../game/factory";
import { outId } from "../../game/hubsim";
import { hubLive } from "../../game/hubLive";
import { objectives, useResearchVersion } from "../../game/research";
import { goToNode } from "../Objectives";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { checkCurrentProductionLine, currentOrder, hubLanes, isRetool, productionCheckStore } from "../Hub";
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

  if (!order)
    return (
      <div className="gm-order gm-order-idle">
        <span className="gm-order-sym">🏭</span>
        <div className="gm-order-body">
          <small>{t("research.next")}</small>
          {/* never a dead end: the next thing to do, one click away */}
          {nextGoal ? (
            <button className="gm-order-next" onClick={() => goToNode(nextGoal)}>
              {nextGoal.icon} {tx(nextGoal.title, locale)} <I.arrowRight size={13} />
            </button>
          ) : (
            <b>{hub.completed.length >= ORDERS.length ? t("gm.allDone") : t("gm.noOrder")}</b>
          )}
        </div>
        <DockToggle open={dockOpen} onClick={onToggleDock} />
      </div>
    );

  const isLive = live.orderId === order.id;
  const rate = running && isLive ? live.rate : 0;
  const delivered = isLive ? live.progress : Math.min(order.amount, hub.delivered[order.id] ?? 0);
  const pct = Math.round((delivered / order.amount) * 100);
  const idx = ORDERS.indexOf(order);
  const label = order.id.startsWith("endless-") ? t("fac.endless", { n: order.id.slice(8) }) : `${t("hub.order")} ${idx + 1}`;
  const flowing = running && rate > 0.05;

  return (
    <div className={`gm-order${flowing ? " flowing" : ""}${pct >= 100 ? " done" : ""}`} style={({ "--pct": `${pct}%` } as CSSProperties)}>
      <span className={`gm-order-sym${order.symbol.length > 3 ? " long" : ""}${order.symbol.length > 6 ? " xlong" : ""}`} title={order.inputs.map((i) => i.label).join(", ") + " → " + order.outputs.map((o) => o.label).join(", ")}>
        <span>{order.symbol}</span>
      </span>
      <div className="gm-order-body">
        <div className="gm-order-head">
          <small>{label}</small>
          <b>{tx(order.title, locale)}</b>
        </div>
        <div className="gm-order-bar" role="progressbar" aria-label={tx(order.title, locale)} aria-valuemin={0} aria-valuemax={order.amount} aria-valuenow={delivered}>
          <i />
          <span>
            {delivered.toLocaleString()} <em>/ {order.amount.toLocaleString()}</em>
          </span>
        </div>
      </div>
      {!order.id.startsWith("endless-") && !isRetool(order) && <button className="btn go cs-order-check" aria-label={t("hub.checkLine")} aria-busy={checking} title={t("hub.checkLineHelp")} disabled={checking || !linked.some(Boolean)} onClick={() => checkCurrentProductionLine()}>{checking ? t("hub.checkingLine") : t("hub.checkShort")}</button>}
      {dockOpen && <div className="gm-order-stats">
        <span className="gm-rate tip" data-tip={t("gm.rate")}>
          <b>{rate.toFixed(1)}</b>
          <small>{t("gm.perSec")}</small>
        </span>
        <span className="gm-lanes tip" data-tip={t("gm.lanesTip", { n: linked.filter(Boolean).length, total: lanes })}>
          {linked.map((on, l) => {
            const st = running && isLive ? live.status[l] : undefined;
            const cls = st === "ok" ? "ok" : st === "bad" || st === "big" ? "bad" : st === "warm" ? "warm" : on ? "wired" : "";
            return <i key={l} className={cls} style={({ "--d": `${l * 90}ms` } as CSSProperties)} />;
          })}
        </span>
      </div>}
      <DockToggle open={dockOpen} onClick={onToggleDock} alert={running && isLive && live.status.some((x) => x === "bad" || x === "big")} />
    </div>
  );
}

function DockToggle({ open, onClick, alert = false }: { open: boolean; onClick: () => void; alert?: boolean }) {
  const t = useT();
  return (
    <button className={`gm-order-more tip${open ? " on" : ""}`} data-tip={open ? t("gm.hideDetails") : t("gm.showDetails")} aria-label={open ? t("gm.hideDetails") : t("gm.showDetails")} aria-expanded={open} onClick={onClick}>
      <I.chevronDown size={16} />
      {alert && !open && <span className="gm-alert">!</span>}
    </button>
  );
}
