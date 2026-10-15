import { layoutLength } from "../layoutStyle";
import { inputPractice } from "../state/inputInteraction";
import { canvasActivity } from "../state/canvasActivity";
import type { CSSProperties } from "react";
import { partLabel, tx, type Locale } from "../i18n";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LESSONS } from "../game/lessons";
import { CHAPTERS, LEVELS, levelById, type Level } from "../game/levels";
import { buildLevelProject, carryOver, runLevel, screenPixels, type CaseResult, type RunResult } from "../game/runner";
import { scoreOf } from "../game/score";
import { markMilestone, nodeById } from "../game/research";
import { CpuTicker, CpuTrace } from "../cpu8/CpuView";
import { failureText } from "../cpu8/harness";
import { diagnose, type Diagnosis } from "../game/diagnose";
import { HINTS } from "../game/hints";
import { hasTried, hintReached, markTried, recordSolve, revealHint, usedHelp } from "../game/help";
import { ghostModeFor, placeReference } from "../game/solutions";
import { TOYS, newParts, toyFor } from "../game/toys";
import { clearGhost, ghost } from "../game/ghost";
import { editor, engine, loadProject, setView, toast } from "../state/editor";
import { useStore } from "../state/store";
import { loadStored, saveProgress, saveProject } from "../state/storage";
import { celebrate } from "./Overlays";
import { goToNode, notifyProgress, useResearch } from "./Objectives";
import { sfx } from "./sound";
import { useT } from "./useT";
import { LIBRARY } from "../model/library";
import type { Circuit } from "../model/types";
import { experimentStore } from "../state/experiments";
import { ExperimentPanel } from "./ExperimentPanel";
import { I } from "./icons";
import { startPlacing } from "./game/placing";

export function startLevel(level: Level) {
  const current = editor.get();
  const preferredView = current.screen === "editor" && current.project.levelId ? current.view : "2d";
  const stored = loadStored(`p_level_${level.id}`);
  const fresh = buildLevelProject(level);
  if (stored) {
    // keep the player's work but refresh unlocked chips
    const circuits = { ...fresh.circuits, ...Object.fromEntries(Object.entries(stored.circuits).filter(([id]) => id === stored.main || !fresh.circuits[id])) };
    loadProject({ ...stored, circuits });
  } else loadProject(level.carry ? carryOver(level, fresh) : fresh);
  if (preferredView === "iso" || preferredView === "3d") setView(preferredView);
  editor.set({ levelPanel: true, running: false, bottom: null });
}

/** Has the player started building? (Diagnosis waits until there is something to diagnose.) Locked parts, like a frame level's Screen, don't count. */
const hasWork = (c: Circuit) => c.wires.length > 0 || c.parts.some((p) => !LIBRARY[p.kind]?.boundary && !p.locked);

export function LevelPanel() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const practicedProject = useStore(inputPractice, (s) => s.wireLitProject);
  const practiceReady = project.levelId !== "wire" || practicedProject === project.id;
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const experiment = useStore(experimentStore, (s) => s.session);
  const placing = useStore(editor, (s) => s.placing);
  const pointerActive = useStore(canvasActivity, (s) => s.active);
  const canvasBusy = pointerActive || !!placing;
  const experimentActive = !!experiment;
  const id = useId();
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
  const [explore, setExplore] = useState(false);
  const confirmed = useRef<{ projectId: string; circuit: Circuit; result: RunResult } | null>(null);
  const checkTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopCheck = () => {
    if (checkTimer.current !== null) clearInterval(checkTimer.current);
    checkTimer.current = null;
  };
  /** CPU levels: which program run is playing on the little screen during a check. */
  const [playing, setPlaying] = useState<number | null>(null);
  /** Frame levels: clock ticks played on your real Screen during the check (null when not painting). */
  const [painting, setPainting] = useState<number | null>(null);
  const paintTimer = useRef({ raf: 0, timeout: 0 });
  const stopPaint = () => {
    cancelAnimationFrame(paintTimer.current.raf);
    clearTimeout(paintTimer.current.timeout);
  };
  useEffect(() => () => { stopPaint(); stopCheck(); }, []);

  useEffect(() => {
    setResult(null);
    setPlaying(null);
    setPainting(null);
    stopPaint();
    stopCheck();
    setPanel(null);
    setExplore(false);
    confirmed.current = null;
    const r = level ? Math.min(hintReached(level.id), (HINTS[level.id]?.length ?? 0) - 1) : -1;
    setReached(r);
    setRung(Math.max(0, r));
    setToy(level ? toyFor(level, hasTried) : null);
  }, [level?.id]);
  const circuit = project.circuits[project.main];
  // Invalidate results when the circuit changes.
  useEffect(() => {
    setResult(null);
    setPlaying(null);
    setPainting(null);
    stopPaint();
    stopCheck();
  }, [circuit, experimentActive]);
  // Diagnosis speaks only once the player pauses, never mid-gesture.
  useEffect(() => {
    setSettled(false);
    if (canvasBusy) return;
    const tm = setTimeout(() => setSettled(true), 1400);
    return () => clearTimeout(tm);
  }, [circuit, canvasBusy]);
  useEffect(() => {
    if (!canvasBusy || !result || shown >= result.cases.length) return;
    stopPaint();
    stopCheck();
    setResult(null);
    setPlaying(null);
    setPainting(null);
  }, [canvasBusy]);
  // Live checking: every edit re-runs the tests silently, so rows go green as you build.
  // (CPU levels stop at the first failing program while you build: the full run happens on the check.)
  const live = useMemo(() => (level && active === project.main ? runLevel(level, project, { fast: true }) : null), [level, project, active]);
  const livePass = !!live?.pass;
  // No "Test" button: the moment the circuit is right, the check plays by itself
  // (after a short beat, so a half-placed wire never triggers it mid-gesture).
  const autoTest = useRef<() => void>(() => {});
  useEffect(() => {
    if (!livePass || !practiceReady || canvasBusy || experimentActive || project.sandbox) return;
    const cached = confirmed.current;
    if (cached && cached.projectId === project.id && cached.circuit === circuit) {
      setResult(cached.result);
      setShown(cached.result.cases.length);
      return;
    }
    sfx("pass");
    const tm = setTimeout(() => autoTest.current(), 450);
    return () => clearTimeout(tm);
  }, [livePass, practiceReady, canvasBusy, circuit, project.id, project.sandbox, experimentActive]);

  const solvedNow = !!(result?.pass && result && shown >= result.cases.length);
  // Rungs 3 and 4 can draw the circuit as a ghost on the canvas.
  const ghostMode = level && !experimentActive && panel === "hint" && ghostOn && !solvedNow && active === project.main ? ghostModeFor(level.id, rung) : null;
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
    const current = editor.get();
    if (canvasActivity.get().active || current.placing || experimentStore.get().session || current.project.sandbox || current.project.id !== project.id || current.project.circuits[project.main] !== circuit) return;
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
    confirmed.current = { projectId: project.id, circuit, result: r };
    // `best` is the level's score: gates, delay or gates × delay (lower is better in every unit)
    saveProgress(level.id, { best: scoreOf(level, r), solvedAt: Date.now(), main: project.main, circuits: project.circuits });
    recordSolve(level.id, usedHelp(level.id));
    newParts(level).forEach(markTried);
    saveProject(project);
    notifyProgress();
    sfx("success");
    celebrate();
    // the chapter finale gets a second wave
    if (level.id === "minibeta") setTimeout(celebrate, 900);
    if (level.frame) {
      // the game's finale: three waves, and the GPU milestone at the end of the map
      setTimeout(celebrate, 800);
      setTimeout(celebrate, 1700);
      setTimeout(() => sfx("success"), 900);
      markMilestone("gpu");
      notifyProgress();
    }
    if (level.unlock && next) setTimeout(() => toast(t("level.unlock", { name: level.unlock!.name }), "ok"), 700);
  };

  /** Frame levels: play the check on your real Screen, a couple of clock ticks per frame, until the picture is complete. */
  const paint = (r: RunResult) => {
    const clk = inPart("CLK");
    const spec = level.frame!;
    if (!clk) return finish(r);
    setPanel(null);
    editor.set({ running: false });
    engine.reset();
    engine.setInput(clk.id, 0);
    let ticks = 0;
    setPainting(0);
    const target = spec.image;
    const done = () => {
      const fb = screenPixels(engine);
      return !!fb && target.every((c, i) => fb[i] === c);
    };
    const step = () => {
      for (let k = 0; k < 3 && ticks < spec.cycles; k++, ticks++) {
        engine.setInput(clk.id, 1);
        engine.setInput(clk.id, 0);
      }
      setPainting(ticks);
      if (ticks < spec.cycles && !(r.pass && done())) paintTimer.current.raf = requestAnimationFrame(step);
      else
        paintTimer.current.timeout = window.setTimeout(() => {
          setPainting(null);
          finish(r);
        }, 450);
    };
    paintTimer.current.raf = requestAnimationFrame(step);
  };

  const test = () => {
    stopCheck();
    const r = runLevel(level, project);
    setResult(r);
    setShown(0);
    // The first lesson ends on the light the learner actually turned on.
    if (level.id === "wire" && r.pass) { finish(r); return; }
    if (level.frame) {
      paint(r);
      return;
    }
    if (level.cpu) {
      // CPU levels play each program on a little screen: PC, instruction and outputs ticking
      setPanel(null);
      setPlaying(r.cpu?.length ? 0 : null);
      if (!r.cpu?.length) finish(r);
      return;
    }
    const chunk = Math.max(1, Math.ceil(r.cases.length / 32));
    let i = 0;
    checkTimer.current = setInterval(
      () => {
        i = Math.min(r.cases.length, i + chunk);
        setShown(i);
        const c = r.cases[i - 1];
        show(c);
        if (c) sfx(c.pass ? "tick" : "fail");
        // every row runs (never stop at the first failure): you see the whole picture at once
        if (i >= r.cases.length) {
          stopCheck();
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
  const done = result && shown >= result.cases.length;
  const rows = result?.cases ?? live?.cases ?? previewCases(level);
  const solved = !!(result?.pass && done);
  const right = live?.cases.filter((c) => c.pass).length ?? 0;
  const total = level.cpu ? level.cpu.programs.reduce((count, program) => count + Math.max(1, program.tests.length), 0) : live?.cases.length ?? rows.length;

  // Why it isn't right yet: after a failed check, or once the player pauses with a wrong circuit.
  const failed = done && result && !result.pass ? result : null;
  const quiet = settled && !canvasBusy;
  const why: Diagnosis | null = failed && !canvasBusy ? diagnose(level, failed, circuit) : quiet && live && !live.pass && hasWork(circuit) ? diagnose(level, live, circuit) : null;
  // CPU levels: the harness names the first cycle that went wrong (unless a pin isn't even wired yet)
  const cpuRuns = (failed ?? (result && !done ? null : live))?.cpu;
  const pinWhy = why?.key === "unwiredOut" || why?.key === "unwiredIn";
  const shownWhy = level.cpu && !pinWhy ? null : why;
  const cpuBad = level.cpu && !canvasBusy && panel !== "table" && why?.key !== "unwiredOut" && why?.key !== "unwiredIn" && (failed || (quiet && hasWork(circuit))) ? cpuRuns?.find((r) => !r.pass) : undefined;
  const whyCase = why?.row !== undefined ? (failed ?? live)?.cases[why.row] : undefined;
  // Frame levels: say which pixels are wrong instead of the truth-table diagnosis
  const frameRun = level.frame && !canvasBusy && (failed || (quiet && hasWork(circuit))) ? (failed ?? live) : null;
  const frameWhy = frameRun && !frameRun.pass ? frameText(frameRun) : null;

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
    if (level.id === "not" && toy === "nand" && editor.get().placing?.kind !== "nand") startPlacing({ kind: "nand" });
  };

  const nands = circuit.parts.filter((part) => part.kind === "nand");
  const firstGate = level.id === "not" && nands.length <= 1;
  const inputCount = nands[0] ? ["i0", "i1"].filter((pin) => circuit.wires.some((wire) => wire.from.part === "io_A" && wire.to.part === nands[0]!.id && wire.to.pin === pin)).length : 0;
  const gateStep = nands.length === 0 ? 1 : inputCount < 2 ? 2 : 3;

  return (
    <div className={`lv-card${solved && !experimentActive ? " solved" : ""}${failed && !experimentActive ? " failed" : ""}`}>
      <div className="lv-head">
        <span className="lv-num">{idx + 1}</span>
        <div className="lv-titles">
          <small>{(CHAPTERS[locale] ?? CHAPTERS.en)[level.chapter]}</small>
          <b>{tx(level.title, locale)}</b>
        </div>
        {!experimentActive && <div className="lv-tools">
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
        </div>}
      </div>

      {!experimentActive && solved ? (
        <div className="lv-win">
          <span className="cs-level-success-mark" aria-hidden="true"><I.check size={22} /></span>
          <div className="lv-win-text cs-level-success-copy" role="status">
            <b>{t("level.correct")}</b>
            <small>{t("level.correctChecks", { n: result!.cases.length })}</small>
          </div>
          <ContinueLevel level={level} />
        </div>
      ) : null}
      {!experimentActive && solved && level.id === "wire" && <p className="cs-tutorial-learned">{t("tutorial.learned")}</p>}
      {!experimentActive && (solved ? (
        level.frame ? (
          <details className="cs-level-built"><summary>{t("level.built")}</summary><GpuDone level={level} result={result!} /></details>
        ) : result?.cpu ? (
          <details className="cs-level-built"><summary>{t("level.built")}</summary><div className={`cpu-done${level.id === "minibeta" ? " finale" : ""}`}>
            {level.id === "minibeta" ? (
              <>
                <b>You built a computer.</b>
                <p>
                  From NAND gates to a CPU that ran {result.cpu.length} programs and {result.cpu.reduce((n, r) => n + r.cycles.length, 0)} instructions, exactly like the reference. Now write your own programs and run them on it.
                </p>
              </>
            ) : (
              <p>
                Your CPU ran {result.cpu.length} programs, {result.cpu.reduce((n, r) => n + r.cycles.length, 0)} instructions in all, cycle for cycle like the reference.
              </p>
            )}
          </div></details>
        ) : null
      ) : (
        <>
          {/* the "Try it" moment comes before the puzzle and steps aside once you start building */}
          {toy && TOYS[toy] && !hasWork(circuit) && <TryIt part={toy} locale={locale} onDone={toyDone} actionLabel={level.id === "not" && toy === "nand" ? t("tutorial.placeNand") : undefined} />}
          {level.id === "wire" ? (
            <p className="lv-goal cs-tutorial-step" role="status">
              <span>{t("tutorial.step", { n: livePass ? 2 : 1, total: 2 })}</span>
              {t(livePass ? "tutorial.flip" : "tutorial.connect")}
            </p>
          ) : firstGate ? (
            <p className="lv-goal cs-tutorial-step" role="status">
              <span>{t("tutorial.step", { n: gateStep, total: 3 })}</span>
              {t(gateStep === 1 ? placing?.kind === "nand" ? "tutorial.placeOnCanvas" : toy === "nand" && !hasWork(circuit) ? "tutorial.discoverNand" : "tutorial.placeInstruction" : gateStep === 2 ? "tutorial.nandInputs" : "tutorial.nandOutput")}
              {gateStep === 1 && !placing && !(toy === "nand" && !hasWork(circuit)) && <button className="btn ghost" onClick={() => startPlacing({ kind: "nand" })}>{t("tutorial.placeNand")}</button>}
            </p>
          ) : <p className="lv-goal">{tx(level.story, locale)}</p>}
          {(level.picture || level.frame) && <ShaderPreview level={level} cases={(result && done ? result : live)?.cases ?? []} painting={painting} />}
          {level.id !== "wire" && <div className="lv-progress" role="progressbar" aria-label={t("level.correctProgress", { n: right, total })} aria-valuemin={0} aria-valuemax={total} aria-valuenow={right} aria-valuetext={t("level.correctProgress", { n: right, total })}>
            {total <= 24 ? (
              <span className="lv-dots">
                {rows.map((c, i) => (
                  <i key={i} className={result ? (i < shown ? (c.pass ? "ok" : "bad") : "") : c.pass ? "ok" : ""} />
                ))}
              </span>
            ) : (
              <span className="lv-bar">
                <i className="forge-layout-width" style={({ "--forge-layout-width": layoutLength(`${(right / Math.max(1, total)) * 100}%`) } as CSSProperties)} />
              </span>
            )}
            <span className="lv-count">{t("level.correctProgress", { n: right, total })}</span>
          </div>}
          {playing !== null && result?.cpu?.[playing] && <CpuTicker key={playing} run={result.cpu[playing]!} ms={Math.max(260, Math.min(1100, 5200 / result.cpu.length))} onDone={() => played(playing)} label={`${playing + 1}/${result.cpu.length} · ${result.cpu[playing]!.name}`} />}
          {frameWhy ? (
            <p className={`lv-why gpu-why${failed ? " failed" : ""}`}>
              {failed ? <b>{t("level.fail")}. </b> : null}
              {frameWhy}
            </p>
          ) : cpuBad ? (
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
      ))}

      {!experimentActive && solved && <button className="lv-tool cs-level-explore" aria-expanded={explore} aria-controls={`${id}-experiment`} onClick={() => setExplore(!explore)}>{t("level.explore")}</button>}
      <div id={`${id}-experiment`}><ExperimentPanel showLaunch={solved && explore && !experimentActive} /></div>

      {!experimentActive && panel === "hint" && hints.length > 0 && (
        <div className="lv-extra lv-ladder">
          <div className="lv-rungs" role="tablist" aria-label={t("hint.of", { n: rung + 1, total: hints.length })}>
            {hints.map((_, i) => (
              <button key={i} id={`${id}-hint-${i}`} role="tab" aria-selected={i === rung} aria-controls={`${id}-hint-content`} tabIndex={i === rung ? 0 : -1} aria-label={t("hint.goTo", { n: i + 1 })} disabled={i > reached} className={`lv-rung${i === rung ? " on" : ""}${i <= reached ? " seen" : ""}`} onClick={() => setRung(i)} onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                const last = Math.min(reached, hints.length - 1);
                const to = e.key === "ArrowRight" ? (i + 1) % (last + 1) : e.key === "ArrowLeft" ? (i + last) % (last + 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
                if (to === null) return;
                e.preventDefault();
                setRung(to);
                document.getElementById(`${id}-hint-${to}`)?.focus();
              }} />
            ))}
            <small>{t("hint.of", { n: rung + 1, total: hints.length })}</small>
          </div>
          <p className="lv-hint" id={`${id}-hint-content`} role="tabpanel" aria-labelledby={`${id}-hint-${rung}`} tabIndex={0}>
            {tx(hints[rung]!, locale)}
          </p>
          <div className="lv-ladder-foot">
            {ghostModeFor(level.id, rung) && (
              <label className="lv-ghost-toggle">
                <input type="checkbox" checked={ghostOn} onChange={(e) => setGhostOn(e.target.checked)} />
                {t("hint.ghost")}
              </label>
            )}
            <small className="lv-free">{t("level.hintWelcome")}</small>
            {rung < hints.length - 1 && (
              <button className="lv-more" onClick={moreHelp}>
                {t("hint.more")}
              </button>
            )}
          </div>
        </div>
      )}
      {!experimentActive && panel === "learn" && LESSONS[level.id] && (
        <div className="lv-extra">
          <p>{tx(LESSONS[level.id]!.simple, locale)}</p>
          <details>
            <summary>{t("level.deeper")}</summary>
            <p>{tx(LESSONS[level.id]!.deeper, locale)}</p>
          </details>
        </div>
      )}
      {!experimentActive && panel === "table" && level.cpu && <div className="lv-extra cpu-extra">{cpuRuns?.length ? <CpuTrace runs={cpuRuns} /> : <p>Build a CPU, and every program it must run shows up here, cycle by cycle.</p>}</div>}
      {!experimentActive && panel === "table" && level.frame && (
        <div className="lv-extra">
          <p>The checker clocks your GPU {level.frame.cycles} times, then compares every pixel of the Screen with the target. Wrong pixels are outlined in red.</p>
        </div>
      )}
      {!experimentActive && panel === "table" && !level.cpu && !level.frame && (
        <div className="lv-extra cases scroll">
          <table>
            <thead>
              <tr>
                {inputs.map((l) => (
                  <th key={l}>{l}</th>
                ))}
                {outputs.map((l) => (
                  <th key={l} className="forge-layout-color-var-sig-high" >
                    {l}
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const st = result ? (i < shown ? (c.pass ? "pass" : "fail") : "pending") : live ? (c.pass ? "live-pass" : "live-fail") : "pending";
                return (
                  <tr key={i} className={`${st}${level.fn ? " pick" : ""}`}>
                    {inputs.map((l) => (
                      <td key={l}>{c.inputs[l] ?? "·"}</td>
                    ))}
                    {outputs.map((l) => (
                      <td key={l}>
                        {c.expected[l] ?? "·"}
                        {(result || why) && !c.pass && c.got[l] !== c.expected[l] && c.expected[l] !== undefined ? <span className="forge-layout-color-var-sig-err" > ≠{c.got[l]}</span> : null}
                      </td>
                    ))}
                    <td className="res">{level.fn ? <button className="lv-tool" onClick={() => show(c)} aria-label={t("level.tryRow", { n: i + 1 })} title={t("level.tryRow", { n: i + 1 })}>{c.pass ? "✓" : "→"}</button> : c.pass ? "✓" : ""}</td>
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

function ContinueLevel({ level }: { level: Level }) {
  const t = useT();
  const { state, objectives } = useResearch();
  const next = LEVELS.map((candidate) => nodeById(`lv-${candidate.id}`)).find((node) => node && state.get(node.id) === "available") ?? objectives[0];
  const proceed = () => {
    if (level.frame) editor.set({ screen: "journey" });
    else if (level.id === "minibeta") editor.set({ screen: "programs", programId: undefined });
    else if (next) goToNode(next);
    else editor.set({ screen: "journey" });
  };
  return <button className="btn go lv-next" onClick={proceed}>{t("level.continue")} <I.arrowRight size={14} /></button>;
}

/** "Try it": one live row the first time a level hands you a new part. Flip the inputs, watch the outputs. */
function TryIt({ part, locale, onDone, actionLabel }: { part: string; locale: Locale; onDone: () => void; actionLabel?: string }) {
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
          {actionLabel ?? t("try.got")}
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

/* ---------- Pictures: shader levels and the GPU finale ---------- */

const SIDE = 16;

/** Pixel colours of a shader level's answer (expected or got), indexed y·16 + x. */
function imageOf(cases: CaseResult[], out: string, which: "expected" | "got"): (number | null)[] {
  const img: (number | null)[] = Array.from({ length: SIDE * SIDE }, () => null);
  for (const c of cases) {
    const x = c.inputs.X;
    const y = c.inputs.Y;
    const v = c[which][out];
    if (typeof x !== "number" || typeof y !== "number") continue;
    img[y * SIDE + x] = typeof v === "number" ? v : null;
  }
  return img;
}

function targetOf(level: Level): number[] {
  if (level.frame) return level.frame.image;
  return Array.from({ length: SIDE * SIDE }, (_, i) => level.fn!([i % SIDE, Math.floor(i / SIDE)])[0]!);
}

/** A 16×16 picture drawn crisp at `scale`; `wrong` pixels get a red outline, unknown ones a dim hatch. */
function Pixels({ img, palette, wrong, scale = 8, label, glow }: { img: (number | null)[]; palette: string[]; wrong?: boolean[]; scale?: number; label: string; glow?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = img.join(",") + (wrong ? wrong.map((w) => (w ? 1 : 0)).join("") : "");
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const k = 8;
    ctx.clearRect(0, 0, cv.width, cv.height);
    img.forEach((c, i) => {
      const x = (i % SIDE) * k;
      const y = Math.floor(i / SIDE) * k;
      if (c === null) {
        ctx.fillStyle = "rgba(255,255,255,.05)";
        ctx.fillRect(x, y, k, k);
        ctx.fillStyle = "rgba(255,255,255,.12)";
        ctx.fillRect(x + 3, y + 3, 2, 2);
        return;
      }
      ctx.fillStyle = palette[c % palette.length] ?? "#000";
      ctx.fillRect(x, y, k, k);
    });
    if (wrong) {
      ctx.strokeStyle = "#ff5a5f";
      ctx.lineWidth = 1.5;
      wrong.forEach((w, i) => w && ctx.strokeRect((i % SIDE) * k + 1, Math.floor(i / SIDE) * k + 1, k - 2, k - 2));
    }
  }, [key, palette]);
  return (
    <figure className={`gpu-pic${glow ? " glow" : ""}`}>
      <canvas ref={ref} width={SIDE * 8} height={SIDE * 8} className="forge-layout-width forge-layout-height" style={({ "--forge-layout-width": layoutLength(SIDE * scale), "--forge-layout-height": layoutLength(SIDE * scale) } as CSSProperties)} role="img" aria-label={label} />
      <figcaption>{label}</figcaption>
    </figure>
  );
}

/** Target and yours, side by side, for shader levels (X, Y → colour) and the frame finale. */
function ShaderPreview({ level, cases, painting }: { level: Level; cases: CaseResult[]; painting: number | null }) {
  const palette = level.frame?.palette ?? level.picture!.palette;
  const out = level.frame ? "C" : (level.picture!.out ?? level.outputs[0]!.label);
  const target = useMemo(() => targetOf(level), [level]);
  // while the check paints, show the live Screen itself
  const fb = painting !== null ? screenPixels(engine) : null;
  const mine = fb ? Array.from(fb) : imageOf(cases, out, "got");
  const known = mine.filter((c) => c !== null).length;
  const right = mine.filter((c, i) => c === target[i]).length;
  const wrong = painting === null && known ? mine.map((c, i) => c !== null && c !== target[i]) : undefined;
  return (
    <div className="gpu-preview">
      <Pixels img={target} palette={palette} label="Target" />
      <span className="gpu-arrow" aria-hidden>
        {right === target.length ? "=" : "≠"}
      </span>
      <Pixels img={mine} palette={palette} wrong={wrong} label={level.frame ? "Your Screen" : "Your shader"} glow={right === target.length} />
      <div className="gpu-meter">
        {painting !== null ? (
          <>
            <b>Rendering…</b>
            <small>
              tick {painting} · {right}/{target.length} pixels
            </small>
          </>
        ) : (
          <>
            <b>
              {right}/{target.length}
            </b>
            <small>pixels match</small>
          </>
        )}
        <span className="gpu-bar">
          <i className="forge-layout-width" style={({ "--forge-layout-width": layoutLength(`${(right / target.length) * 100}%`) } as CSSProperties)} />
        </span>
      </div>
    </div>
  );
}

/** One sentence about the first wrong pixel of a frame. */
function frameText(r: RunResult) {
  const bad = r.cases.filter((c) => !c.pass);
  if (!bad.length) return null;
  if (r.oscillating) return "Your circuit never settles: a loop keeps flipping.";
  if (bad.every((c) => c.got.C === "X") || bad.length === r.cases.length) {
    const blank = r.cases.every((c) => !c.got.C || c.got.C === "X");
    if (blank) return "The Screen stays dark. Wire X, Y, the colour C and CLK into it, and let a counter visit every pixel.";
  }
  const c = bad[0]!;
  return `${bad.length} of ${r.cases.length} pixels differ from the target. The first: (${c.inputs.X}, ${c.inputs.Y}) should be colour ${c.expected.C}, yours is ${c.got.C}.`;
}

/** The finale card: the frame your GPU drew, and the line the whole game was building to. */
function GpuDone({ level, result }: { level: Level; result: RunResult }) {
  const img = imageOf(result.cases, "C", "got");
  return (
    <div className="gpu-done">
      <Pixels img={img} palette={level.frame!.palette} scale={11} label="Rendered by your GPU" glow />
      <div className="gpu-done-text">
        <small>NAND → GPU</small>
        <b>You built a GPU.</b>
        <p>
          One NAND gate became logic, arithmetic, memory, a CPU, and now a GPU: a scanner that visits all {result.cases.length} pixels, a shader made of your own chips, and a
          framebuffer that holds the picture.
        </p>
      </div>
    </div>
  );
}
