import type { ReactNode } from "react";
import { useStore } from "../state/store";
import { editor } from "../state/editor";
import { programUi } from "./programCopy";
import { ZERO } from "./isa";
import type { MiniBeta } from "./sim";

/** What the last step did: its source line, its code and its effect in words. */
export interface LastStep {
  line?: number;
  code: string;
  effect: string;
  /** Register written (lights its tile for a moment). */
  reg?: number;
  /** Memory cell written. */
  addr?: number;
}

const BITS = [7, 6, 5, 4, 3, 2, 1, 0];

/**
 * The Mini-Beta's front panel: registers as eight lit bits each (green = 1, the board's colours),
 * memory when the program uses it, and the input and output tapes. Pure view of a MiniBeta.
 */
export function FrontPanel({
  m,
  last,
  inputs,
  expect,
  memory,
  status,
  tests,
  idle,
}: {
  m: MiniBeta | null;
  last: LastStep | null;
  inputs: number[];
  expect: number[];
  memory?: boolean;
  status?: ReactNode;
  tests?: ReactNode;
  /** What to say before the first step. */
  idle: string;
}) {
  const locale = useStore(editor, (s) => s.locale);
  const u = (key: Parameters<typeof programUi>[1], vars?: Record<string, string | number>) => programUi(locale, key, vars);
  const used = m ? inputs.length - m.inputs.length : 0;
  const outs = m?.outputs ?? [];
  const slots = Math.max(expect.length, outs.length);
  const state = !m ? u("ready") : m.finished ? u("halted") : m.steps === 1 ? u("oneStep") : u("steps", { n: m.steps });
  return (
    <section className="cs-cpu-machine" aria-label={u("machine")}>
      <header className="cs-cpu-machine-head">
        <span className="cs-cpu-chip" aria-hidden="true">
          <i />
        </span>
        <b>Mini-Beta</b>
        <small>8-bit</small>
        <span className="cs-cpu-grow" />
        {status}
        <span className="cs-cpu-state" data-state={!m ? "ready" : m.finished ? "halted" : "running"}>
          {state}
        </span>
      </header>

      <div className="cs-cpu-last" aria-live="polite">
        {last ? (
          <>
            {last.line !== undefined && <span className="cs-cpu-last-line">{u("justRan", { n: last.line })}</span>}
            <code>{last.code}</code>
            <span className="cs-cpu-last-effect">{last.effect}</span>
          </>
        ) : (
          <span className="cs-cpu-last-idle">{idle}</span>
        )}
      </div>

      <div className="cs-cpu-section-label">{u("registers")}</div>
      <div className="cs-cpu-regs">
        {[0, 1, 2, 3].map((r) => {
          const v = r === ZERO ? 0 : (m?.regs[r] ?? 0);
          return (
            <div
              key={`${r}-${last && last.reg === r ? (m?.steps ?? 0) : "idle"}`}
              className="cs-cpu-reg"
              data-zero={r === ZERO || undefined}
              data-changed={(last && last.reg === r) || undefined}
              title={r === ZERO ? u("always0") : undefined}
            >
              <span className="cs-cpu-reg-name">R{r}</span>
              <b className="cs-cpu-reg-value">{v}</b>
              <span className="cs-cpu-bits" aria-hidden="true">
                {BITS.map((b) => (
                  <i key={b} data-on={(v >> b) & 1 ? true : undefined} />
                ))}
              </span>
              {r === ZERO && <small>{u("always0")}</small>}
            </div>
          );
        })}
      </div>

      {memory && (
        <>
          <div className="cs-cpu-section-label">{u("memory")}</div>
          <div className="cs-cpu-mem">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((a) => (
              <div key={a} className="cs-cpu-cell" data-changed={(last && last.addr === a) || undefined}>
                <small>{a}</small>
                <b>{m?.mem[a] ?? 0}</b>
              </div>
            ))}
          </div>
        </>
      )}

      {tests}
      <div className="cs-cpu-io">
        <div className="cs-cpu-tape">
          <span className="cs-cpu-tape-name">{u("input")}</span>
          <span className="cs-cpu-tape-cells">
            {inputs.map((v, i) => (
              <i key={i} data-used={i < used || undefined} data-next={(m ? i === used : i === 0) || undefined}>
                {v}
              </i>
            ))}
          </span>
        </div>
        <div className="cs-cpu-tape">
          <span className="cs-cpu-tape-name">{u("want")}</span>
          <span className="cs-cpu-tape-cells">
            {Array.from({ length: slots }, (_, i) => (
              <i key={i} data-empty={expect[i] === undefined || undefined}>
                {expect[i] ?? "·"}
              </i>
            ))}
          </span>
        </div>
        <div className="cs-cpu-tape">
          <span className="cs-cpu-tape-name">{u("out")}</span>
          <span className="cs-cpu-tape-cells">
            {Array.from({ length: slots }, (_, i) => {
              const v = outs[i];
              return (
                <i key={i} data-empty={v === undefined || undefined} data-ok={v !== undefined ? v === expect[i] : undefined}>
                  {v ?? "·"}
                </i>
              );
            })}
          </span>
        </div>
      </div>
    </section>
  );
}
