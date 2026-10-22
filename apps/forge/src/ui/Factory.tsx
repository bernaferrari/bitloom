import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { useState } from "react";
import { tx } from "../i18n";
import { orderById, readHub, type Order } from "../game/hub";
import { UPGRADES, boost, buyUpgrade, endlessOrder, factory, lineRate, setRetool, stock, upgradeState } from "../game/factory";
import { editor, toast } from "../state/editor";
import { useStore } from "../state/store";
import { celebrate } from "./Overlays";
import { sfx } from "./sound";
import { useT } from "./useT";
import { I } from "./icons";

const RANK = { ready: 0, short: 1, locked: 2, owned: 3 } as const;

/** Order (product) behind a line id, including endless ones. */
export function productOf(id: string): Order | undefined {
  const m = id.match(/^endless-(\d+)$/);
  return m ? endlessOrder(Number(m[1])) : orderById(id);
}

/**
 * The factory card: your finished lines humming in the background, and the upgrade shop
 * their products pay for. Shapez's loop in one panel — build, it produces, spend, grow.
 */
export function FactoryCard({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const f = useStore(factory, (s) => s);
  const [tab, setTab] = useState<"lines" | "shop">("shop");
  // stock lives in hub progress; re-read whenever production or spending changes the factory
  void readHub();
  const lines = Object.entries(f.lines).sort((a, b) => b[1] - a[1]);
  const ready = UPGRADES.filter((u) => upgradeState(u) === "ready").length;

  return (
    <div className={`fac${compact ? " compact" : ""}`}>
      <div className="fac-tabs">
        <button className={tab === "shop" ? "on" : ""} onClick={() => setTab("shop")}>
          {t("fac.shop")}
          {ready > 0 && <span className="fac-badge">{ready}</span>}
        </button>
        <button className={tab === "lines" ? "on" : ""} onClick={() => setTab("lines")}>
          {t("fac.lines")} <small>{lines.length}</small>
        </button>
        {lines.length > 0 && <span className="fac-rate">{t("fac.bg", { n: lineRate().toFixed(1) })} · {boost() * 100}%</span>}
      </div>
      {tab === "lines" &&
        (lines.length ? (
          <div className="fac-lines">
            {lines.map(([id, rate]) => {
              const o = productOf(id);
              if (!o) return null;
              return (
                <div key={id} className={`fac-line${f.retool === id ? " retool" : ""}`}>
                  <span className="fac-sym">{o.symbol}</span>
                  <span className="fac-name">{tx(o.title, locale)}</span>
                  <span className={`fac-belt${(true) && (`${Math.max(0.3, 2 / Math.max(rate, 0.1))}s`) != null ? " forge-layout-animation-duration" : ''}`} style={({ "--forge-layout-animation-duration": `${Math.max(0.3, 2 / Math.max(rate, 0.1))}s` } as CSSProperties)} />
                  <code>{rate.toFixed(1)}/s</code>
                  <b className="fac-stock" title={t("fac.stock")}>{stock(id).toLocaleString()}</b>
                  {!id.startsWith("endless-") &&
                    (f.retool === id ? (
                      <button className="btn xs" onClick={() => setRetool(null)}>
                        ✕
                      </button>
                    ) : (
                      <button className="btn xs" title={`${t("fac.retool")} — ${t("fac.retoolHint", { n: 120 })}`} aria-label={t("fac.retool")} onClick={() => setRetool(id)}>
                        <I.rotate size={13} aria-hidden />
                      </button>
                    ))}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="w-note">{t("fac.noLines")}</p>
        ))}
      {tab === "shop" && (
        <div className="fac-shop">
          {[...UPGRADES].sort((a, b) => RANK[upgradeState(a)] - RANK[upgradeState(b)]).map((u) => {
            const st = upgradeState(u);
            if (st === "locked" && compact) return null;
            return (
              <div key={u.id} className={`fac-up ${st}`}>
                <span className="fac-up-icon">{st === "locked" ? <I.lock size={18} aria-hidden /> : <I.sparkle size={18} aria-hidden />}</span>
                <span className="fac-up-text">
                  <b>{tx(u.title, locale)}</b>
                  <small>{tx(u.what, locale)}</small>
                  <span className="fac-cost">
                    {Object.entries(u.cost).map(([p, n]) => {
                      const have = stock(p);
                      const o = productOf(p);
                      return (
                        <span key={p} className={have >= n || st === "owned" ? "ok" : ""} title={o ? tx(o.title, locale) : p}>
                          <i>{o?.symbol ?? p}</i>
                          <span className="fac-meter">
                            <span className={`${(true) && (`${Math.min(100, (have / n) * 100)}%`) != null ? " forge-layout-width" : ''}`} style={({ "--forge-layout-width": layoutLength(`${Math.min(100, (have / n) * 100)}%`) } as CSSProperties)} />
                          </span>
                          {st === "owned" ? n : `${Math.min(have, n)}/${n}`}
                        </span>
                      );
                    })}
                  </span>
                </span>
                {st === "owned" ? (
                  <span className="fac-owned"><I.check size={16} aria-label="✓" /></span>
                ) : (
                  <button
                    className={`btn sm${st === "ready" ? " primary" : ""}`}
                    disabled={st !== "ready"}
                    onClick={() => {
                      if (buyUpgrade(u.id)) {
                        sfx("unlock");
                        celebrate();
                        toast(`${u.icon} ${t("fac.bought")} ${tx(u.title, locale)}`, "ok");
                      } else sfx("fail");
                    }}
                  >
                    {st === "locked" ? t("fac.locked") : t("fac.buy")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
