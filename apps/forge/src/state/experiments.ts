import { levelById } from "../game/levels";
import { runLevel, type CaseResult } from "../game/runner";
import { LIBRARY } from "../model/library";
import { translate } from "../i18n";
import type { Project } from "../model/types";
import { sameElectrics } from "../sim/electrics";
import { Engine } from "../sim/engine";
import { editor, engine, loadProject, openCircuit, requestFit, type EditorState } from "./editor";
import { createStore, uid } from "./store";
import { listProjects, loadStored, saveProject } from "./storage";

export type ExperimentGoal = "smaller" | "faster" | "throughput";
export interface ExperimentValidationResult {
  pass: boolean;
  gates?: number;
  critical?: number;
  cases?: number | readonly ({ pass: boolean } & Partial<Omit<CaseResult, "pass">>)[];
  oscillating?: boolean;
  rate?: number;
}
export interface ExperimentValidation {
  label: string;
  /** A completed workshop line, captured before the live workshop advances to its next order. */
  sourceProject?: Project;
  check: (project: Project) => ExperimentValidationResult;
  targetRate?: number;
  /** Only combinational checkers may offer one-row replay; sequential cases need their history. */
  replayInputs?: boolean;
}
export interface ExperimentMeasure {
  gates: number;
  critical: number;
  path: string[];
  rate?: number;
}
export interface ExperimentCheck {
  status: "passed" | "failed" | "unchecked" | "error";
  cases: number;
  failed: number | null;
  counterexample?: CaseResult & { index: number; output: string };
}
type Context = Pick<
  EditorState,
  | "project"
  | "active"
  | "trail"
  | "instanceTrail"
  | "selection"
  | "past"
  | "future"
  | "camera"
  | "view"
  | "running"
  | "speed"
  | "tool"
  | "bottom"
  | "levelPanel"
  | "slowmo"
  | "showCritical"
> & { inputs: Record<string, number> };
export interface ExperimentSession {
  projectId: string;
  goal: ExperimentGoal;
  label: string;
  baseline: ExperimentMeasure;
  current: ExperimentMeasure;
  check: ExperimentCheck;
  targetRate?: number;
  saveFailed: boolean;
  /** Latest immutable editor document, so navigation can flush the correct copy. */
  project: Project;
}
export const experimentStore = createStore<{ session: ExperimentSession | null }>({
  session: null,
});
export type ExperimentResult =
  | { ok: true }
  | { ok: false; reason: "unsupported" | "notWorking" | "saveFailed" | "error" | "active" };
let original: Context | null = null;
let latest: Context | null = null;
let validation: ExperimentValidation | null = null;
let checkedProject: Project | null = null;
let checkedVersions = new WeakMap<Project, { check: ExperimentCheck; rate?: number }>();
let transitioning = false;

function inputValues() {
  return Object.fromEntries(
    engine.nodes
      .filter((node) => node.def.boundary === "input" || node.part.kind === "clock")
      .map((node) => [node.key, Number(node.state.value ?? 0)]),
  );
}
function context(): Context {
  const s = editor.get();
  return {
    project: s.project,
    active: s.active,
    trail: [...s.trail],
    instanceTrail: [...s.instanceTrail],
    selection: [...s.selection],
    past: [...s.past],
    future: [...s.future],
    camera: { ...s.camera },
    view: s.viewLeaving ?? s.view,
    running: s.running,
    speed: s.speed,
    tool: s.tool,
    bottom: s.bottom,
    levelPanel: s.levelPanel,
    slowmo: s.slowmo,
    showCritical: s.showCritical,
    inputs: inputValues(),
  };
}
function restore(c: Context) {
  loadProject(c.project, { fit: false });
  const { inputs, ...state } = c;
  editor.set({
    ...state,
    screen: "editor",
    placing: null,
    quickAdd: null,
    viewLeaving: null,
    viewFrom: c.view,
    view3dReady: false,
    slowmo: false,
  });
  engine.reset();
  for (const [key, value] of Object.entries(inputs)) engine.setNodeInput(key, value);
  editor.set({ slowmo: c.slowmo });
}
function measure(project: Project): ExperimentMeasure {
  const isolated = new Engine();
  isolated.compile(project, project.main);
  const stats = isolated.stats();
  return { gates: stats.gates, critical: stats.critical, path: [...stats.path] };
}
function verify(project: Project, spec: ExperimentValidation) {
  const report = spec.check(structuredClone(project));
  if (!report || typeof report.pass !== "boolean") throw new Error("No captured behavior check");
  const cases = Array.isArray(report.cases) ? report.cases.length : report.cases;
  if (!Number.isInteger(cases) || Number(cases) < 0 || (report.pass && Number(cases) === 0))
    throw new Error("No captured behavior cases");
  const pass = report.pass && !report.oscillating;
  const failed = report.oscillating
    ? null
    : Array.isArray(report.cases)
      ? report.cases.filter((c) => !c.pass).length
      : pass
        ? 0
        : null;
  const rate =
    typeof report.rate === "number" && Number.isFinite(report.rate) && report.rate >= 0
      ? report.rate
      : undefined;
  const first = !pass && Array.isArray(report.cases)
    ? report.cases.findIndex((row) => !row.pass && row.inputs && row.expected && row.got && Object.keys(row.expected).some((key) => row.expected![key] !== row.got![key]))
    : -1;
  const row = first >= 0 && Array.isArray(report.cases) ? report.cases[first] : undefined;
  const counterexample = row?.inputs && row.expected && row.got ? {
    inputs: { ...row.inputs }, expected: { ...row.expected }, got: { ...row.got }, pass: false,
    index: first,
    output: Object.keys(row.expected).find((key) => row.expected![key] !== row.got![key])!,
  } : undefined;
  return {
    check: {
      status: pass ? ("passed" as const) : ("failed" as const),
      cases: Number(cases),
      failed,
      ...(counterexample ? { counterexample } : {}),
    },
    rate,
  };
}
function freshId(prefix: string) {
  for (let i = 0; i < 10; i++) {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `${prefix}${crypto.randomUUID()}`
        : uid(prefix);
    if (id !== editor.get().project.id && !loadStored(id)) return id;
  }
  throw new Error("Could not create a distinct project identity");
}
function freshName(base: string) {
  const used = new Set(listProjects().map((project) => project.name));
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base} ${suffix}`)) suffix++;
  return `${base} ${suffix}`;
}
function clear() {
  original = null;
  latest = null;
  validation = null;
  checkedProject = null;
  checkedVersions = new WeakMap();
  experimentStore.set({ session: null });
}

/** Verify a working design, then edit a separately saved copy. No automatic optimization is implied. */
export function startExperiment(
  goal: ExperimentGoal,
  supplied?: ExperimentValidation,
): ExperimentResult {
  if (experimentStore.get().session) return { ok: false, reason: "active" };
  const s = editor.get();
  const level = levelById(s.project.levelId);
  const spec: ExperimentValidation | null =
    supplied ??
    (level
      ? {
          label: translate(s.locale, "experiment.title"),
          check: (p: Project) => runLevel(level, p),
          replayInputs: !!level.fn,
        }
      : null);
  if (!spec || s.screen !== "editor") return { ok: false, reason: "unsupported" };
  try {
    const source = structuredClone(spec.sourceProject ?? s.project);
    const base = measure(source);
    const checked = verify(source, spec);
    if (checked.check.status !== "passed") return { ok: false, reason: "notWorking" };
    const before = context();
    // Save the live project first. A captured completed-order snapshot must never overwrite it.
    if (!saveProject(before.project)) return { ok: false, reason: "saveFailed" };
    if (spec.sourceProject) {
      const protectedSource = {
        ...structuredClone(source),
        id: freshId("p_baseline_"),
        name: freshName(translate(s.locale, "experiment.baselineName", { name: source.name })),
        sandbox: true,
        workshop: undefined,
        levelId: undefined,
      };
      if (!saveProject(protectedSource)) return { ok: false, reason: "saveFailed" };
    }
    const copy = {
      ...source,
      id: freshId("p_experiment_"),
      name: freshName(translate(s.locale, "experiment.versionName", { name: source.name })),
      updatedAt: Date.now(),
      sandbox: true,
    };
    delete copy.workshop; // Sandbox edits cannot run the workshop's singleton order/progress controller.
    if (!saveProject(copy)) return { ok: false, reason: "saveFailed" };
    original = before;
    validation = { ...spec, sourceProject: undefined };
    checkedProject = copy;
    checkedVersions.set(copy, checked);
    transitioning = true;
    experimentStore.set({
      session: {
        projectId: copy.id,
        project: copy,
        goal,
        label: spec.label,
        baseline: { ...base, rate: checked.rate },
        current: { ...base, rate: checked.rate },
        check: checked.check,
        targetRate:
          typeof spec.targetRate === "number" &&
          Number.isFinite(spec.targetRate) &&
          spec.targetRate >= 0
            ? spec.targetRate
            : undefined,
        saveFailed: false,
      },
    });
    loadProject(copy, { fit: false });
    editor.set({
      view: "2d",
      viewFrom: before.view,
      view3dReady: false,
      running: false,
      slowmo: false,
      showCritical: goal !== "smaller",
      selection: [],
      bottom: null,
    });
    requestFit();
    engine.reset();
    for (const [key, value] of Object.entries(before.inputs)) engine.setNodeInput(key, value);
    latest = context();
    transitioning = false;
    return { ok: true };
  } catch {
    transitioning = false;
    return { ok: false, reason: "error" };
  }
}

/** Inspect a captured combinational disagreement without applying a sequential snapshot as a test. */
export function showExperimentCounterexample() {
  const s = editor.get(), session = experimentStore.get().session;
  const row = session?.check.counterexample;
  if (!session || !row || session.projectId !== s.project.id || !validation?.replayInputs || session.check.status !== "failed") return false;
  const main = s.project.circuits[s.project.main];
  if (!main) return false;
  const inputs = Object.entries(row.inputs).map(([label, value]) => ({ part: main.parts.find((part) => part.label === label && LIBRARY[part.kind]?.boundary === "input"), value }));
  if (inputs.some(({ part }) => !part)) return false;
  openCircuit(s.project.main);
  editor.set({ running: false, selection: main.parts.filter((part) => part.label === row.output && LIBRARY[part.kind]?.boundary === "output").map((part) => part.id) });
  for (const { part, value } of inputs) engine.setInput(part!.id, value);
  return true;
}

export function canShowExperimentCounterexample() {
  return !!validation?.replayInputs;
}

/** A correctness check is tied to the exact document being measured, never to a previous edit. */
export function checkExperiment(): ExperimentResult {
  const session = experimentStore.get().session;
  const p = editor.get().project;
  if (!session || !validation || p.id !== session.projectId)
    return { ok: false, reason: "unsupported" };
  try {
    const result = verify(p, validation);
    if (editor.get().project !== p) return { ok: false, reason: "error" };
    checkedProject = p;
    checkedVersions.set(p, result);
    experimentStore.set({
      session: {
        ...session,
        project: p,
        current: { ...measure(p), rate: result.rate },
        check: result.check,
        saveFailed: false,
      },
    });
    return result.check.status === "passed" ? { ok: true } : { ok: false, reason: "notWorking" };
  } catch {
    checkedProject = null;
    experimentStore.set({
      session: { ...session, check: { status: "error", cases: 0, failed: null } },
    });
    return { ok: false, reason: "error" };
  }
}

/** Keep only a freshly checked, successfully saved version. The original identity remains untouched. */
export function keepExperiment(): ExperimentResult {
  const checked = checkExperiment();
  if (!checked.ok) return checked;
  const session = experimentStore.get().session!;
  const s = editor.get();
  const standalone = (project: Project): Project => {
    const { levelId: _level, workshop: _workshop, ...rest } = project;
    return { ...rest, sandbox: true };
  };
  const kept = standalone(s.project);
  if (!saveProject(kept)) {
    experimentStore.set({ session: { ...session, saveFailed: true } });
    return { ok: false, reason: "saveFailed" };
  }
  transitioning = true;
  editor.set({
    project: kept,
    past: s.past.map(standalone),
    future: s.future.map(standalone),
    levelPanel: false,
  });
  clear();
  transitioning = false;
  return { ok: true };
}

/** Return to the preserved live editor context; factory/story progress is never rolled back. */
export function returnToOriginal(): ExperimentResult {
  if (!original || !experimentStore.get().session) return { ok: false, reason: "unsupported" };
  const before = original;
  saveProject(editor.get().project); // Best effort: returning always remains possible when storage is full.
  transitioning = true;
  restore(before);
  clear();
  transitioning = false;
  return { ok: true };
}

engine.subscribe(() => {
  const session = experimentStore.get().session;
  if (!transitioning && session && latest && editor.get().project.id === session.projectId)
    latest.inputs = inputValues();
});
editor.subscribe(() => {
  const session = experimentStore.get().session;
  if (!session || transitioning) return;
  const s = editor.get();
  if (s.project.id !== session.projectId || s.screen !== "editor") {
    if (saveProject(session.project)) clear();
    else if (latest) {
      transitioning = true;
      restore(latest);
      experimentStore.set({ session: { ...session, saveFailed: true } });
      transitioning = false;
    }
    return;
  }
  latest = context();
  if (s.project === session.project) return;
  const cached =
    checkedVersions.get(s.project) ??
    (session.check.status !== "unchecked" && sameElectrics(session.project, s.project)
      ? { check: session.check, rate: session.current.rate }
      : undefined) ??
    (checkedProject && sameElectrics(checkedProject, s.project)
      ? checkedVersions.get(checkedProject)
      : undefined);
  experimentStore.set({
    session: {
      ...session,
      project: s.project,
      current: { ...measure(s.project), ...(cached ? { rate: cached.rate } : {}) },
      check: cached ? cached.check : { status: "unchecked", cases: 0, failed: null },
      saveFailed: false,
    },
  });
});
