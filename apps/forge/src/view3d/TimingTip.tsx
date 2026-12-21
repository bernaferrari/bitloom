import type { Locale } from "../i18n";
import { formatPs, type TimingRole } from "../sim/timing";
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
  const { ownPs, readyPs, role, chain } = timing;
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
  const steps = chain.filter(step => step.ownPs > 0);
  return <div className="cs-timing-tip">
    <p className="cs-timing-lead"><b>{timingText(locale, "estimate", { t: formatPs(readyPs) })}</b></p>
    {!output && <p className="cs-timing-ready">{timingText(locale, "contribution", { own: formatPs(ownPs), upstream: formatPs(Math.max(0, readyPs - ownPs)) })}</p>}
    {steps.length > 1 && <p className="cs-timing-waits">{steps.map(step => `${step.name} (${formatPs(step.ownPs)})`).join(" → ")}</p>}
    {timing.onSlowestPath && steps.length > 1 && <p className="cs-timing-slowest">{timingText(locale, "slowest")}</p>}
    <p className="cs-timing-note">{timingText(locale, "model")}</p>
  </div>;
}
