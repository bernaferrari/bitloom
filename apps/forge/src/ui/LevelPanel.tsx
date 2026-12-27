import {MachinePerformance} from "./game/MachinePerformance";
import { gpuPreviewCopy } from "./gpuPreviewCopy";
import { SIDE, imageOf, targetOf } from "../game/pixelImage";
import {TruthSheet,foldedGoal} from "./game/TruthSheet";
import {CpuGuide} from "./game/CpuGuide";
import { EarnedLayout } from "./game/EarnedLayout";
import { usesEarnedLayout } from "../model/earnedLayout";
import { ChipPath } from "./game/ChipPath";
import { GateClue } from "./game/GateClue";
import { hasGateClue } from "../game/clueCircuit";
import { machineText } from "./machineText";
import { wiringGuide, guideText, returnPath } from "../state/machineLesson";
import { MachineWin } from "./game/MachineWin";
import { EarnedChip } from "./game/EarnedChip";
import { lessonSeen, markLessonSeen } from "../state/lessonsSeen";
import { levelText } from "./game/levelCopy";
import { layoutLength } from "../layoutStyle";
import { inputPractice } from "../state/inputInteraction";
import { canvasActivity } from "../state/canvasActivity";
import type { CSSProperties } from "react";
import { translate, tx, type Locale } from "../i18n";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LESSONS } from "../game/lessons";
import { levelById, type Level } from "../game/levels";
import { chipIdFor, chipOutlines, runLevel, screenPixels, type CaseResult, type RunResult } from "../game/runner";
import { scoreKind, scoreOf } from "../game/score";
import { markMilestone } from "../game/research";
import { CpuTicker, CpuTrace } from "../cpu8/CpuView";
import { failureText } from "../cpu8/harness";
import { diagnose, type Diagnosis } from "../game/diagnose";
import { HINTS } from "../game/hints";
import { hintReached, isAssisted, markTried, recordSolve, revealHint, usedHelp } from "../game/help";
import { ghostModeFor, placeHint, placeableHint } from "../game/solutions";
import { newParts } from "../game/toys";
import { clearGhost, ghost, withGhostChips } from "../game/ghost";
import { nextHintStep, pinName } from "../game/hintSteps";
import { commit, editor, engine, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { getProgress, saveProgress, saveProject } from "../state/storage";
import { circuitTiming } from "../sim/timing";
import { solveAchievements, unlockAchievements } from "../game/achievements";
import { startLevel } from "../state/startLevel";
import { ScoreCard } from "./game/ScoreSpread";
import { scoreText } from "./game/scoreCopy";
import { goToNode, notifyProgress, useResearch } from "./Objectives";
import { nextStep } from "./mapLayout";
import { puzzleCodeOf, puzzleNumberOf } from "../game/puzzleOrder";
import { plainGoal, specFormulas } from "../game/specFormula";
import { parText } from "./game/parText";
import { formatPs } from "../sim/timing";
import { achievementById, type AchievementId } from "../game/achievements";
import { specText } from "./game/specCopy";
import "./game/specPanel.css";
import { sfx } from "./sound";
import { usePartText, useT } from "./useT";
import { LIBRARY } from "../model/library";
import { electricalRevision, type ElectricalRevision } from "../sim/electrics";
import type { Circuit, Part } from "../model/types";
import { experimentStore } from "../state/experiments";
import { ExperimentPanel } from "./ExperimentPanel";
import { I } from "./icons";
import { startPlacing } from "./game/placing";
import { TutorialPulse } from "./game/TutorialPulse";
import { GOALS } from "../game/goals";
import { isArcLevel } from "../game/blueprintArc";
import { arcStatus, withArcGoals } from "../game/blueprintGoals";
import { ArcFreeBuild, ArcInside, ArcSteps, ArcWin } from "./game/ArcSteps";


/** Has the player started building? (Diagnosis waits until there is something to diagnose.) Locked parts, like a frame level's Screen, don't count. */
const hasWork = (c: Circuit) => c.wires.length > 0 || c.parts.some((p) => !LIBRARY[p.kind]?.boundary && !p.locked);

/** The picture hint in words: the one move the board is showing, and how far along the build is. */
function HintGuide({ total, whole, onWhole }: { total: number; whole: boolean; onWhole: (whole: boolean) => void }) {
  const locale = useStore(editor, (s) => s.locale);
  const pt = usePartText();
  const project = useStore(editor, (s) => s.project);
  const circuit = useStore(editor, (s) => s.project.circuits[s.active]);
  const drawn = useStore(ghost, (s) => s);
  const missing = placeableHint(drawn.parts, project);
  const step = circuit ? nextHintStep(circuit.parts, drawn.parts, drawn.wires) : null;
  if (!step || !circuit) return null;
  const full = withGhostChips(project);
  const nameOf = (part: Part) => (part.kind === "chip" ? full.circuits[String(part.props.circuit)]?.name ?? "" : pt.name(part.kind, LIBRARY[part.kind]?.name ?? part.kind));
  const all = [...circuit.parts, ...drawn.parts];
  const place = (parts: Part[]) => commit((c) => ({ ...c, parts: [...c.parts, ...parts] }));
  const n = total - drawn.parts.length - drawn.wires.length + 1;
  const canPlace = step.kind === "part" && missing.some((p) => p.id === step.part.id);
  return (
    <div className="lv-guide" data-hint-step={step.kind}>
      <small>{levelText(locale, "hintStep", { n, total })}</small>
      <p role="status">
        {step.kind === "part"
          ? levelText(locale, "hintAdd", { part: nameOf(step.part) })
          : levelText(locale, "hintConnect", { from: pinName(step.wire.from, all, full, nameOf), to: pinName(step.wire.to, all, full, nameOf) })}
      </p>
      <div className="lv-guide-actions">
        {canPlace && (
          <button type="button" className="lv-guide-do" onClick={() => place([step.part])}>
            {levelText(locale, "hintPlaceOne")}
          </button>
        )}
        {missing.length > 1 && (
          <button type="button" data-place-hint="" onClick={() => place(missing)}>
            {levelText(locale, "hintPlace")}
          </button>
        )}
        <button type="button" aria-pressed={whole} onClick={() => onWhole(!whole)}>
          {levelText(locale, whole ? "hintOne" : "hintWhole")}
        </button>
      </div>
    </div>
  );
}

export function LevelPanel() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const practicedProject = useStore(inputPractice, (s) => s.wireLitProject);
  const practiceReady = project.levelId !== "wire" || practicedProject === project.id;
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const parents = useStore(returnPath, s => s.ids);
  const guide = useStore(wiringGuide, s=>s.enabled);
  const machine = useStore(editor, (s) => s.machineMode === "level");
  const experiment = useStore(experimentStore, (s) => s.session);
  const placing = useStore(editor, (s) => s.placing);
  const pointerActive = useStore(canvasActivity, (s) => s.active);
  // A press on this card is not a canvas gesture: the stage marks every press as canvas activity,
  // so remember presses that start here and keep the card's feedback steady under the finger.
  const pressInCard = useRef(false);
  useEffect(() => {
    const reset = () => {
      pressInCard.current = false;
    };
    window.addEventListener("pointerdown", reset, true);
    return () => window.removeEventListener("pointerdown", reset, true);
  }, []);
  const canvasBusy = (pointerActive && !pressInCard.current) || !!placing;
  const experimentActive = !!experiment;
  const id = useId();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const level = levelById(project.levelId);
  const [result, setResult] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [panel, setPanel] = useState<"table" | "learn" | "hint" | "clue" | null>(null);
  const [rung, setRung] = useState(0);
  const [reached, setReached] = useState(-1);
  const [wholeHint, setWholeHint] = useState(false);
  const [hintTotal, setHintTotal] = useState(0);
  const [settled, setSettled] = useState(false);
  const [explore, setExplore] = useState(false);
  /** "Try again": the solved board this attempt started from. The check waits until the board changes. */
  const [improveFrom, setImproveFrom] = useState<ElectricalRevision | null>(null);
  /** Your best on this puzzle before the latest solve, to say "New best" honestly. */
  const [previousBest, setPreviousBest] = useState<number | undefined>(undefined);
  /** Achievements this solve unlocked: one quiet line in the result strip, never a pop. */
  const [earned, setEarned] = useState<AchievementId[]>([]);
  /** Phones: the spec is a compact sheet that opens on demand. Desktop always shows it whole. */
  const [open, setOpen] = useState(false);
  const confirmed = useRef<{ projectId: string; revision: ElectricalRevision; result: RunResult } | null>(null);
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
    // The idea comes before the test: a new puzzle opens with its lesson. The first two teach step by step instead.
    const teach = !!level && !machine && level.id !== "wire" && level.id !== "not" && !!LESSONS[level.id] && !getProgress()[level.id] && !lessonSeen(level.id);
    setPanel(teach ? "learn" : null);
    const seen = teach ? setTimeout(() => markLessonSeen(level.id), 1500) : undefined;
    setExplore(false);
    setImproveFrom(null);
    setPreviousBest(undefined);
    setEarned([]);
    setOpen(false);
    confirmed.current = null;
    const r = level ? Math.min(hintReached(level.id), (HINTS[level.id]?.length ?? 0) - 1) : -1;
    setReached(r);
    setRung(Math.max(0, r));
    return () => clearTimeout(seen);
  }, [level?.id]);
  const circuit = project.circuits[project.main];
  const revision = electricalRevision(project);
  // A layout gesture cannot invalidate an electrical result.
  useEffect(() => {
    setResult(null);
    setPlaying(null);
    setPainting(null);
    stopPaint();
    stopCheck();
  }, [revision, experimentActive]);
  // Diagnosis speaks only once the player pauses, never mid-gesture.
  useEffect(() => {
    setSettled(false);
    if (canvasBusy) return;
    const tm = setTimeout(() => setSettled(true), 1400);
    return () => clearTimeout(tm);
  }, [revision, canvasBusy]);
  useEffect(() => {
    if (!canvasBusy || !result || shown >= result.cases.length) return;
    stopPaint();
    stopCheck();
    setResult(null);
    setPlaying(null);
    setPainting(null);
  }, [canvasBusy]);
  // Live checking: every electrical edit re-runs the tests silently, so rows go green as you build.
  // (CPU levels stop at the first failing program while you build: the full run happens on the check.)
  const live = useMemo(() => (level && active === revision.source.main ? withArcGoals(level, revision.source, runLevel(level, revision.source, { fast: true })) : null), [level, revision, active]);
  const livePass = !!live?.pass;
  // No "Test" button: the moment the circuit is right, the check plays by itself
  // (after a short beat, so a half-placed wire never triggers it mid-gesture).
  const autoTest = useRef<() => void>(() => {});
  useEffect(() => {
    if (!livePass || !practiceReady || canvasBusy || experimentActive || project.sandbox) return;
    // Trying again: the board you just solved stays as it is until you change something.
    if (improveFrom && improveFrom === revision) return;
    const cached = confirmed.current;
    if (cached && cached.projectId === project.id && cached.revision === revision) {
      setResult(cached.result);
      setShown(cached.result.cases.length);
      return;
    }
    sfx("pass");
    const tm = setTimeout(() => autoTest.current(), machine ? 110 : 450);
    return () => clearTimeout(tm);
  }, [livePass, practiceReady, canvasBusy, revision, project.id, project.sandbox, experimentActive, improveFrom, machine]);

  const solvedNow = !!(result?.pass && result && shown >= result.cases.length);
  // Rungs 3 and 4 can draw the circuit as a ghost on the canvas.
  const ghostMode = level && !experimentActive && panel === "hint" && !solvedNow && active === project.main ? ghostModeFor(level.id, rung) : null;
  const ownsGhost = useRef(false);
  // Opening a picture (or the next one) brings all of it into view.
  useEffect(() => {
    if (ghostMode) requestFit();
  }, [ghostMode, level?.id]);
  useEffect(() => {
    if (level && ghostMode && circuit) {
      const chips = chipOutlines(level, project);
      const { parts, wires, total } = placeHint(level, circuit, { ...project, circuits: { ...chips, ...project.circuits } }, ghostMode);
      ghost.set({ parts, wires, chips, step: wholeHint ? undefined : nextHintStep(circuit.parts, parts, wires) });
      setHintTotal(total);
      ownsGhost.current = true;
    } else if (ownsGhost.current) {
      clearGhost();
      ownsGhost.current = false;
    }
  }, [level, ghostMode, circuit, project, wholeHint]);
  useEffect(
    () => () => {
      if (ownsGhost.current) clearGhost();
    },
    [],
  );

  // The upgrade puzzle follows you into the chip: what a change there means, and the way back.
  if (level?.id === "upgrade" && active !== project.main && project.circuits[active]?.isChip) return <ArcInside chipId={active} />;
  if (!level || active !== project.main || !circuit) return null;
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
    if (canvasActivity.get().active || current.placing || experimentStore.get().session || current.project.sandbox || current.project.id !== project.id || electricalRevision(current.project) !== revision) return;
    setShown(r.cases.length);
    if (!r.pass) {
      if (level.cpu) return setPanel("table");
      // park the circuit on the most telling wrong row, so what you see is what failed
      const dg = diagnose(level, r, circuit);
      show(r.cases[dg?.row ?? r.cases.findIndex((x) => !x.pass)]);
      return;
    }
    setPanel(null);
    // End the check on a row that lights an output, so the moment of success shows a lit light.
    if (level.fn) show([...r.cases].reverse().find((c) => Object.values(c.expected).some((v) => v === 1)));
    confirmed.current = { projectId: project.id, revision, result: r };
    const before = getProgress()[level.id]?.best;
    setPreviousBest(before);
    setImproveFrom(null);
    // `best` is the level's score: gates, delay or gates × delay (lower is better in every unit)
    saveProgress(level.id, { best: scoreOf(level, r), solvedAt: Date.now(), main: current.project.main, circuits: current.project.circuits });
    recordSolve(level.id, usedHelp(level.id) || usesEarnedLayout(circuit));
    setEarned(unlockAchievements(
      solveAchievements(
        { level, gates: r.gates, critical: r.critical, ps: Math.round(circuitTiming(circuit, project).periodPs), previousBest: before, circuit },
        getProgress(),
        isAssisted,
      ),
    ));
    newParts(level).forEach(markTried);
    saveProject(current.project);
    notifyProgress();
    sfx("success");
    if (level.frame) {
      // the GPU milestone at the end of the map
      markMilestone("gpu");
      notifyProgress();
    }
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
    const r = withArcGoals(level, project, runLevel(level, project));
    setResult(r);
    setShown(0);
    // The first lesson ends on the light the learner actually turned on.
    if ((level.id === "wire" || (machine && level.id === "not")) && r.pass) { finish(r); return; }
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
  // The blueprint arc's steps speak first: no wiring advice while the copies to wire don't exist yet.
  const arcWaiting = level.id === "repeat4" && arcStatus(level.id, project, { critical: 0 }).copies < 4;
  const liveWhy = quiet && live && !live.pass && hasWork(circuit) && !arcWaiting ? diagnose(level, live, circuit) : null;
  // In the arc, "wire this pin" is the current step already; the card only adds advice the steps don't give.
  const stepSaysIt = isArcLevel(level.id) && (liveWhy?.key === "unwiredOut" || liveWhy?.key === "unwiredIn");
  const why: Diagnosis | null = failed && !canvasBusy ? diagnose(level, failed, circuit) : stepSaysIt ? null : liveWhy;
  // CPU levels: the harness names the first cycle that went wrong (unless a pin isn't even wired yet)
  const cpuRuns = (failed ?? (result && !done ? null : live))?.cpu;
  const pinWhy = why?.key === "unwiredOut" || why?.key === "unwiredIn";
  const shownWhy = level.cpu && !pinWhy ? null : why;
  const cpuBad = level.cpu && !canvasBusy && panel !== "table" && why?.key !== "unwiredOut" && why?.key !== "unwiredIn" && (failed || (quiet && hasWork(circuit))) ? cpuRuns?.find((r) => !r.pass) : undefined;
  const whyCase = why?.row !== undefined ? (failed ?? live)?.cases[why.row] : undefined;
  // Frame levels: say which pixels are wrong instead of the truth-table diagnosis
  const frameRun = level.frame && !canvasBusy && (failed || (quiet && hasWork(circuit))) ? (failed ?? live) : null;
  const frameWhy = frameRun && !frameRun.pass ? frameText(frameRun, locale) : null;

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
  };

  const nands = circuit.parts.filter((part) => part.kind === "nand");
  const firstGate = level.id === "not" && nands.length <= 1;
  const inputCount = nands[0] ? ["i0", "i1"].filter((pin) => circuit.wires.some((wire) => wire.from.part === "io_A" && wire.to.part === nands[0]!.id && wire.to.pin === pin)).length : 0;
  const gateStep = nands.length === 0 ? 1 : inputCount < 2 ? 2 : 3;
  const tutorial = level.id === "wire" ? { n: livePass ? 2 : 1, total: 2 } : firstGate ? { n: gateStep, total: 3 } : null;
  const goal = tx(GOALS[level.id] ?? level.story, locale);
  // The one instruction for right now: it lives here, not in a bubble on the board.
  const stepText =
    machine && livePass && practiceReady ? null :
    machine && firstGate && gateStep === 2 && inputCount === 0 && !guide ? guideText[locale][0] :
    level.id === "wire"
      ? t(livePass ? "tutorial.flip" : "game.wireConnect")
      : firstGate
        ? t(gateStep === 1 ? (globalThis.matchMedia?.("(pointer: coarse)").matches ? "game.pickNandTouch" : placing?.kind === "nand" ? "tutorial.placeOnCanvas" : "game.placeNandFromBar") : gateStep === 2 ? "tutorial.nandInputs" : "tutorial.nandOutput")
        : null;
  const lesson = LESSONS[level.id];
  // Follow the switches themselves, including edits on the board and the handheld.
  // Only combinational cases can be reproduced without replaying a history of clock edges.
  const switches = level.fn ? inputs.map((label) => {
    const part = inPart(label);
    return part ? engine.getInput(part.id) : undefined;
  }) : null;
  const currentCase = switches ? rows.find((row) => inputs.every((label, i) => row.inputs[label] === switches[i])) : undefined;
  const currentFailure = currentCase && !currentCase.pass ? currentCase : undefined;
  const pointCase = failed || why ? currentFailure ?? whyCase ?? rows.find((c) => !c.pass) : undefined;
  const rowText = pointCase && !level.cpu && !level.frame ? caseText(pointCase, inputs, outputs, t, locale) : null;
  const showFail = !frameWhy && !cpuBad && !shownWhy && failed && !level.cpu && !level.frame;
  const levelNo = puzzleNumberOf(level.id);
  const code = puzzleCodeOf(level.id);
  const parent = levelById(parents.at(-1));
  const title = tx(level.title, locale);
  const formulas = specFormulas(level);
  // A goal that already states the formula keeps only its plain words under it.
  const plain = machine && level.id === "wire" ? machineText(locale).firstPower : formulas ? plainGoal(goal) : goal;
  // Factorio-style: the cost of what you built, calmly, next to our best. Improving is optional.
  const gatesText = (n: number) => (n === 1 ? t("game.gatesOne") : t("game.gatesMany", { n }));
  const stepsText = (n: number) => (n === 1 ? t("game.stepsOne") : t("game.stepsMany", { n }));
  const kind = scoreKind(level);
  /** The level's score in words: "4 gates", "3 steps" (gates × delay has no short unit). */
  const formatScore = (n: number) => (kind === "gates" ? gatesText(n) : kind === "delay" ? stepsText(n) : null);
  const par = parText(level, t, machine);
  const scoredBoard = solved && result && !level.cpu && !level.frame && level.id !== "wire";
  const mine = scoredBoard ? { gates: result.gates, ps: Math.round(circuitTiming(circuit, project).periodPs) } : null;
  const score = result && scoredBoard ? scoreOf(level, result) : null;
  const parState = score === null ? null : score < level.par ? "underPar" : score === level.par ? "atPar" : "overPar";
  const savedProgress = getProgress();
  const savedBest = savedProgress[level.id]?.best;
  const improving = !!improveFrom && !solved;
  const improved = score !== null && previousBest !== undefined && score < previousBest;
  const tryAgain = () => {
    stopCheck();
    setImproveFrom(revision);
    setResult(null);
    setPanel(null);
    setExplore(false);
  };
  // Small truth tables sit in the spec itself, ticking live; larger ones open from "Truth table".
  const inlineTable = !level.cpu && !level.frame && level.id !== "wire" && rows.length > 0 && rows.length <= 8;
  const rowsPassed = result ? rows.slice(0, shown).filter((c) => c.pass).length : right;
  const markOf = (c: CaseResult, i: number): "pass" | "fail" | "idle" => {
    if (result) return i < shown ? (c.pass ? "pass" : "fail") : "idle";
    if (!live) return "idle";
    if (c.pass) return "pass";
    return quiet && hasWork(circuit) ? "fail" : "idle";
  };
  const isOpen = open;

  const expandedTable = panel==="table"&&!level.cpu&&!level.frame&&!inlineTable;
  const table = (
    <table className="cs-spec-table" data-interactive={!!level.fn || undefined}>
      {level.fn && <caption><span>{specText(locale, "chooseRow")}</span></caption>}
      <thead>
        <tr>
          {inputs.map((l,i) => (
            <th key={l} data-arg={i} style={({"--pin-left":"var(--arg-"+i+", auto)"} as CSSProperties)}>{l}</th>
          ))}
          {outputs.map((l, k) => (
            <th key={l} className={`cs-spec-out${k === 0 ? " cs-spec-split" : ""}`}>
              {l}
            </th>
          ))}
          <th className="cs-spec-mark-col" aria-label={specText(locale, "rows", { n: rowsPassed, total })} />
        </tr>
      </thead>
      <tbody>
        {rows.map((c, i) => {
          const mark = markOf(c, i);
          const glyph = mark === "pass" ? "✓" : mark === "fail" ? "✗" : "·";
          return (
            <tr key={i} data-mark={mark} data-current={c === currentCase || undefined} data-point={c === pointCase || undefined}>
              {inputs.map((l,k) => (
                <td key={l} data-arg={k} style={({"--pin-left":"var(--arg-"+k+", auto)"} as CSSProperties)}>{c.inputs[l] ?? "·"}</td>
              ))}
              {outputs.map((l, k) => (
                <td key={l} className={k === 0 ? "cs-spec-split" : undefined}>
                  {c.expected[l] ?? "·"}
                  {mark === "fail" && c.got[l] !== c.expected[l] && c.expected[l] !== undefined ? <span className="cs-spec-got">≠{c.got[l]}</span> : null}
                </td>
              ))}
              <td className="cs-spec-mark">
                {level.fn ? (
                  <button
                    type="button"
                    className="cs-spec-try"
                    onClick={() => show(c)}
                    aria-pressed={c === currentCase}
                    aria-label={specText(locale, "tryRow", { n: i + 1 })}
                    title={specText(locale, "tryRow", { n: i + 1 })}
                  >
                    {glyph}
                  </button>
                ) : (
                  glyph
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  const earnedTitles = earned.flatMap((a) => {
    const found = achievementById(a);
    return found ? [tx(found.title, locale)] : [];
  });
  const earnedLine = earnedTitles.length ? scoreText(locale, "unlocked", { title: earnedTitles.join(", ") }) : "";

  return (
    <>
    <section
      onPointerDownCapture={() => { pressInCard.current = true; }}
      className={`lv-card cs-goal cs-spec${solved && !experimentActive ? " solved" : ""}${failed && !experimentActive ? " failed" : ""}`}
      data-open={isOpen || undefined}
      aria-label={t("game.levelTitle", { n: code || levelNo, title })}
    >
      <header className="cs-spec-head">
        {code && <code className="cs-spec-id">{code}</code>}
        <h2 className="cs-spec-title">{title}</h2>
        {!experimentActive && (
          <>
            {/* Phones: the folded sheet still shows the score at a glance. */}
            {!solved && level.id !== "wire" && !level.cpu && !level.frame && <code className="cs-spec-tally" aria-hidden>{rowsPassed}/{total}</code>}
            <button type="button" className="cs-spec-fold" aria-expanded={isOpen} aria-controls={`${id}-body`} aria-label={specText(locale, isOpen ? "hideSpec" : "showSpec")} onClick={() => setOpen(!open)}>
              <I.chevronDown size={16} aria-hidden className={`cs-goal-caret${isOpen ? " open" : ""}`} />
            </button>
          </>
        )}
      </header>

      {!experimentActive && solved ? (
        <div className="cs-result" role="status">
          <p className="cs-result-line">
            <I.check size={14} aria-hidden className="cs-result-check" />
            <b>{specText(locale, "solved")}</b>
            {mine && (
              <code>
                {gatesText(mine.gates)} · {formatPs(mine.ps)}
              </code>
            )}
          </p>
          {(par || parState || improved) && mine && (
            <p className="cs-result-sub" data-state={parState ?? undefined}>
              {[par ? `${specText(locale, "par")} ${par}` : null, parState ? specText(locale, parState) : null, improved && previousBest !== undefined ? scoreText(locale, "newBest", { value: formatScore(previousBest) ?? String(previousBest) }) : null].filter(Boolean).join(" · ")}
            </p>
          )}
          {machine && <MachineWin first={previousBest===undefined} level={level} locale={locale} start={startLevel} cases={result?.cases} />}
          {!machine && level.id === "wire" && <p className="cs-result-note">{t("tutorial.learned")}</p>}
          {!machine && level.unlock && <EarnedChip level={level} cases={result?.cases} locale={locale} />}
          {isArcLevel(level.id) && <ArcWin levelId={level.id} />}
          {machine && mine && <MachinePerformance level={level} project={project} locale={locale}/>}
          {!machine && mine && result && (
            <ScoreCard
              level={level}
              locale={locale}
              mine={mine}
              score={scoreOf(level, result)}
              yours={{ label: t("game.yours"), text: `${gatesText(result.gates)} · ${stepsText(result.critical)}` }}
            />
          )}
          {earnedLine && <p className="cs-result-note">{earnedLine}</p>}
          {!machine && lesson && level.id !== "wire" && (
            <details className="cs-result-why">
              <summary>{levelText(locale, "whyItWorks")}</summary>
              <p>{tx(lesson.deeper, locale)}</p>
            </details>
          )}
          {!machine && <UpNext level={level} />}
          <div className="cs-result-actions">
            {!machine && <ContinueLevel level={level} />}
            {scoredBoard && (
              <button type="button" className="btn cs-result-improve" title={specText(locale, "improveTip")} onClick={tryAgain}>
                {specText(locale, "improve")}
              </button>
            )}
            {level.id !== "wire" && (
              <button type="button" className="cs-spec-link" aria-expanded={explore} aria-controls={`${id}-experiment`} onClick={() => setExplore(!explore)}>
                {t("level.explore")}
                <I.chevronDown size={14} aria-hidden className={`cs-goal-caret${explore ? " open" : ""}`} />
              </button>
            )}
          </div>
          {level.id === "upgrade" && <ArcFreeBuild />}
          {level.frame ? (
            <details className="cs-level-built"><summary>{t("level.built")}</summary><GpuDone level={level} result={result!} locale={locale} /></details>
          ) : result?.cpu ? (
            <details className="cs-level-built"><summary>{t("level.built")}</summary><div className={`cpu-done${level.id === "minibeta" ? " finale" : ""}`}>
              <p>
                {levelText(locale, "cpuDone", { programs: result.cpu.length, n: result.cpu.reduce((n, r) => n + r.cycles.length, 0) })}
                {level.id === "minibeta" ? ` ${levelText(locale, "cpuOwn")}` : ""}
              </p>
            </div></details>
          ) : null}
        </div>
      ) : !experimentActive ? (
        <div className="cs-spec-body" id={`${id}-body`}>
          {machine && parent && (
            <button type="button" className="cs-spec-link" onClick={() => {
              saveProject(project);
              startLevel(parent, true, parents.slice(0, -1));
            }}><I.arrowLeft size={14} /> {tx(parent.title, locale)}</button>
          )}
          {improving && savedBest !== undefined && (
            <p className="cs-spec-improve" role="status">
              <span>
                {scoreText(locale, "improving", { value: formatScore(savedBest) ?? String(savedBest) })}
                {savedBest > level.par && formatScore(level.par) ? ` ${scoreText(locale, "improvingTarget", { value: formatScore(level.par)! })}` : ""}
              </span>
              {improveFrom === revision && (
                <button type="button" className="cs-spec-link" onClick={() => setImproveFrom(null)}>
                  {scoreText(locale, "showResult")}
                </button>
              )}
            </p>
          )}
          {formulas ? (
            <div className="cs-spec-formula">
              {formulas.map((f) => (
                <code key={f}>{f}</code>
              ))}
            </div>
          ) : null}
          {expandedTable&&plain.length>120?<details data-spec-goal-toggle=""><summary>{foldedGoal(locale)}</summary><p className="lv-goal cs-spec-goal">{plain}</p></details>:<p className={formulas ? "cs-spec-plain" : "lv-goal cs-spec-goal"}>{plain}</p>}
          {machine && hasGateClue(level.id) && (
            <GateClue
              key={level.id}
              id={level.id}
              locale={locale}
              project={project}
              inputs={[switches?.[0] ?? 0, switches?.[1] ?? 0]}
              expanded={panel === "clue"}
              toggle={() => {
                setPanel(panel === "clue" ? null : "clue");
                if (reached < 0) {
                  revealHint(level.id, 0);
                  setReached(0);
                }
              }}
              reveal={() => {
                const last = Math.max(0, hints.length - 1);
                revealHint(level.id, last);
                setReached(last);
              }}
            />
          )}
          {machine && !panel && <CpuGuide key={`cpu-${level.id}`} locale={locale} level={level} apply={inputs=>show({inputs})}/>}
          {machine && panel !== "clue" && <EarnedLayout level={level} locale={locale} project={project}><ChipPath level={level} locale={locale} ready={dep => !!project.circuits[chipIdFor(dep)] || (!!levelById(dep)?.cpu && !!savedProgress[dep]?.circuits[savedProgress[dep]!.main])} build={dep => {
            saveProject(project);
            startLevel(dep, true, [...parents, level.id]);
          }} /></EarnedLayout>}
          {isArcLevel(level.id) && <ArcSteps levelId={level.id} live={live} />}
          {(level.picture || level.frame) && <ShaderPreview locale={locale} level={level} cases={(result && done ? result : live)?.cases ?? []} painting={painting} />}
          {inlineTable ? (
            <div className="cs-spec-table-wrap">{table}</div>
          ) : level.id !== "wire" && !level.picture && !level.frame ? (
            <div className="cs-spec-progress" role="progressbar" aria-label={t("level.correctProgress", { n: right, total })} aria-valuemin={0} aria-valuemax={total} aria-valuenow={right} aria-valuetext={t("level.correctProgress", { n: right, total })}>
              <span className="cs-spec-bar">
                <i className="forge-layout-width" style={({ "--forge-layout-width": layoutLength(`${(rowsPassed / Math.max(1, total)) * 100}%`) } as CSSProperties)} />
              </span>
              <code className="cs-spec-count">{specText(locale, "rows", { n: rowsPassed, total })}</code>
            </div>
          ) : null}
          {playing !== null && result?.cpu?.[playing] && <CpuTicker key={playing} run={result.cpu[playing]!} ms={Math.max(260, Math.min(1100, 5200 / result.cpu.length))} onDone={() => played(playing)} label={`${playing + 1}/${result.cpu.length} · ${result.cpu[playing]!.name}`} />}
          {frameWhy ? (
            <p className={`lv-why cs-spec-why${failed ? " failed" : ""}`}>
              {failed ? <b>{t("level.fail")}. </b> : null}
              {frameWhy}
            </p>
          ) : cpuBad ? (
            <button type="button" className={`lv-why cs-spec-why${failed ? " failed" : ""}`} onClick={() => setPanel("table")}>
              {failed ? <b>{t("level.fail")}. </b> : null}
              {cpuBad.name}: {failureText(cpuBad)}
            </button>
          ) : shownWhy || showFail ? (
            <button
              type="button"
              className={`lv-why cs-spec-why${failed ? " failed" : ""}`}
              title={t("game.showRow")}
              onClick={() => {
                if (!inlineTable) setPanel("table");
                show(pointCase);
              }}
            >
              <span>
                {failed ? <b>{t("level.fail")}. </b> : null}
                {shownWhy ? t(`diag.${shownWhy.key}`, shownWhy.vars) : null}
              </span>
              {rowText && <code className="cs-spec-row">{rowText}</code>}
            </button>
          ) : null}
          {stepText && (
            <p className="cs-spec-step" role="status">
              {tutorial && !(machine && firstGate && !guide) && <code className="cs-spec-step-num">{tutorial.n}/{tutorial.total}</code>}
              <span>{stepText}</span>
              {machine && firstGate && gateStep > 1 && (
                <button type="button" className="cs-spec-link" aria-pressed={guide} onClick={()=>{
                  if (!guide) { const last = Math.max(0,hints.length-1); revealHint(level.id,last); setReached(last); }
                  wiringGuide.set({enabled:!guide});
                }}>{guideText[locale][guide ? 2 : 1]}</button>
              )}
              {firstGate && gateStep === 1 && placing?.kind !== "nand" && (
                <button type="button" className="cs-spec-link" onClick={() => startPlacing({ kind: "nand" })}>
                  {t("tutorial.placeNand")}
                </button>
              )}
            </p>
          )}
          <div className="cs-spec-foot">
            {par && (
              <code className="cs-spec-par">
                {specText(locale, "par")} {par}
              </code>
            )}
            <span className="cs-spec-tools">
              {hints.length > 0 && (
                <button type="button" className={`cs-spec-tool${panel === "hint" ? " on" : ""}`} onClick={openHint} aria-pressed={panel === "hint"}>
                  {t("level.hint")}
                </button>
              )}
              {lesson && (
                <button type="button" className={`cs-spec-tool${panel === "learn" ? " on" : ""}`} onClick={() => setPanel(panel === "learn" ? null : "learn")} aria-pressed={panel === "learn"}>
                  {t("level.learn")}
                </button>
              )}
              {level.id !== "wire" && !inlineTable && (
                <button type="button" className={`cs-spec-tool${panel === "table" ? " on" : ""}`} onClick={() => setPanel(panel === "table" ? null : "table")} aria-pressed={panel === "table"}>
                  {t("game.truthTable")}
                </button>
              )}
            </span>
          </div>
        </div>
      ) : null}

      <div id={`${id}-experiment`}><ExperimentPanel showLaunch={solved && explore && !experimentActive} /></div>

      {!experimentActive && !solved && panel === "hint" && hints.length > 0 && (
        <div className="lv-extra cs-goal-extra lv-ladder">
          <div className="lv-rungs" role="tablist" aria-label={t("hint.of", { n: rung + 1, total: hints.length })}>
            {hints.map((_, i) => (
              <button type="button" key={i} id={`${id}-hint-${i}`} role="tab" aria-selected={i === rung} aria-controls={`${id}-hint-content`} tabIndex={i === rung ? 0 : -1} aria-label={t("hint.goTo", { n: i + 1 })} disabled={i > reached} className={`lv-rung${i === rung ? " on" : ""}${i <= reached ? " seen" : ""}`} onClick={() => setRung(i)} onKeyDown={(e) => {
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
          {ghostMode && <HintGuide total={hintTotal} whole={wholeHint} onWhole={setWholeHint} />}
          {(rung === 0 || rung < hints.length - 1) && (
          <div className="lv-ladder-foot">
            {rung === 0 && <small className="lv-free">{t("level.hintWelcome")}</small>}
            {rung < hints.length - 1 && (
              <button type="button" className="lv-more" onClick={moreHelp}>
                {t("hint.more")}
              </button>
            )}
          </div>
          )}
        </div>
      )}
      {!experimentActive && !solved && panel === "learn" && lesson && (
        <div className="lv-extra cs-goal-extra">
          {GOALS[level.id] && <p className="cs-goal-story">{tx(level.story, locale)}</p>}
          <p>{tx(lesson.simple, locale)}</p>
          <details>
            <summary>{t("level.deeper")}</summary>
            <p>{tx(lesson.deeper, locale)}</p>
          </details>
        </div>
      )}
      {!experimentActive && !solved && panel === "table" && level.cpu && <div className="lv-extra cs-goal-extra cpu-extra">{cpuRuns?.length ? <CpuTrace runs={cpuRuns} /> : <p>{levelText(locale, "cpuEmpty")}</p>}</div>}
      {!experimentActive && !solved && panel === "table" && level.frame && (
        <div className="lv-extra cs-goal-extra">
          <p>{levelText(locale, "frameCheck", { n: level.frame.cycles })}</p>
        </div>
      )}
      {!experimentActive && !solved && expandedTable && <TruthSheet title={title} locale={locale} rows={rows.length} failures={rows.filter((c,i)=>markOf(c,i)==="fail").length}>{table}</TruthSheet>}
    </section>
    {!experimentActive && !solved && !machine && <TutorialPulse />}
    </>
  );
}

/** "A=1 B=0 → Y=1": the row to look at, in the same words as the switches and lights. */
function caseText(c: CaseResult, inputs: string[], outputs: string[], t: (key: string, vars?: Record<string, string | number>) => string, locale: Locale) {
  const ins = inputs.map((l) => `${l}=${c.inputs[l] ?? "·"}`).join(" ");
  const wrong = outputs.filter((l) => c.expected[l] !== undefined && c.got[l] !== c.expected[l]);
  const outs = (wrong.length ? wrong : outputs).map((l) => {
    const expected = c.expected[l] ?? "·";
    return c.got[l] === undefined
      ? t("game.shouldBe", { out: l, v: String(expected) })
      : specText(locale, "compareRow", { out: l, got: c.got[l], expected });
  }).join(", ");
  return `${ins} → ${outs}`;
}

/** What the Next button opens: the puzzle's id, name and goal, so there is a reason to go on. */
function UpNext({ level }: { level: Level }) {
  const locale = useStore(editor, (s) => s.locale);
  const { state, objectives } = useResearch();
  const next = level.frame || level.id === "minibeta" ? undefined : nextStep(state, objectives);
  const puzzle = next?.kind === "level" ? levelById(next.ref) : undefined;
  if (!puzzle) return null;
  return (
    <p className="cs-result-next">
      <small>{levelText(locale, "upNext")}</small>
      <span><code>{puzzleCodeOf(puzzle.id)}</code> <b>{tx(puzzle.title, locale)}</b></span>
      <span>{tx(GOALS[puzzle.id] ?? puzzle.story, locale)}</span>
    </p>
  );
}

function ContinueLevel({ level }: { level: Level }) {
  const t = useT();
  const { state, objectives } = useResearch();
  // The same single next step as Home and the Puzzle map, so "Next" never disagrees with them.
  const next = nextStep(state, objectives);
  const proceed = () => {
    if (level.frame) editor.set({ screen: "journey" });
    else if (level.id === "minibeta") editor.set({ screen: "programs", programId: undefined });
    else if (next) goToNode(next);
    else editor.set({ screen: "journey" });
  };
  const label = level.frame || level.id === "minibeta" ? t("level.continue") : t("game.nextLevel");
  return <button type="button" className="btn primary lv-next cs-goal-next" data-modal-autofocus onClick={proceed}>{label} <I.arrowRight size={16} aria-hidden /></button>;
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
        ctx.fillStyle = "rgba(31,37,48,.05)";
        ctx.fillRect(x, y, k, k);
        ctx.fillStyle = "rgba(31,37,48,.16)";
        ctx.fillRect(x + 3, y + 3, 2, 2);
        return;
      }
      ctx.fillStyle = palette[c % palette.length] ?? "#000";
      ctx.fillRect(x, y, k, k);
    });
    if (wrong) {
      ctx.strokeStyle = "#e5484d";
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
function ShaderPreview({ level, cases, painting, locale }: { level: Level; cases: CaseResult[]; painting: number | null; locale: Locale }) {
  const copy = gpuPreviewCopy[locale];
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
      <Pixels img={target} palette={palette} label={copy.target} />
      <span className="gpu-arrow" aria-hidden>
        {right === target.length ? "=" : "≠"}
      </span>
      <Pixels img={mine} palette={palette} wrong={wrong} label={level.frame ? copy.screen : copy.shader} glow={right === target.length} />
      <div className="gpu-meter" role="status">
        {painting !== null ? (
          <>
            <b>{copy.rendering}</b>
            <small>
              {copy.tick} {painting} · {right}/{target.length} {copy.pixels}
            </small>
          </>
        ) : (
          <>
            <b>
              {right}/{target.length}
            </b>
            <small>{copy.match}</small>
            {level.frame && right > 0 && mine.every(c => c === 0) && <small>{copy.blank}</small>}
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
function frameText(r: RunResult, locale: Locale) {
  if (r.oscillating) return r.settleFailure === "budget" ? translate(locale, "diag.budget") : levelText(locale, "frameLoop");
  const bad = r.cases.filter((c) => !c.pass);
  if (!bad.length) return null;
  if (bad.every((c) => c.got.C === "X") || bad.length === r.cases.length) {
    const blank = r.cases.every((c) => !c.got.C || c.got.C === "X");
    if (blank) return levelText(locale, "frameDark");
  }
  const c = bad[0]!;
  return levelText(locale, "frameWrong", { n: bad.length, total: r.cases.length, x: String(c.inputs.X), y: String(c.inputs.Y), want: String(c.expected.C), got: String(c.got.C) });
}

/** The finale card: the frame your GPU drew, and the line the whole game was building to. */
function GpuDone({ level, result, locale }: { level: Level; result: RunResult; locale: Locale }) {
  const img = imageOf(result.cases, "C", "got");
  return (
    <div className="gpu-done">
      <Pixels img={img} palette={level.frame!.palette} scale={11} label={levelText(locale, "gpuFrame")} glow />
      <div className="gpu-done-text">
        <small>NAND → GPU</small>
        <b>{levelText(locale, "gpuBuilt")}</b>
        <p>
          {levelText(locale, "gpuStory", { n: result.cases.length })}
        </p>
      </div>
    </div>
  );
}
