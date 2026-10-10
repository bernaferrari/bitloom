import { partLabel, tx, type Locale } from "../i18n";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LESSONS } from "../game/lessons";
import { CHAPTERS, LEVELS, levelById, type Level } from "../game/levels";
import { buildLevelProject, carryOver, runLevel, type RunResult } from "../game/runner";
import { CpuTicker, CpuTrace } from "../cpu8/CpuView";
import { failureText } from "../cpu8/harness";
import { diagnose, type Diagnosis } from "../game/diagnose";
import { HINTS } from "../game/hints";
import { hasTried, hintReached, isAssisted, markTried, recordSolve, revealHint, usedHelp } from "../game/help";
import { ghostModeFor, placeReference } from "../game/solutions";
import { TOYS, newParts, toyFor } from "../game/toys";
import { clearGhost, ghost } from "../game/ghost";
import { editor, engine, loadProject, toast } from "../state/editor";
import { useStore } from "../state/store";
import { getProgress, loadStored, saveProgress, saveProject } from "../state/storage";
import { celebrate } from "./Overlays";
import { NextObjective, notifyProgress } from "./Objectives";
import { sfx } from "./sound";
import { useT } from "./useT";
import { LIBRARY } from "../model/library";
import type { Circuit } from "../model/types";

export function startLevel(level: Level) {
  const stored = loadStored(`p_level_${level.id}`);
  const fresh = buildLevelProject(level);
  if (stored) {
    // keep the player's work but refresh unlocked chips
    const circuits = { ...fresh.circuits, ...Object.fromEntries(Object.entries(stored.circuits).filter(([id]) => id === stored.main || !fresh.circuits[id])) };
    loadProject({ ...stored, circuits });
  } else loadProject(level.carry ? carryOver(level, fresh) : fresh);
  editor.set({ levelPanel: true, running: false, bottom: null });
}

function stars(gates: number, par: number) {
  if (gates <= par) return 3;
  if (gates <= Math.ceil(par * 1.5) + 1) return 2;
  return 1;
}

/** Has the player started building? (Diagnosis waits until there is something to diagnose.) */
const hasWork = (c: Circuit) => c.wires.length > 0 || c.parts.some((p) => !LIBRARY[p.kind]?.boundary);

export function LevelPanel() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const level = levelById(project.levelId);
  const [result, setResult] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [panel, setPanel] = useState<"table" | "learn" | "hint" | null>(null);
  const [rung, setRung] = useState(0);
  const [reached, setReached] = useState(-1);
  const [ghostOn, setGhostOn] = useState(true);
  const [toy, setToy] = useState<string | null>(null);
  const [settled, setSettled] = useState(false);
  /** CPU levels: which program run is playing on the little screen during a check. */
  const [playing, setPlaying] = useState<number | null>(null);

  useEffect(() => {
    setResult(null);
    setPlaying(null);
    setPanel(null);
    const r = level ? hintReached(level.id) : -1;
    setReached(r);
    setRung(Math.max(0, r));
    setToy(level ? toyFor(level, hasTried) : null);
  }, [level?.id]);
  const circuit = project.circuits[project.main];
  // Invalidate results when the circuit changes.
  useEffect(() => {
    setResult(null);
    setPlaying(null);
  }, [circuit]);
  // Diagnosis speaks only once the player pauses, never mid-gesture.
  useEffect(() => {
    setSettled(false);
    const tm = setTimeout(() => setSettled(true), 1400);
    return () => clearTimeout(tm);
  }, [circuit]);
  // Live checking: every edit re-runs the tests silently, so rows go green as you build.
  // (CPU levels stop at the first failing program while you build: the full run happens on the check.)
  const live = useMemo(() => (level && active === project.main ? runLevel(level, project, { fast: true }) : null), [level, project, active]);
  const livePass = !!live?.pass;
  // No "Test" button: the moment the circuit is right, the check plays by itself
  // (after a short beat, so a half-placed wire never triggers it mid-gesture).
  const autoTest = useRef<() => void>(() => {});
  useEffect(() => {
    if (!livePass) return;
    sfx("pass");
    const tm = setTimeout(() => autoTest.current(), 450);
    return () => clearTimeout(tm);
  }, [livePass]);

  const solvedNow = !!(result?.pass && result && shown >= result.cases.length);
  // Rungs 3 and 4 can draw the circuit as a ghost on the canvas.
  const ghostMode = level && panel === "hint" && ghostOn && !solvedNow && active === project.main ? ghostModeFor(level.id, rung) : null;
  const ownsGhost = useRef(false);
  useEffect(() => {
    if (level && ghostMode && circuit) {
      ghost.set(placeReference(level, circuit, project, ghostMode));
      ownsGhost.current = true;
    } else if (ownsGhost.current) {
      clearGhost();
      ownsGhost.current = false;
    }
  }, [level, ghostMode, circuit, project]);
  useEffect(
    () => () => {
      if (ownsGhost.current) clearGhost();
    },
    [],
  );

  if (!level || active !== project.main || !circuit) return null;
  const idx = LEVELS.indexOf(level);
  const next = LEVELS[idx + 1];
  const best = getProgress()[level.id]?.best;
  const assisted = best !== undefined && isAssisted(level.id);
  const gates = engine.stats().gates;
  const hints = HINTS[level.id] ?? [];

  // Truth-table levels can put any row's inputs on your real circuit: switches flip, lights answer.
  const inPart = (label: string) => circuit.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === "input");
  const show = (c: { inputs: Record<string, number | "X"> } | undefined) => {
    if (!c || !level.fn) return;
    for (const [label, v] of Object.entries(c.inputs)) {
      const part = inPart(label);
      if (part && typeof v === "number") engine.setInput(part.id, v);
    }
  };

  const finish = (r: RunResult) => {
    setShown(r.cases.length);
    if (!r.pass) {
      setPanel("table");
      if (level.cpu) return;
      // park the circuit on the most telling wrong row, so what you see is what failed
      const dg = diagnose(level, r, circuit);
      show(r.cases[dg?.row ?? r.cases.findIndex((x) => !x.pass)]);
      return;
    }
    setPanel(null);
    saveProgress(level.id, { best: r.gates, solvedAt: Date.now(), main: project.main, circuits: project.circuits });
    recordSolve(level.id, usedHelp(level.id));
    newParts(level).forEach(markTried);
    saveProject(project);
    notifyProgress();
    sfx("success");
    celebrate();
    // the chapter finale gets a second wave
    if (level.id === "minibeta") setTimeout(celebrate, 900);
    if (level.unlock && next) setTimeout(() => toast(t("level.unlock", { name: level.unlock!.name }), "ok"), 700);
  };

  const test = () => {
    const r = runLevel(level, project);
    setResult(r);
    setShown(0);
    if (level.cpu) {
      // CPU levels play each program on a little screen: PC, instruction and outputs ticking
      setPanel(null);
      setPlaying(r.cpu?.length ? 0 : null);
      if (!r.cpu?.length) finish(r);
      return;
    }
    const chunk = Math.max(1, Math.ceil(r.cases.length / 32));
    let i = 0;
    const iv = setInterval(
      () => {
        i = Math.min(r.cases.length, i + chunk);
        setShown(i);
        const c = r.cases[i - 1];
        show(c);
        if (c) sfx(c.pass ? "tick" : "fail");
        // every row runs (never stop at the first failure): you see the whole picture at once
        if (i >= r.cases.length) {
          clearInterval(iv);
          finish(r);
        }
      },
      Math.max(60, Math.min(380, 2400 / Math.min(32, r.cases.length))),
    );
  };
  autoTest.current = test;
  /** One program finished playing: next one, or stop at the first that failed. */
  const played = (k: number) => {
    const r = result;
    const run = r?.cpu?.[k];
    if (!r || !run) return;
    sfx(run.pass ? "tick" : "fail");
    setShown(k + 1);
    if (!run.pass || k + 1 >= r.cpu!.length) {
      setPlaying(null);
      finish(r);
    } else setPlaying(k + 1);
  };

  const inputs = level.inputs.map((i) => i.label);
  const outputs = level.outputs.map((o) => o.label);
  const visibleCases = result ? result.cases.slice(0, shown) : null;
  const done = result && shown >= result.cases.length;
  const s = result?.pass ? stars(result.gates, level.par) : 0;
  const rows = visibleCases ?? live?.cases ?? previewCases(level);
  const solved = !!(result?.pass && done);
  const right = live?.cases.filter((c) => c.pass).length ?? 0;
  const total = live?.cases.length ?? rows.length;

  // Why it isn't right yet: after a failed check, or once the player pauses with a wrong circuit.
  const failed = done && result && !result.pass ? result : null;
  const why: Diagnosis | null = failed ? diagnose(level, failed, circuit) : settled && live && !live.pass && hasWork(circuit) ? diagnose(level, live, circuit) : null;
  // CPU levels: the harness names the first cycle that went wrong (unless a pin isn't even wired yet)
  const cpuRuns = (failed ?? (result && !done ? null : live))?.cpu;
  const pinWhy = why?.key === "unwiredOut" || why?.key === "unwiredIn";
  const shownWhy = level.cpu && !pinWhy ? null : why;
  const cpuBad = level.cpu && panel !== "table" && why?.key !== "unwiredOut" && why?.key !== "unwiredIn" && (failed || (settled && hasWork(circuit))) ? cpuRuns?.find((r) => !r.pass) : undefined;
  const whyCase = why?.row !== undefined ? (failed ?? live)?.cases[why.row] : undefined;

  const openHint = () => {
    if (panel === "hint") return setPanel(null);
    if (reached < 0) {
      revealHint(level.id, 0);
      setReached(0);
      setRung(0);
    }
    setPanel("hint");
  };
  const moreHelp = () => {
    const n = Math.min(hints.length - 1, rung + 1);
    revealHint(level.id, n);
    setReached(Math.max(reached, n));
    setRung(n);
    setGhostOn(true);
  };

  const toyDone = () => {
    if (toy) markTried(toy);
    setToy(toyFor(level, hasTried));
  };

  return (
    <div className={`lv-card${solved ? " solved" : ""}${failed ? " failed" : ""}`}>
      <div className="lv-head">
        <span className="lv-num">{idx + 1}</span>
        <div className="lv-titles">
          <small>{(CHAPTERS[locale] ?? CHAPTERS.en)[level.chapter]}</small>
          <b>{tx(level.title, locale)}</b>
        </div>
        <div className="lv-tools">
          <button className={`lv-tool${panel === "table" ? " on" : ""}`} onClick={() => setPanel(panel === "table" ? null : "table")} aria-pressed={panel === "table"}>
            {t("level.table")}
          </button>
          {LESSONS[level.id] && (
            <button className={`lv-tool${panel === "learn" ? " on" : ""}`} onClick={() => setPanel(panel === "learn" ? null : "learn")} aria-pressed={panel === "learn"}>
              {t("level.learn")}
            </button>
          )}
          {hints.length > 0 && (
            <button className={`lv-tool${panel === "hint" ? " on" : ""}`} onClick={openHint} aria-pressed={panel === "hint"} aria-label={t("level.hint")} title={t("level.hint")}>
              💡
            </button>
          )}
        </div>
      </div>

      {solved ? (
        <div className="lv-win">
          <span className="lv-stars" aria-label={`${s}/3`}>
            {[1, 2, 3].map((n) => (
              <i key={n} className={n <= s ? "on" : ""} style={{ animationDelay: `${n * 140}ms` }}>
                ★
              </i>
            ))}
          </span>
          <div className="lv-win-text">
            <b>{t("level.pass")}</b>
            <small>
              {s < 3 ? t("level.improve", { par: level.par }) : t("level.gates", { n: result!.gates })}
              {usedHelp(level.id) && (
                <span className="lv-assisted" title={t("level.assistedTip")}>
                  {" · "}
                  {t("level.assisted")}
                </span>
              )}
            </small>
          </div>
          <NextObjective className="btn go lv-next" />
        </div>
      ) : null}
      {solved ? (
        result?.cpu ? (
          <div className={`cpu-done${level.id === "minibeta" ? " finale" : ""}`}>
            {level.id === "minibeta" ? (
              <>
                <b>You built a computer.</b>
                <p>
                  From NAND gates to a CPU that ran {result.cpu.length} programs and {result.cpu.reduce((n, r) => n + r.cycles.length, 0)} instructions, exactly like the reference. Now write your own programs and run them on it.
                </p>
                <button className="btn primary" onClick={() => editor.set({ screen: "programs", programId: undefined })}>
                  Run your programs on your CPU →
                </button>
              </>
            ) : (
              <p>
                Your CPU ran {result.cpu.length} programs, {result.cpu.reduce((n, r) => n + r.cycles.length, 0)} instructions in all, cycle for cycle like the reference.
              </p>
            )}
          </div>
        ) : null
      ) : (
        <>
          {/* the "Try it" moment comes before the puzzle and steps aside once you start building */}
          {toy && TOYS[toy] && !hasWork(circuit) && <TryIt part={toy} locale={locale} onDone={toyDone} />}
          <p className="lv-goal">{tx(level.story, locale)}</p>
          <div className="lv-progress" title={t("level.liveRows", { n: right, total })}>
            {total <= 24 ? (
              <span className="lv-dots">
                {rows.map((c, i) => (
                  <i key={i} className={result ? (i < shown ? (c.pass ? "ok" : "bad") : "") : c.pass ? "ok" : ""} />
                ))}
              </span>
            ) : (
              <span className="lv-bar">
                <i style={{ width: `${(right / Math.max(1, total)) * 100}%` }} />
              </span>
            )}
            <span className="lv-count">
              {right}/{total}
            </span>
            <span className="lv-gates">
              {t("level.gates", { n: gates })} · {t("level.par", { n: level.par })}
              {best !== undefined ? ` · ${t("level.best", { n: best })}` : ""}
              {assisted && (
                <span className="lv-assisted" title={t("level.assistedTip")}>
                  {" · "}
                  {t("level.assisted")}
                </span>
              )}
            </span>
          </div>
          {playing !== null && result?.cpu?.[playing] && <CpuTicker key={playing} run={result.cpu[playing]!} ms={Math.max(260, Math.min(1100, 5200 / result.cpu.length))} onDone={() => played(playing)} label={`${playing + 1}/${result.cpu.length} · ${result.cpu[playing]!.name}`} />}
          {cpuBad ? (
            <button className={`lv-why${failed ? " failed" : ""}`} onClick={() => setPanel("table")}>
              {failed ? <b>{t("level.fail")}. </b> : null}
              {cpuBad.name}: {failureText(cpuBad)}
            </button>
          ) : (
            shownWhy && (
              <button
                className={`lv-why${failed ? " failed" : ""}`}
                onClick={() => {
                  setPanel("table");
                  show(whyCase);
                }}
              >
                {failed ? <b>{t("level.fail")}. </b> : null}
                {t(`diag.${shownWhy.key}`, shownWhy.vars)}
              </button>
            )
          )}
        </>
      )}

      {panel === "hint" && hints.length > 0 && (
        <div className="lv-extra lv-ladder">
          <div className="lv-rungs" role="tablist" aria-label={t("hint.of", { n: rung + 1, total: hints.length })}>
            {hints.map((_, i) => (
              <button key={i} role="tab" aria-selected={i === rung} aria-label={t("hint.goTo", { n: i + 1 })} disabled={i > reached} className={`lv-rung${i === rung ? " on" : ""}${i <= reached ? " seen" : ""}`} onClick={() => setRung(i)} />
            ))}
            <small>{t("hint.of", { n: rung + 1, total: hints.length })}</small>
          </div>
          <p className="lv-hint" key={rung}>
            {tx(hints[rung]!, locale)}
          </p>
          <div className="lv-ladder-foot">
            {ghostModeFor(level.id, rung) && (
              <label className="lv-ghost-toggle">
                <input type="checkbox" checked={ghostOn} onChange={(e) => setGhostOn(e.target.checked)} />
                {t("hint.ghost")}
              </label>
            )}
            {rung === 0 && reached === 0 && <small className="lv-free">{t("hint.free")}</small>}
            {rung < hints.length - 1 && (
              <button className="lv-more" onClick={moreHelp}>
                {t("hint.more")}
              </button>
            )}
          </div>
        </div>
      )}
      {panel === "learn" && LESSONS[level.id] && (
        <div className="lv-extra">
          <p>{tx(LESSONS[level.id]!.simple, locale)}</p>
          <details>
            <summary>{t("level.deeper")}</summary>
            <p>{tx(LESSONS[level.id]!.deeper, locale)}</p>
          </details>
        </div>
      )}
      {panel === "table" && level.cpu && <div className="lv-extra cpu-extra">{cpuRuns?.length ? <CpuTrace runs={cpuRuns} /> : <p>Build a CPU, and every program it must run shows up here, cycle by cycle.</p>}</div>}
      {panel === "table" && !level.cpu && (
        <div className="lv-extra cases scroll">
          <table>
            <thead>
              <tr>
                {inputs.map((l) => (
                  <th key={l}>{l}</th>
                ))}
                {outputs.map((l) => (
                  <th key={l} style={{ color: "var(--sig-high)" }}>
                    {l}
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const st = result ? (c.pass ? "pass" : "fail") : live ? (c.pass ? "live-pass" : "live-fail") : "pending";
                return (
                  <tr key={i} className={`${st}${level.fn ? " pick" : ""}`} onClick={() => show(c)} title={level.fn ? t("level.tryRow") : undefined}>
                    {inputs.map((l) => (
                      <td key={l}>{c.inputs[l] ?? "·"}</td>
                    ))}
                    {outputs.map((l) => (
                      <td key={l}>
                        {c.expected[l] ?? "·"}
                        {(result || why) && !c.pass && c.got[l] !== c.expected[l] && c.expected[l] !== undefined ? <span style={{ color: "var(--sig-err)" }}> ≠{c.got[l]}</span> : null}
                      </td>
                    ))}
                    <td className="res">{c.pass ? "✓" : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** "Try it": one live row the first time a level hands you a new part. Flip the inputs, watch the outputs. */
function TryIt({ part, locale, onDone }: { part: string; locale: Locale; onDone: () => void }) {
  const t = useT();
  const toy = TOYS[part]!;
  const [ins, setIns] = useState(() => toy.ins.map(() => 0));
  const [outs, setOuts] = useState(() =>
    toy.step(
      toy.ins.map(() => 0),
      toy.ins.map(() => 0),
      toy.outs.map(() => 0),
    ),
  );
  useEffect(() => {
    const zero = toy.ins.map(() => 0);
    setIns(zero);
    setOuts(
      toy.step(
        zero,
        zero,
        toy.outs.map(() => 0),
      ),
    );
  }, [part]);
  const chip = part.startsWith("chip:") ? levelById(part.slice(5)) : undefined;
  const short = chip?.unlock?.name ?? partLabel(locale, part, LIBRARY[part]?.name ?? part);
  const name = chip ? t("try.chip", { name: short }) : short;
  const flip = (i: number) => {
    const next = ins.map((v, j) => (j === i ? 1 - v : v));
    setOuts(toy.step(next, ins, outs));
    setIns(next);
    sfx("tick");
  };
  return (
    <div className="lv-try" role="group" aria-label={t("try.label")}>
      <p className="lv-try-lead">
        <span className="lv-try-tag">{t("try.label")}</span>
        {t("try.lead", { name })}
      </p>
      <div className="lv-try-row">
        {toy.ins.map((l, i) => (
          <button key={l} className={`lv-try-in${ins[i] ? " on" : ""}`} onClick={() => flip(i)} aria-pressed={!!ins[i]}>
            <span>{l}</span>
            <b>{ins[i]}</b>
          </button>
        ))}
        <span className="lv-try-arrow" aria-hidden>
          →
        </span>
        <span className="lv-try-part">{chip?.unlock?.glyph ?? short}</span>
        <span className="lv-try-arrow" aria-hidden>
          →
        </span>
        {toy.outs.map((l, i) => (
          <span key={l} className={`lv-try-out${outs[i] ? " on" : ""}`} aria-live="polite">
            <i />
            {l} = {outs[i]}
          </span>
        ))}
        <button className="lv-try-ok" onClick={onDone}>
          {t("try.got")}
        </button>
      </div>
    </div>
  );
}

function previewCases(level: Level) {
  if (level.fn) {
    const total = level.inputs.reduce((s, x) => s + (x.bits ?? 1), 0);
    if (total > 4) return [];
    const rows = [];
    for (let n = 0; n < 1 << total; n++) {
      const ins = level.inputs.map((_, i) => (n >> (level.inputs.length - 1 - i)) & 1);
      const out = level.fn(ins);
      rows.push({
        inputs: Object.fromEntries(level.inputs.map((io, i) => [io.label, ins[i]!])),
        expected: Object.fromEntries(level.outputs.map((io, i) => [io.label, out[i]!])),
        got: {} as Record<string, number | "X">,
        pass: false,
      });
    }
    return rows;
  }
  const state: Record<string, number> = Object.fromEntries(level.inputs.map((i) => [i.label, 0]));
  return (level.steps ?? []).map((st) => {
    Object.assign(state, st.set ?? {});
    return { inputs: { ...state }, expected: st.expect ?? {}, got: {} as Record<string, number | "X">, pass: false };
  });
}
