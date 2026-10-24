import { useMemo } from "react";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { goToNode } from "../ui/Objectives";
import type { NodeState } from "../game/research";
import { tx } from "../i18n";
import { I } from "../ui/icons";
import { assemble } from "./asm";
import { FrontPanel } from "./FrontPanel";
import { roadTo } from "./machine";
import { programUi } from "./programCopy";
import { useMachine } from "./useMachine";

/** The program the closed screen runs for you: small, loops, and writes something you can see. */
const DEMO = `      IN(R0)
loop: OUT(R0)
      ADDC(R0, -1, R0)
      BNE(R0, loop)
      HALT()`;
const DEMO_IN = [3];
const DEMO_OUT = [3, 2, 1];

/**
 * Before the first program opens: what this screen is, a real Mini-Beta you can step right now,
 * why it is closed, and the one thing to do next (one click).
 */
export function CpuIntro({ gateId, state }: { gateId: string; state: Map<string, NodeState> }) {
  const locale = useStore(editor, (s) => s.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) => programUi(locale, key, vars);
  const prog = useMemo(() => assemble(DEMO), []);
  const run = useMachine(prog.words, prog.lines, DEMO, DEMO_IN, locale, "demo");
  const road = roadTo(gateId, state);
  const lines = DEMO.split("\n");
  const pcLine = run.m && !run.m.halted ? prog.lines[run.m.pc] : run.m ? undefined : 1;
  const done = road.total - road.left;

  return (
    <div className="cs-cpu-intro">
      <div className="cs-cpu-intro-text">
        <small className="cs-programs-eyebrow">{u("title")}</small>
        <h1 className="cs-kit-title">{u("heroTitle")}</h1>
        <p className="cs-cpu-intro-lead">{u("heroLead")}</p>
        <p className="cs-cpu-intro-later">
          <I.chip size={16} aria-hidden="true" />
          <span>{u("heroLater")}</span>
        </p>

        <div className="cs-cpu-gate">
          <div className="cs-cpu-gate-head">
            <span className="cs-cpu-gate-icon" aria-hidden="true">
              <I.lock size={14} />
            </span>
            <b>{road.gate ? u("heroLocked", { title: tx(road.gate.title, locale) }) : u("lockedTitle")}</b>
          </div>
          {road.total > 0 && (
            <>
              <progress className="cs-kit-meter" max={road.total} value={done} />
              <small>{u("heroPath", { done, total: road.total })}</small>
            </>
          )}
          <div className="cs-cpu-gate-actions">
            {road.next && (
              <button type="button" className="cs-cpu-btn" data-variant="primary" onClick={() => goToNode(road.next!)}>
                {u("heroNext", { title: tx(road.next.title, locale) })}
                <I.arrowRight size={16} />
              </button>
            )}
            <button type="button" className="cs-cpu-btn" data-variant="ghost" onClick={() => editor.set({ screen: "research" })}>
              <I.map size={16} /> {u("heroMap")}
            </button>
          </div>
        </div>
      </div>

      <div className="cs-cpu-intro-demo" aria-label={u("previewTitle")}>
        <div className="cs-cpu-demo-head">
          <b>{u("previewTitle")}</b>
          <div className="cs-cpu-transport">
            <button type="button" className="cs-cpu-btn" onClick={run.step}>
              {run.m?.halted ? <I.reset size={16} /> : <I.step size={16} />} {run.m?.halted ? u("startOver") : u("step")}
            </button>
            <button type="button" className="cs-cpu-btn" data-variant="ghost" onClick={run.play} aria-pressed={run.playing}>
              {run.playing ? <I.pause size={16} /> : <I.play size={16} />} {run.playing ? u("pause") : u("run")}
            </button>
          </div>
        </div>
        <div className="cs-cpu-demo-body">
          <ol className="cs-cpu-listing" aria-label={u("code")}>
            {lines.map((l, i) => (
              <li key={i} data-pc={pcLine === i + 1 || undefined}>
                <span className="cs-cpu-listing-n">{i + 1}</span>
                <code>{l}</code>
              </li>
            ))}
          </ol>
          <FrontPanel m={run.m} last={run.last} inputs={DEMO_IN} expect={DEMO_OUT} idle={u("previewHint")} />
        </div>
      </div>
    </div>
  );
}
