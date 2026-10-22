import type { CSSProperties } from "react";
import type { Locale } from "../i18n";
import { layoutLength } from "../layoutStyle";
import { formatPs, lightDistance, type TimingRole } from "../sim/timing";
import { timingText } from "./timingCopy";
import "./timing3d.css";

export interface TipTiming {
  ownPs: number;
  readyPs: number;
  role: TimingRole;
  slowestPs: number;
  onSlowestPath: boolean;
  /** What it waits for, first cause first, ending with the part itself. */
  chain: { id: string; name: string; ownPs: number }[];
}

/**
 * The time story of one part: how long it takes, when its answer is ready, and a strip of the
 * chain it waits for, drawn to scale against the whole circuit's slowest moment.
 */
export function TimingTip({ timing, locale }: { timing: TipTiming; locale: Locale }) {
  const { ownPs, readyPs, role, slowestPs, chain } = timing;
  if (role === "memory")
    return (
      <div className="cs-timing-tip">
        <p className="cs-timing-lead">{timingText(locale, "tick", { t: formatPs(ownPs) })}</p>
        <p className="cs-timing-note">{timingText(locale, "scale")}</p>
      </div>
    );
  const output = role === "free" && readyPs > 0;
  if (role === "free" && !output)
    return (
      <div className="cs-timing-tip">
        <p className="cs-timing-lead">{timingText(locale, "instant")}</p>
      </div>
    );
  const steps = chain.filter((step) => step.ownPs > 0);
  const waits = chain.slice(0, -1).map((step) => step.name).filter(Boolean);
  return (
    <div className="cs-timing-tip">
      {!output && (
        <p className="cs-timing-lead">
          <b>{timingText(locale, "takes", { t: formatPs(ownPs) })}</b>
          {role === "chip" && <span> · {timingText(locale, "inside")}</span>}
        </p>
      )}
      {!output && <p className="cs-timing-fun">{timingText(locale, "light", { d: lightDistance(ownPs) })}</p>}
      <p className="cs-timing-ready">{timingText(locale, output ? "lights" : "ready", { t: formatPs(readyPs) })}</p>
      <div className="cs-timing-bar" role="img" aria-label={timingText(locale, output ? "lights" : "ready", { t: formatPs(readyPs) })}>
        {steps.map((step, i) => (
          <span
            key={step.id}
            className={`cs-timing-seg forge-layout-width${i === steps.length - 1 && !output ? " cs-timing-self" : ""}`}
            style={{ "--forge-layout-width": layoutLength(`${(step.ownPs / Math.max(1, slowestPs)) * 100}%`) } as CSSProperties}
            title={`${step.name} · ${formatPs(step.ownPs)}`}
          />
        ))}
      </div>
      <div className="cs-timing-scale">
        <span>0</span>
        <span>{formatPs(slowestPs)}</span>
      </div>
      {waits.length > 0 && (
        <p className="cs-timing-waits">
          {timingText(locale, "waits")}: {waits.join(" → ")}
        </p>
      )}
      {timing.onSlowestPath && <p className="cs-timing-slowest">{timingText(locale, "slowest")}</p>}
    </div>
  );
}
