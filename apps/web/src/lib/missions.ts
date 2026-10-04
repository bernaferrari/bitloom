import { JsEngine, netlistFromCircuit, type Logic } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "./i18n";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { SIGNAL_FOUNDRY, type ChallengeCapsule, type ScaffoldLevel } from "./foundryCurriculum";
import { loadCampaign, syncCampaignFromMissions } from "./campaignPaths";
import { nextMissionAfterClear } from "./nextMission";
import { coreLabPassed } from "./coreLabGate";
import {
  plaSopBodyOk,
  mutexLightBodyOk,
  add2BodyOk,
  aluWidthBodyOk,
  addWidthBodyOk,
  codeBlockSource,
} from "./codeLabBody";
import { demandProfile, type DemandLevel } from "./demandDial";
import { socketsForDemand } from "./livingDevice";
import { isScoreMachineDisplayMission, scoreMachineMission, scoreControlsMission } from "./playScoreMachine";

export type Bit = "0" | "1";

/** Yjs/editor wires may store [{x,y}…] or flat [x,y,x,y…]. Simulator needs flat numbers. */
export function flattenWirePoints(points: unknown): number[] {
  if (!points) return [];
  if (!Array.isArray(points)) return [];
  if (points.length === 0) return [];
  if (typeof points[0] === "number") return points as number[];
  const out: number[] = [];
  for (const p of points as Array<{ x?: number; y?: number } | number>) {
    if (typeof p === "number") {
      out.push(p);
      continue;
    }
    if (p && typeof p === "object" && typeof p.x === "number" && typeof p.y === "number") {
      out.push(p.x, p.y);
    }
  }
  return out;
}
function wiresForNetlist(wires: YWire[]): { id: string; points: number[] }[] {
  return wires.map((w) => ({
    id: w.id as string,
    points: flattenWirePoints((w as { points?: unknown }).points),
  }));
}

export type MissionRow = { in: Record<string, Bit>; out: Record<string, Bit> };
export type Mission = {
  id: string;
  title: string;
  blurb: string;
  goal: string;
  reward: string;
  inputs: string[];
  outputs: string[];
  rows: MissionRow[];
  hint?: string;
  seed?: string;
  /** Foundry extensions */
  scaffold?: ScaffoldLevel;
  requirePrediction?: boolean;
  desire?: string;
  blueprint?: ChallengeCapsule["blueprint"];
  skillIds?: string[];
  domainId?: string;
  kind?: string;
  /** Foundry missions: optional delivered-items target inside the probe window. */
  throughputGoal?: number;
  /** Poly Bridge construction limits */
  budget?: ChallengeCapsule["budget"];
  difficulty?: 1 | 2 | 3 | 4 | 5;
  relatedIds?: string[];
  /** A completed construction can remain open for exploration without a lesson successor. */
  continuation?: "explore";
};

export type RowResult = {
  ok: boolean;
  expected: Record<string, Bit>;
  actual: Record<string, Logic>;
  in: Record<string, Bit>;
};
export type MissionCheck = {
  ok: boolean;
  missingInputs: string[];
  missingOutputs: string[];
  rows: RowResult[];
  passed: number;
  total: number;
  message?: string;
  /** Circuit behavior passed, but a separate construction requirement remains. */
  completionBlocked?: "hierarchy" | "cmos";
  /** Truth table alone would pass, but budget broke. */
  budgetFail?: boolean;
  /** Measured construction costs */
  cost?: { gates: number; area: number; delay: number };
  /** First failing vector index (0-based) */
  failRow?: number;
  /** Output labels that mismatched on first fail */
  failOutputs?: string[];
  /** Human snapshot of first fail inputs */
  failIn?: Record<string, string>;
};
export type MissionProgress = {
  completed: string[];
  activeId?: string;
};

const STORAGE_KEY = "circuit-studio.missions.v1";

function assignDefined<T extends object>(
  target: T,
  patch: { [K in keyof T]?: T[K] | undefined },
): T {
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const v = patch[key];
    if (v !== undefined) (target as Record<string, unknown>)[key as string] = v;
  }
  return target;
}

function compsForNetlist(components: YComponent[]) {
  return components.map((c) => {
    const item: {
      id: string;
      typeId: string;
      x: number;
      y: number;
      label?: string;
      code?: string;
      refCircuitId?: string;
      rotation?: YComponent["rotation"];
    } = {
      id: c.id as string,
      typeId: c.typeId,
      x: c.x,
      y: c.y,
    };
    if (c.label !== undefined) item.label = c.label;
    if (c.code !== undefined) item.code = c.code;
    if (c.refCircuitId !== undefined) item.refCircuitId = c.refCircuitId;
    item.rotation = c.rotation;
    return item;
  });
}

function emptyCheck(
  mission: Mission,
  message: string,
  extra?: { cost?: MissionCheck["cost"] },
): MissionCheck {
  const check: MissionCheck = {
    ok: false,
    missingInputs: [],
    missingOutputs: [],
    rows: [],
    passed: 0,
    total: mission.rows.length,
    message,
  };
  if (extra?.cost !== undefined) check.cost = extra.cost;
  return check;
}

/**
 * Foundry throughput goal derived from the Living Device demand dial: the
 * scaffold tiers demand pressure upward (living sees the calm tier 1 grid,
 * predict tier 2, timed tier 3), and the target is the settled items the
 * probe should see per window. Deterministic from the DemandProfile table;
 * non-throughput scaffolds stay goal-free.
 */
const SCAFFOLD_DEMAND_TIER: Readonly<Record<string, DemandLevel>> = {
  living: 1,
  predict: 2,
  timed: 3,
};

export function deriveThroughputGoal(capsule: {
  domainId: string;
  scaffold?: ScaffoldLevel;
}): number | undefined {
  if (capsule.domainId !== "microarchitecture") return undefined;
  const tier = capsule.scaffold !== undefined ? SCAFFOLD_DEMAND_TIER[capsule.scaffold] : undefined;
  if (tier === undefined) return undefined;
  const sockets = socketsForDemand(demandProfile(tier));
  return Math.max(4, Math.ceil(sockets / 2));
}

function capsuleToMission(c: ChallengeCapsule): Mission {
  const scaffold = c.scaffold;
  const requirePrediction =
    c.requirePrediction ??
    (scaffold === "living" || scaffold === "predict" || scaffold === "timed");
  return assignDefined(
    {
      id: c.id,
      title: c.title,
      blurb: c.blurb,
      goal: c.goal,
      reward: c.reward,
      inputs: c.inputs,
      outputs: c.outputs,
      rows: c.rows,
      scaffold,
      requirePrediction,
      desire: c.desire,
      skillIds: c.skillIds,
      domainId: c.domainId,
      kind: c.kind,
      throughputGoal: deriveThroughputGoal(c),
    } as Mission,
    {
      hint: c.hint,
      seed: c.seed,
      blueprint: c.blueprint,
      budget: c.budget,
      difficulty: c.difficulty,
      relatedIds: c.relatedIds,
    },
  );
}

export const MISSIONS: Mission[] = [
  ...SIGNAL_FOUNDRY.map((capsule) => {
    const mission = capsuleToMission(capsule);
    return mission.id === "sf.counter4" ? scoreMachineMission(mission.id, mission)! : mission;
  }),
  scoreMachineMission("sf.counter-display")!, scoreControlsMission(),
];

export function missionById(id: string | null | undefined) {
  return MISSIONS.find((m) => m.id === id);
}

export function missionBySeed(seed: string | null | undefined) {
  if (!seed || seed === "blank" || seed === "or") return undefined;
  return MISSIONS.find((m) => m.seed === seed);
}

function defaultProgress(): MissionProgress {
  const p: MissionProgress = { completed: [] };
  const first = MISSIONS[0]?.id;
  if (first !== undefined) p.activeId = first;
  return p;
}

export function loadMissionProgress(): MissionProgress {
  if (typeof localStorage === "undefined") return defaultProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as MissionProgress;
    const p: MissionProgress = {
      completed: Array.isArray(parsed.completed) ? parsed.completed.map(String) : [],
    };
    const activeId = parsed.activeId ?? MISSIONS[0]?.id;
    if (activeId !== undefined) p.activeId = activeId;
    return p;
  } catch {
    return defaultProgress();
  }
}

export function saveMissionProgress(p: MissionProgress): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      completed: [...new Set(p.completed)],
      activeId: p.activeId,
    }),
  );
}

export function markMissionComplete(id: string): MissionProgress {
  const prev = loadMissionProgress();
  const completed = prev.completed.includes(id) ? prev.completed : [...prev.completed, id];
  // Prefer Gate-1 / lab-path spine over raw SIGNAL_FOUNDRY array order.
  let activeId = id;
  try {
    const camp = loadCampaign();
    const merged = Array.from(new Set([...(camp.completed || []), ...completed]));
    const nextOpts: {
      completed: string[];
      currentId: string;
      unlockedIds: Set<string>;
      catalogIds: string[];
      pathId?: string | null;
    } = {
      completed: merged,
      currentId: id,
      unlockedIds: new Set(MISSIONS.map((m) => m.id)),
      catalogIds: MISSIONS.map((m) => m.id),
    };
    if (camp.pathId !== undefined) nextOpts.pathId = camp.pathId;
    const next = nextMissionAfterClear(nextOpts);
    if (next) activeId = next;
    else {
      const nextIdx = MISSIONS.findIndex((m) => m.id === id);
      activeId = MISSIONS[nextIdx + 1]?.id ?? id;
    }
  } catch {
    const nextIdx = MISSIONS.findIndex((m) => m.id === id);
    activeId = MISSIONS[nextIdx + 1]?.id ?? id;
  }
  const prog: MissionProgress = {
    completed,
    activeId,
  };
  saveMissionProgress(prog);
  syncCampaignFromMissions(prog.completed, prog.activeId);
  return prog;
}

function isRegType(typeId: string): boolean {
  return typeId === "C-REGISTER" || typeId === "C-DFF" || typeId === "C-TFF" || typeId === "C-JKFF";
}

function labeled(components: YComponent[], typeId: string, label: string) {
  const want = label.trim().toLowerCase();
  return components.find(
    (c) => c.typeId === typeId && (c.label ?? "").trim().toLowerCase() === want,
  );
}

function findDriverOutput(
  components: YComponent[],
  label: string,
): { id: string; typeId: string } | null {
  const out = labeled(components, "C-OUTPUT", label);
  if (out) return { id: out.id as string, typeId: out.typeId };
  // Living Device emitters — same probe semantics as OUTPUT (driven net on pin a).
  for (const typeId of ["C-LED", "C-PIXEL"] as const) {
    const em = labeled(components, typeId, label);
    if (em) return { id: em.id as string, typeId: em.typeId };
  }
  return null;
}

/** MIT oral-desk honesty: short glue tokens must not freepass blueprint scoring. */
export function isEligibleBlueprintPhrase(phrase: string): boolean {
  const s = String(phrase ?? "").trim();
  if (s.length <= 2) return false;
  // Multi-word or symbolic anchors stay (e.g. "noise margin", "a+b", "0.4")
  if (/\s/.test(s) || /[^a-z0-9]/i.test(s)) return true;
  if (s.length >= 5) return true;
  // 3–4 letter pure tokens: drop English/glue + over-broad ISA chips
  const freepass = new Set([
    "and",
    "or",
    "not",
    "xor",
    "the",
    "for",
    "you",
    "can",
    "with",
    "from",
    "into",
    "that",
    "this",
    "then",
    "than",
    "also",
    "only",
    "both",
    "when",
    "what",
    "why",
    "how",
    "yes",
    "hit",
    "use",
    "bit",
    "bus",
    "mux",
    "alu",
    "cpi",
    "sop",
    "pos",
    "neg",
    "clk",
    "reg",
    "mem",
    "add",
    "sub",
    "all",
    "any",
    "one",
    "two",
    "out",
    "end",
    "run",
    "set",
    "get",
    "new",
    "old",
    "if",
    "id",
    "ex",
    "wb",
    "pc",
    "rd",
    "gi",
    "pi",
    "lut",
    "rom",
    "ram",
    "fsm",
    "cdc",
    "ttl",
    "led",
    "nor",
    "nand",
    "xnor",
    "cover",
    "group",
    "float",
    "logic",
    "stall",
    "bubble",
    "hazard",
    "data",
    "path",
    "time",
    "next",
    "stage",
    "wire",
    "gate",
    "term",
    "cell",
    "sum",
    "sel",
    "tag",
    "hit",
    "hot",
    "one",
    "two",
    "yes",
    "set",
    "hold",
    "edge",
    "flop",
    "read",
    "write",
    "count",
    "state",
    "safe",
    "open",
    "line",
  ]);
  return !freepass.has(s.toLowerCase());
}

/** Score a free-response blueprint answer against key phrases. */
export function scoreBlueprintAnswer(
  answer: string,
  blueprint: NonNullable<Mission["blueprint"]>,
  phrases?: string[] | null,
): { ok: boolean; hits: string[]; misses: string[]; score: number } {
  const text = answer.toLowerCase();
  const pool = (phrases && phrases.length ? phrases : blueprint.keyPhrases) || [];
  // Prefer multi-word / longer anchors — short glue tokens freepass Steam reviews
  const eligible = pool.filter((p) => isEligibleBlueprintPhrase(p));
  const hits = eligible.filter((p) => text.includes(p.toLowerCase().trim()));
  const misses = eligible.filter((p) => !text.includes(p.toLowerCase().trim()));
  // Score against the original English bank size so PT extras don't inflate the denominator.
  const denom = Math.max(
    1,
    (blueprint.keyPhrases || []).filter((p) => isEligibleBlueprintPhrase(p)).length,
  );
  const score = Math.min(1, hits.length / denom);
  return {
    ok: hits.length >= blueprint.minPhrases,
    hits,
    misses,
    score,
  };
}

/** MIT desk fail: name missing concept anchors so strangers know what to reason about. */
export function blueprintFailStatus(
  result: { hits: string[]; misses?: string[]; ok: boolean },
  locale: LocaleId,
  kind: "notes" | "boss" | "kmap" | "timing" = "notes",
): string {
  const baseKey =
    kind === "boss"
      ? "status.bossNotesIncomplete"
      : kind === "kmap"
        ? "status.kmapNotesIncomplete"
        : kind === "timing"
          ? "status.timingNotesIncomplete"
          : "status.notesIncomplete";
  const base = t(baseKey as never, locale).replace("{n}", String(result.hits.length));
  const misses = (result.misses ?? []).slice(0, 4);
  if (!misses.length) return base;
  const tip = t("status.blueprintNeedConcepts" as never, locale).replace(
    "{list}",
    misses.join(" · "),
  );
  return `${base} — ${tip}`;
}

const IO_SKIP = new Set([
  "C-INPUT",
  "C-OUTPUT",
  "C-CLOCK",
  // instruments (Factorio/Shapez debug kit) — never budget
  "C-LED",
  "C-PROBE",
  "C-HEXDIG",
  "C-SEVEN_SEG",
  "C-BITBAR",
  "C-SCOPE",
  "C-ASSERT",
  "C-LABEL",
]);
const AREA_W: Record<string, number> = {
  "C-NOT": 1,
  "C-NAND": 2,
  "C-NOR": 2,
  "C-AND": 3,
  "C-OR": 3,
  "C-XOR": 4,
  "C-REGISTER": 6,
  "C-CODE": 4,
};
const DELAY_W: Record<string, number> = {
  "C-NOT": 1,
  "C-NAND": 1,
  "C-NOR": 1,
  "C-AND": 2,
  "C-OR": 2,
  "C-XOR": 3,
  "C-REGISTER": 2,
  "C-CODE": 2,
};

/** Teaching notes that pass scoreBlueprintAnswer without freepass tokens. */
export function modelBlueprintAnswer(
  blueprint: NonNullable<Mission["blueprint"]>,
  opts?: {
    locale?: string | null;
    phrases?: string[] | null;
  },
): string {
  const pool = opts?.phrases && opts.phrases.length > 0 ? opts.phrases : blueprint.keyPhrases;
  const phrases = pool.map((p) => p.trim()).filter((p) => isEligibleBlueprintPhrase(p));
  const need = Math.max(blueprint.minPhrases ?? 2, 2);
  // Prefer longer anchors; for pt-BR prefer non-ASCII / PT-looking tokens when present
  const sorted = [...phrases].sort((a, b) => {
    const aPt =
      /[áàâãéêíóôõúç]|não|nao|invers|complement|bolha|parada|caminho|estado|registrador/i.test(a)
        ? 1
        : 0;
    const bPt =
      /[áàâãéêíóôõúç]|não|nao|invers|complement|bolha|parada|caminho|estado|registrador/i.test(b)
        ? 1
        : 0;
    if (opts?.locale === "pt-BR" && aPt !== bPt) return bPt - aPt;
    return b.length - a.length;
  });
  const picks = sorted.slice(0, Math.min(sorted.length, need + 2));
  const core = picks.join("; ");
  if (opts?.locale === "pt-BR") {
    return (
      `Notas de ensino: ${core}. ` +
      `Raciocinei a partir do enunciado e confirei cada âncora pedida antes de ligar o simulador.`
    );
  }
  return (
    `Teaching notes: ${core}. ` +
    `I reasoned from the prompt and checked each required anchor before running the simulator.`
  );
}

export function blueprintModelPasses(blueprint: NonNullable<Mission["blueprint"]>): boolean {
  return scoreBlueprintAnswer(modelBlueprintAnswer(blueprint), blueprint).ok;
}

export function measureConstructionCost(
  components: YComponent[],
  _wires?: YWire[],
): {
  gates: number;
  area: number;
  delay: number;
} {
  const gates = components.filter((c) => !IO_SKIP.has(String(c.typeId)));
  let area = 0;
  let delay = 0;
  for (const g of gates) {
    area += AREA_W[String(g.typeId)] ?? 2;
    delay = Math.max(delay, DELAY_W[String(g.typeId)] ?? 1);
  }
  return { gates: gates.length, area, delay };
}

function budgetViolations(
  budget: Mission["budget"] | undefined,
  cost: { gates: number; area: number; delay: number },
): string[] {
  if (!budget) return [];
  const v: string[] = [];
  if (budget.maxGates != null && cost.gates > budget.maxGates)
    v.push(`gates ${cost.gates}>${budget.maxGates}`);
  if (budget.maxArea != null && cost.area > budget.maxArea)
    v.push(`area ${cost.area}>${budget.maxArea}`);
  if (budget.maxDelay != null && cost.delay > budget.maxDelay)
    v.push(`τ ${cost.delay}>${budget.maxDelay}`);
  return v;
}

/** Sequential latch vectors: each row continues from prior engine state when CLK holds. */
function checkRegisterHold(
  mission: Mission,
  components: YComponent[],
  wires: YWire[],
  library?: Parameters<typeof netlistFromCircuit>[2],
): MissionCheck {
  const display = isScoreMachineDisplayMission(mission.id)
    ? labeled(components, "C-HEXDIG", "Count") : undefined;
  const displayBit = (label: string) => isScoreMachineDisplayMission(mission.id) && /^H[0-3]$/.test(label);
  const missingInputs = mission.inputs.filter((l) => !labeled(components, "C-INPUT", l));
  const missingOutputs = mission.outputs.filter((l) => (displayBit(l) ? !display : !findDriverOutput(components, l)));
  if (missingInputs.length || missingOutputs.length) {
    return {
      ok: false,
      missingInputs,
      missingOutputs,
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: [
        missingInputs.length ? `Label inputs: ${missingInputs.join(", ")}` : "",
        missingOutputs.length ? `Label outputs: ${missingOutputs.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }
  const nl = netlistFromCircuit(compsForNetlist(components), wiresForNetlist(wires), library);
  const hasReg = nl.gates.some((gate) => isRegType(`C-${gate.kind}`));
  if (!hasReg) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: "Place a Register and wire D, CLK → Q · Living Device",
    };
  }

  // CODE living labs — fail-fast on stub bodies (table still authoritative)
  if (
    mission.id === "sf.pla-sop" ||
    mission.id === "sf.mutex-light" ||
    mission.id === "sf.add2" ||
    mission.id === "sf.alu-w4" ||
    mission.id === "sf.add-w4" ||
    mission.id === "sf.alu-w8"
  ) {
    const src = codeBlockSource(components as { typeId: string; code?: string }[]);
    const gateNet =
      components.filter((c) =>
        ["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-XOR", "C-XNOR", "C-MUX2"].includes(
          c.typeId,
        ),
      ).length >= 3;
    if (mission.id === "sf.pla-sop") {
      if (!plaSopBodyOk(src) && !gateNet) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "Majority CODE: y = (a and b) or (a and c) or (b and c) — or build the gate SOP · Living Device",
        };
      }
    } else if (mission.id === "sf.mutex-light") {
      if (!mutexLightBodyOk(src) && !gateNet) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "One-hot SAFE CODE: exactly one of g,y,r hot — edit the stub, then re-test · Living Device",
        };
      }
    } else if (mission.id === "sf.add2") {
      if (!add2BodyOk(src) && !gateNet) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "2-bit add CODE (s0/s1/cout) or ripple gates — stub will not clear · Living Device",
        };
      }
    } else if (mission.id === "sf.alu-w4" || mission.id === "sf.alu-w8") {
      if (!aluWidthBodyOk(src) && !gateNet) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Width ALU CODE: OP selects XOR vs OR (or gate the bit-slice) · Living Device",
        };
      }
    } else if (mission.id === "sf.add-w4") {
      if (!addWidthBodyOk(src) && !gateNet) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Width add CODE needs sum bits + cout (ripple) · Living Device",
        };
      }
    }
  }

  const inputIds = Object.fromEntries(
    mission.inputs.map((label) => [label, labeled(components, "C-INPUT", label)!.id as string]),
  );
  const outputIds = Object.fromEntries(
    mission.outputs.map((label) => [label, (displayBit(label) ? display! : findDriverOutput(components, label)!).id]),
  );
  const eng = new JsEngine(nl);
  // Ring counters need a one-hot seed — force Q0=1 before vectors when present
  if (mission.id === "sf.ring3") {
    const q0Out = outputIds["Q0"];
    const q0Gate = nl.gates.find((g) => g.id === q0Out);
    const q0Node = q0Gate?.inputs[0] ?? q0Gate?.output;
    // find register driving Q0
    const reg = nl.gates.find((g) => g.kind === "REGISTER" && g.output === q0Node);
    if (reg) {
      eng.preloadNode(reg.output, "1");
    }
  }
  const rows: RowResult[] = [];
  let passed = 0;
  for (const row of mission.rows) {
    for (const [label, bit] of Object.entries(row.in)) {
      const gateId = inputIds[label];
      if (gateId) eng.setInput(gateId, bit);
    }
    const result = eng.settle();
    const actual: Record<string, Logic> = {};
    let ok = !result.oscillation;
    for (const [label, expected] of Object.entries(row.out)) {
      const outGate = nl.gates.find((g) => g.id === outputIds[label]);
      const node = displayBit(label) ? outGate?.inputs[3 - Number(label.slice(1))] : (outGate?.inputs[0] ?? outGate?.output);
      const val: Logic = node ? (result.values[node] ?? "X") : "X";
      actual[label] = val;
      if (val !== expected) ok = false;
    }
    if (ok) passed += 1;
    rows.push({ ok, expected: row.out, actual, in: row.in });
  }
  let failRow: number | undefined;
  let failOutputs: string[] | undefined;
  let failIn: Record<string, string> | undefined;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    if (!r.ok) {
      failRow = i;
      failOutputs = Object.keys(r.expected).filter((k) => r.actual[k] !== r.expected[k]);
      failIn = { ...r.in };
      break;
    }
  }
  const allOk = passed === mission.rows.length && mission.rows.length > 0;
  const cost = measureConstructionCost(components);
  const viol = budgetViolations(mission.budget, cost);
  if (allOk && viol.length) {
    return assignDefined(
      {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows,
        passed,
        total: mission.rows.length,
        budgetFail: true,
        cost,
        message: `Holds, but over budget — ${viol.join(" · ")}`,
      } as MissionCheck,
      { failRow, failOutputs, failIn },
    );
  }
  return assignDefined(
    {
      ok: allOk,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed,
      total: mission.rows.length,
      cost,
      message: allOk
        ? `State holds across ${mission.rows.length} steps · sequential is real`
        : `${passed}/${mission.rows.length} hold steps pass — Q forgot when CLK fell` +
          (failRow != null ? ` · step ${failRow + 1}` : ""),
    } as MissionCheck,
    { failRow, failOutputs, failIn },
  );
}

/** Timed inverter: after A flips, Y must still be old at t=0 then settle to NOT A. */
function checkTimedInverter(
  mission: Mission,
  components: YComponent[],
  wires: YWire[],
): MissionCheck {
  const missingInputs = mission.inputs.filter((l) => !labeled(components, "C-INPUT", l));
  const missingOutputs = mission.outputs.filter((l) => !findDriverOutput(components, l));
  if (missingInputs.length || missingOutputs.length) {
    return {
      ok: false,
      missingInputs,
      missingOutputs,
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: "Label A and Y, wire a NOT between them · Living Device",
    };
  }
  const hasNot = components.some(
    (c) => c.typeId === "C-NOT" || c.typeId === "C-NAND" || c.typeId === "C-NOR",
  );
  if (!hasNot) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: "Place at least one inverting gate (NOT/NAND/NOR) · Living Device",
    };
  }
  const inputIds = Object.fromEntries(
    mission.inputs.map((label) => [label, labeled(components, "C-INPUT", label)!.id as string]),
  );
  const outputIds = Object.fromEntries(
    mission.outputs.map((label) => [label, findDriverOutput(components, label)!.id]),
  );
  const nl = netlistFromCircuit(compsForNetlist(components), wiresForNetlist(wires));
  // Functional correctness first (untimed)
  const rows: RowResult[] = [];
  let passed = 0;
  for (const row of mission.rows) {
    const eng = new JsEngine(nl);
    for (const [label, bit] of Object.entries(row.in)) {
      const gateId = inputIds[label];
      if (gateId) eng.setInput(gateId, bit);
    }
    const result = eng.settle();
    const actual: Record<string, Logic> = {};
    let ok = !result.oscillation;
    for (const [label, expected] of Object.entries(row.out)) {
      const outGate = nl.gates.find((g) => g.id === outputIds[label]);
      const node = outGate?.inputs[0] ?? outGate?.output;
      const val: Logic = node ? (result.values[node] ?? "X") : "X";
      actual[label] = val;
      if (val !== expected) ok = false;
    }
    if (ok) passed += 1;
    rows.push({ ok, expected: row.out, actual, in: row.in });
  }
  if (passed !== mission.rows.length) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed,
      total: mission.rows.length,
      message: `${passed}/${mission.rows.length} DC vectors pass — fix the inverter first`,
    };
  }
  // Timed probe on fresh engines (wheel sticky-drive breaks flip-on-same-engine)
  const aId = inputIds["A"];
  const yGate = nl.gates.find((g) => g.id === outputIds["Y"]);
  const yNode = yGate?.inputs[0] ?? yGate?.output;
  if (!aId || !yNode) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed: mission.rows.length,
      total: mission.rows.length,
      message: "Could not resolve A/Y nodes for timed probe · Living Device",
    };
  }
  const eng0 = new JsEngine(nl, { timed: true, defaultDelayPs: 100 });
  eng0.setTimed(true, 100);
  eng0.setInput(aId, "0");
  const s0 = eng0.settleTimed();
  const y0 = s0.values[yNode];
  const eng1 = new JsEngine(nl, { timed: true, defaultDelayPs: 100 });
  eng1.setTimed(true, 100);
  eng1.setInput(aId, "1");
  const s1 = eng1.settleTimed();
  const y1 = s1.values[yNode];
  const delayFelt = (s0.timePs ?? 0) > 0 || (s1.timePs ?? 0) > 0;
  const finalOk = y0 === "1" && y1 === "0" && delayFelt;
  if (!finalOk) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed: mission.rows.length,
      total: mission.rows.length,
      message: `Timed probe failed — Y ${y0}/${y1} (want 1/0) delay=${s0.timePs}/${s1.timePs} ps`,
    };
  }
  const cost = measureConstructionCost(components);
  return {
    ok: true,
    missingInputs: [],
    missingOutputs: [],
    rows,
    passed: mission.rows.length,
    total: mission.rows.length,
    cost,
    message: `Delay felt · NOT settled in ${s1.timePs ?? s0.timePs ?? 0} ps · structure holds`,
  };
}

/** Run the mission truth table against the live circuit topology. */

/** Cross-coupled latch: one engine across rows (no C-REGISTER required). */
function checkSrLatch(mission: Mission, components: YComponent[], wires: YWire[]): MissionCheck {
  const isDLatch = mission.id === "sf.d-latch";
  const missingInputs = mission.inputs.filter((l) => !labeled(components, "C-INPUT", l));
  const missingOutputs = mission.outputs.filter((l) => !findDriverOutput(components, l));
  if (missingInputs.length || missingOutputs.length) {
    return {
      ok: false,
      missingInputs,
      missingOutputs,
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: isDLatch
        ? "Label D, EN inputs and Q output · Living Device"
        : "Label S, R inputs and Q output · Living Device",
    };
  }
  const nativeLatch = components.some(
    (c) => c.typeId === "C-LATCH" || c.typeId === "C-SR" || (isDLatch && c.typeId === "C-MUX2"),
  );
  const nors = components.filter((c) => c.typeId === "C-NOR" || c.typeId === "C-NAND");
  if (!nativeLatch && nors.length < 2) {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: isDLatch
        ? "Place C-LATCH (or MUX feedback / cross-coupled gates) · Living Device"
        : "Place two cross-coupled NOR (or NAND) gates for the latch · Living Device",
    };
  }
  const inputIds = Object.fromEntries(
    mission.inputs.map((label) => [label, labeled(components, "C-INPUT", label)!.id as string]),
  );
  const outputIds = Object.fromEntries(
    mission.outputs.map((label) => [label, findDriverOutput(components, label)!.id]),
  );
  const nl = netlistFromCircuit(compsForNetlist(components), wiresForNetlist(wires));
  const eng = new JsEngine(nl);
  const rows: RowResult[] = [];
  let passed = 0;
  for (const row of mission.rows) {
    for (const [label, bit] of Object.entries(row.in)) {
      const gateId = inputIds[label];
      if (gateId) eng.setInput(gateId, bit);
    }
    const result = eng.settle();
    const actual: Record<string, Logic> = {};
    let ok = !result.oscillation;
    for (const [label, expected] of Object.entries(row.out)) {
      const outGate = nl.gates.find((g) => g.id === outputIds[label]);
      const node = outGate?.inputs[0] ?? outGate?.output;
      const val: Logic = node ? (result.values[node] ?? "X") : "X";
      actual[label] = val;
      if (val !== expected) ok = false;
    }
    if (ok) passed += 1;
    rows.push({ ok, expected: row.out, actual, in: row.in });
  }
  let failRow: number | undefined;
  let failOutputs: string[] | undefined;
  let failIn: Record<string, string> | undefined;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    if (!r.ok) {
      failRow = i;
      failOutputs = Object.keys(r.expected).filter((k) => r.actual[k] !== r.expected[k]);
      failIn = { ...r.in };
      break;
    }
  }
  const allOk = passed === mission.rows.length && mission.rows.length > 0;
  return assignDefined(
    {
      ok: allOk,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed,
      total: mission.rows.length,
      cost: measureConstructionCost(components),
      message: allOk
        ? `Latch holds across ${mission.rows.length} steps · memory without a clock`
        : `${passed}/${mission.rows.length} steps pass — check cross-coupling` +
          (failRow != null ? ` · step ${failRow + 1}` : ""),
    } as MissionCheck,
    { failRow, failOutputs, failIn },
  );
}

/** Approximate: two labeled parts share a wire endpoint near each body. */
function componentAnchor(c: YComponent): { x: number; y: number } {
  return { x: Number(c.x) + 40, y: Number(c.y) + 28 };
}

function wireTouches(points: number[], x: number, y: number, tol = 56): boolean {
  if (!points || points.length < 2) return false;
  for (let i = 0; i + 1 < points.length; i += 2) {
    const px = points[i]!,
      py = points[i + 1]!;
    if (Math.hypot(px - x, py - y) <= tol) return true;
  }
  // also check segment midpoints lightly
  for (let i = 0; i + 3 < points.length; i += 2) {
    const mx = (points[i]! + points[i + 2]!) / 2;
    const my = (points[i + 1]! + points[i + 3]!) / 2;
    if (Math.hypot(mx - x, my - y) <= tol) return true;
  }
  return false;
}

function datapathBlocksConnected(
  components: YComponent[],
  wires: YWire[],
  aLab: string,
  bLab: string,
): boolean {
  const a = components.find((c) => String(c.label || "").toUpperCase() === aLab);
  const b = components.find((c) => String(c.label || "").toUpperCase() === bLab);
  if (!a || !b) return false;
  const aa = componentAnchor(a);
  const bb = componentAnchor(b);
  for (const w of wires) {
    const pts = (w.points as number[]) || [];
    if (wireTouches(pts, aa.x, aa.y) && wireTouches(pts, bb.x, bb.y)) return true;
  }
  return false;
}

export function checkMission(
  mission: Mission,
  components: YComponent[],
  wires: YWire[],
  library?: Parameters<typeof netlistFromCircuit>[2],
): MissionCheck {
  // Blueprint desk (static cert or reasoning commissions) — no live circuit
  if (mission.scaffold === "blueprint") {
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: "Blueprint Desk — answer the static prompt (no live sim required) on Living Device.",
    };
  }

  // First light — must place the inverter (no free NOT)
  if (
    mission.id === "sf.not" ||
    mission.id === "sf.inverter" ||
    mission.id === "sf.blink" ||
    mission.id === "sf.first-light"
  ) {
    if (
      !components.some((c) => c.typeId === "C-NOT" || c.typeId === "C-NAND" || c.typeId === "C-NOR")
    ) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Place a NOT between A and LED Y (first light is yours to build) · Living Device",
      };
    }
  }
  // Sequential latch: stateful vectors on one engine
  if (mission.id === "sf.d-latch") {
    const hasLatch = components.some((c) => c.typeId === "C-LATCH" || isRegType(c.typeId));
    const hasMux = components.some((c) => c.typeId === "C-MUX2");
    if (!hasLatch && !hasMux) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "D latch needs C-LATCH (or MUX+feedback) · Living Device",
      };
    }
    return checkSrLatch(mission, components, wires);
  }
  if (mission.id === "sf.sr-nor") {
    if (
      components.filter((c) => c.typeId === "C-NOR").length < 2 &&
      !components.some((c) => c.typeId === "C-SR")
    ) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "SR latch needs two cross-coupled NORs (S/R in, Q out) · Living Device",
      };
    }
    return checkSrLatch(mission, components, wires);
  }
  if (
    isScoreMachineDisplayMission(mission.id) ||
    mission.id === "sf.reg-hold" ||
    mission.id === "sf.fsm-toggle" ||
    mission.id === "sf.shift-reg" ||
    mission.id === "sf.counter2" ||
    mission.id === "sf.seq-10" ||
    mission.id === "sf.edge-rise" ||
    mission.id === "sf.setup-live" ||
    mission.id === "sf.jk-ff" ||
    mission.id === "sf.ring3" ||
    mission.id === "sf.mem-bit" ||
    mission.id === "sf.counter4" ||
    mission.id === "sf.regfile2" ||
    mission.id === "sf.uart-shift" ||
    mission.id === "sf.gray2" ||
    mission.id === "sf.two-ff" ||
    mission.id === "sf.t-ff" ||
    mission.id === "sf.por-sync" ||
    mission.id === "sf.sipo2" ||
    mission.id === "sf.piso2" ||
    mission.id === "sf.clk-en" ||
    mission.id === "sf.async-rst"
  ) {
    if (mission.id === "sf.reg-hold") {
      if (!components.some((c) => isRegType(c.typeId))) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Place a REGISTER and wire D/CLK → Q · Living Device",
        };
      }
    }
    if (mission.id === "sf.shift-reg") {
      if (components.filter((c) => isRegType(c.typeId)).length < 2) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Shift-reg needs two REGISTERs (D→r0→r1) on a shared CLK · Living Device",
        };
      }
    }
    if (mission.id === "sf.fsm-toggle") {
      const hasXor = components.some((c) => c.typeId === "C-XOR");
      const hasReg = components.some((c) => isRegType(c.typeId));
      if (!hasXor || !hasReg) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Toggle FF needs XOR (T⊕Q) feeding a REGISTER · Living Device",
        };
      }
    }
    if (mission.id === "sf.edge-rise") {
      const hasReg = components.some((c) => isRegType(c.typeId));
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const hasAnd = components.some((c) => c.typeId === "C-AND");
      if (!hasReg || !hasNot || !hasAnd) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "Edge detect needs REGISTER (delay A) + NOT + AND so Y = A ∧ ¬prev · Living Device",
        };
      }
    }
    if (mission.id === "sf.two-ff" || mission.id === "sf.por-sync") {
      if (components.filter((c) => isRegType(c.typeId)).length < 2) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "2-FF sync needs two REGISTERs in series on a shared CLK · Living Device",
        };
      }
    }
    if (mission.id === "sf.t-ff") {
      const hasReg = components.some((c) => isRegType(c.typeId) || c.typeId === "C-TFF");
      const hasXor = components.some((c) => c.typeId === "C-XOR" || c.typeId === "C-TFF");
      if (!hasReg || !hasXor) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "T-FF needs REGISTER+XOR (D=T⊕Q) or a C-TFF part · Living Device",
        };
      }
    }
    if (mission.id === "sf.sipo2" || mission.id === "sf.piso2") {
      if (components.filter((c) => isRegType(c.typeId)).length < 2) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Shift chain needs ≥2 REGISTERs on a shared CLK · Living Device",
        };
      }
    }
    if (mission.id === "sf.clk-en" || mission.id === "sf.async-rst") {
      if (!components.some((c) => isRegType(c.typeId))) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Place a REGISTER and wire enable/reset path · Living Device",
        };
      }
    }
    if (mission.id === "sf.counter2") {
      const gates = netlistFromCircuit(
        compsForNetlist(components),
        wiresForNetlist(wires),
        library,
      ).gates;
      const regs = gates.filter((gate) => isRegType(`C-${gate.kind}`)).length;
      const hasNot = gates.some((gate) => gate.kind === "NOT");
      const hasXor = gates.some((gate) => gate.kind === "XOR");
      if (regs < 2 || !hasNot || !hasXor) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "2-bit counter needs 2×REGISTER + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1) · Living Device",
        };
      }
    }
    if (mission.id === "sf.counter4") {
      const gates = netlistFromCircuit(
        compsForNetlist(components),
        wiresForNetlist(wires),
        library,
      ).gates;
      const regs = gates.filter((gate) => isRegType(`C-${gate.kind}`)).length;
      const hasNot = gates.some((gate) => gate.kind === "NOT");
      const hasXor = gates.some((gate) => gate.kind === "XOR");
      if (regs < 4 || !hasNot || !hasXor) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "4-bit counter needs 4×REGISTER + NOT/XOR (and AND for enable chain) · Living Device",
        };
      }
    }
    if (mission.id === "sf.jk-ff") {
      if (components.some((c) => c.typeId === "C-JKFF")) {
        /* native JK cell */
      } else {
        const hasReg = components.some((c) => isRegType(c.typeId));
        const nots = components.filter((c) => c.typeId === "C-NOT").length;
        const ands = components.filter((c) => c.typeId === "C-AND").length;
        const hasOr = components.some((c) => c.typeId === "C-OR");
        if (!hasReg || nots < 2 || ands < 2 || !hasOr) {
          return {
            ok: false,
            missingInputs: [],
            missingOutputs: [],
            rows: [],
            passed: 0,
            total: mission.rows.length,
            message: "JK needs C-JKFF or REGISTER + 2×NOT + 2×AND + OR · Living Device",
          };
        }
      }
    }
    if (mission.id === "sf.seq-10") {
      const hasReg = components.some((c) => isRegType(c.typeId));
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const hasAnd = components.some((c) => c.typeId === "C-AND");
      if (!hasReg || !hasNot || !hasAnd) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Seq-10 needs REGISTER + NOT + AND (Y when prev=1 and A=0) · Living Device",
        };
      }
    }
    if (mission.id === "sf.setup-live") {
      if (!components.some((c) => isRegType(c.typeId))) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Place a REGISTER and wire D/CLK → Q for setup/hold · Living Device",
        };
      }
    }
    if (mission.id === "sf.mem-bit") {
      const hasReg = components.some((c) => isRegType(c.typeId));
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const ands = components.filter((c) => c.typeId === "C-AND").length;
      const hasOr = components.some((c) => c.typeId === "C-OR");
      if (!hasReg || !hasNot || ands < 2 || !hasOr) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "Mem bit needs REGISTER + NOT + 2×AND + OR (write-enable mux into D) · Living Device",
        };
      }
    }
    if (mission.id === "sf.ring3" || mission.id === "sf.uart-shift") {
      const regs = components.filter((c) => isRegType(c.typeId)).length;
      if (regs < 3) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            mission.id === "sf.ring3"
              ? "Ring3 needs 3×REGISTER circulating one-hot on CLK"
              : "UART shift needs 3×REGISTER: SI→Q0→Q1→Q2 on CLK",
        };
      }
    }
    if (mission.id === "sf.gray2") {
      const regs = components.filter((c) => isRegType(c.typeId)).length;
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      if (regs < 2 || !hasNot) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Gray2 needs 2×REGISTER + NOT (D0=¬Q1, D1=Q0) · Living Device",
        };
      }
    }
    if (mission.id === "sf.regfile2") {
      const regs = components.filter((c) => isRegType(c.typeId)).length;
      const hasMux = components.some((c) => c.typeId === "C-MUX2");
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const ands = components.filter((c) => c.typeId === "C-AND").length;
      if (regs < 2 || !hasMux || !hasNot || ands < 2) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            "Regfile2 needs 2×REGISTER + MUX2 + NOT + 2×AND (write decode + read) · Living Device",
        };
      }
    }
    return checkRegisterHold(mission, components, wires, library);
  }
  if (
    mission.id === "sf.mux21" ||
    mission.id === "sf.alu-bit" ||
    mission.id === "sf.rv-decode" ||
    mission.id === "sf.alu-or" ||
    mission.id === "sf.branch-pc" ||
    mission.id === "sf.forward-mux" ||
    mission.id === "sf.shift2" ||
    mission.id === "sf.load-use-stall" ||
    mission.id === "sf.ready-valid" ||
    mission.id === "sf.tag-hit" ||
    mission.id === "sf.or-cover" ||
    mission.id === "sf.wb-mux" ||
    mission.id === "sf.stall-tax"
  ) {
    if (mission.id === "sf.alu-bit") {
      const hasXor = components.some((c) => c.typeId === "C-XOR");
      const hasMux = components.some((c) => c.typeId === "C-MUX2");
      if (!hasXor || !hasMux) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "ALU bit needs XOR + MUX2 (Y = OP ? B : A⊕B) · Living Device",
        };
      }
    } else if (mission.id === "sf.rv-decode" || mission.id === "sf.alu-or") {
      const hasXor = components.some((c) => c.typeId === "C-XOR");
      const hasOr = components.some((c) => c.typeId === "C-OR");
      const hasMux = components.some((c) => c.typeId === "C-MUX2");
      if (!hasXor || !hasOr || !hasMux) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message:
            mission.id === "sf.alu-or"
              ? "ALU-OR needs XOR + OR + MUX2 (Y = OP ? A∨B : A⊕B)"
              : "RV decode needs XOR + OR + MUX2 (Y = S ? A∨B : A⊕B)",
        };
      }
    } else if (mission.id === "sf.branch-pc") {
      if (!components.some((c) => c.typeId === "C-MUX2")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Branch PC needs MUX2 (NEXT = TAKEN ? TGT : PC4) · Living Device",
        };
      }
    } else if (mission.id === "sf.forward-mux") {
      if (!components.some((c) => c.typeId === "C-MUX2")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Forward path needs MUX2 (Y = FWD ? EX : RF) · Living Device",
        };
      }
    } else if (mission.id === "sf.load-use-stall") {
      if (!components.some((c) => c.typeId === "C-AND" || c.typeId === "C-NAND")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Load-use stall needs AND (BUBBLE = LOAD ∧ USE) · Living Device",
        };
      }
    } else if (mission.id === "sf.ready-valid") {
      if (!components.some((c) => c.typeId === "C-AND" || c.typeId === "C-NAND")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Ready/valid needs AND (FIRE = VALID ∧ READY) · Living Device",
        };
      }
    } else if (mission.id === "sf.tag-hit") {
      if (!components.some((c) => c.typeId === "C-AND" || c.typeId === "C-NAND")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Cache tag hit needs AND (HIT = TAG_EQ ∧ VALID) · Living Device",
        };
      }
    } else if (mission.id === "sf.or-cover") {
      if (!components.some((c) => c.typeId === "C-OR" || c.typeId === "C-NOR")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "OR cover needs OR (Y = A ∨ B) · Living Device",
        };
      }
    } else if (mission.id === "sf.wb-mux") {
      if (!components.some((c) => c.typeId === "C-MUX2")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Writeback mux needs MUX2 (WD = MEMTOREG ? MEM : ALU) · Living Device",
        };
      }
    } else if (mission.id === "sf.stall-tax") {
      if (!components.some((c) => c.typeId === "C-OR" || c.typeId === "C-NOR")) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Stall tax needs OR (EXTRA = LU ∨ BR) · Living Device",
        };
      }
    } else if (mission.id === "sf.shift2") {
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const hasAnd = components.some((c) => c.typeId === "C-AND");
      const hasMux = components.some((c) => c.typeId === "C-MUX2");
      if (!hasNot || !hasAnd || !hasMux) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Shift2 needs NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0}) · Living Device",
        };
      }
    } else {
      const hasMux =
        components.some((c) => c.typeId === "C-MUX2") ||
        components.some((c) => c.typeId === "C-CODE") ||
        components.filter((c) =>
          ["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-XOR"].includes(c.typeId),
        ).length >= 2;
      if (!hasMux) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Place mux/ALU structure (MUX2 or gate network) · Living Device",
        };
      }
    }
  }

  // I/O-only predict scaffolds: fail fast with a build coach (not a silent Z table)
  if (mission.id === "sf.and") {
    const hasAnd =
      components.some((c) => c.typeId === "C-AND") ||
      (components.some((c) => c.typeId === "C-NAND") &&
        components.some((c) => c.typeId === "C-NOT"));
    if (!hasAnd) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin · Living Device",
      };
    }
  }
  if (mission.id === "sf.half-add") {
    const native = components.some((c) => c.typeId === "C-HALFADD");
    const hasXor = components.some((c) => c.typeId === "C-XOR");
    const hasAnd =
      components.some((c) => c.typeId === "C-AND") ||
      (components.some((c) => c.typeId === "C-NAND") &&
        components.some((c) => c.typeId === "C-NOT"));
    if (!native && (!hasXor || !hasAnd)) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Half-adder needs C-HALFADD or XOR→Sum and AND→Carry · Living Device",
      };
    }
  }
  if (mission.id === "sf.full-add") {
    const native = components.some((c) => c.typeId === "C-ADDER");
    const xors = components.filter((c) => c.typeId === "C-XOR").length;
    const ands = components.filter((c) => c.typeId === "C-AND").length;
    const ors = components.filter((c) => c.typeId === "C-OR").length;
    const halves = components.filter((c) => c.typeId === "C-HALFADD").length;
    if (!native && halves < 2 && (xors < 2 || ands < 2 || ors < 1)) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Full-adder needs C-ADDER, 2×HALFADD, or 2×XOR+2×AND+OR · Living Device",
      };
    }
  }
  if (mission.id === "sf.cmp-eq") {
    const hasXnor = components.some((c) => c.typeId === "C-XNOR");
    const hasXor = components.some((c) => c.typeId === "C-XOR");
    const hasNot = components.some((c) => c.typeId === "C-NOT");
    if (!hasXnor && !(hasXor && hasNot)) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B · Living Device",
      };
    }
  }
  if (mission.id === "sf.traffic") {
    const nots = components.filter((c) => c.typeId === "C-NOT").length;
    const ands = components.filter((c) => c.typeId === "C-AND").length;
    if (nots < 2 || ands < 2) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Traffic decode needs 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1) · Living Device",
      };
    }
  }
  if (mission.id === "sf.dec24") {
    if (!components.some((c) => c.typeId === "C-DECODER24")) {
      const nots = components.filter((c) => c.typeId === "C-NOT").length;
      const ands = components.filter((c) => c.typeId === "C-AND").length;
      if (nots < 2 || ands < 4) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "2-to-4 decoder needs C-DECODER24 or 2×NOT + 4×AND · Living Device",
        };
      }
    }
  }
  if (mission.id === "sf.demux12") {
    if (!components.some((c) => c.typeId === "C-DEMUX12" || c.typeId === "C-MUX2")) {
      const hasNot = components.some((c) => c.typeId === "C-NOT");
      const ands = components.filter((c) => c.typeId === "C-AND").length;
      if (!hasNot || ands < 2) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "1:2 demux needs C-DEMUX12 or NOT+2×AND · Living Device",
        };
      }
    }
  }
  if (mission.id === "sf.pri-enc") {
    const hasNot = components.some((c) => c.typeId === "C-NOT");
    const hasAnd = components.some((c) => c.typeId === "C-AND");
    const hasOr = components.some((c) => c.typeId === "C-OR");
    if (!hasNot || !hasAnd || !hasOr) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Priority enc needs NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B) · Living Device",
      };
    }
  }
  if (mission.id === "sf.cmp-gt") {
    const hasNot = components.some((c) => c.typeId === "C-NOT");
    const hasAnd = components.some((c) => c.typeId === "C-AND");
    if (!hasNot || !hasAnd) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "GT needs NOT+AND: Y = A AND NOT B · Living Device",
      };
    }
  }
  if (mission.id === "sf.gate1-boss") {
    const hasNand = components.some((c) => c.typeId === "C-NAND");
    const hasAndNot =
      components.some((c) => c.typeId === "C-AND") && components.some((c) => c.typeId === "C-NOT");
    if (!hasNand && !hasAndNot) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Boss living half: place NAND (or AND+NOT) so Y = NOT(A AND B) · Living Device",
      };
    }
  }

  // Timed delay probe on inverter
  if (mission.id === "sf.timing-delay") {
    return checkTimedInverter(mission, components, wires);
  }

  // Core lab: must pass Sum 1..3 (or any core program) in the RV32I mini runner
  if (mission.id === "sf.reg-w4") {
    const regs = components.filter((c) => isRegType(c.typeId)).length;
    const muxes = components.filter((c) => c.typeId === "C-MUX2").length;
    if (regs < 4 || muxes < 3) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Reg-w4 needs 4×REGISTER + 3×MUX2 (2-bit select tree) · Living Device",
        cost: measureConstructionCost(components, wires),
      };
    }
    const labels = components.map((c) => String(c.label || "").toLowerCase());
    const need = ["r0", "r1", "r2", "r3"];
    if (need.some((n) => !labels.includes(n))) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Label the four registers r0..r3 (width arc storage) · Living Device",
        cost: measureConstructionCost(components, wires),
      };
    }
    // No golden free-pass — wire the decode/mux tree and prove vectors on the real netlist
    if (wires.length < 12) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message:
          "Wire the RF: WE×SEL decode into each r*, hold path, MUX tree → Q (≥12 nets) · Living Device",
        cost: measureConstructionCost(components, wires),
      };
    }
    return checkRegisterHold(mission, components, wires, library);
  }

  if (mission.id === "sf.rv32i-build") {
    const labels = new Set(
      components
        .map((c) =>
          String(c.label || "")
            .trim()
            .toUpperCase(),
        )
        .filter(Boolean),
    );
    const need = ["PC", "IMEM", "REGFILE", "ALU", "DMEM", "WB_MUX"];
    const missing = need.filter((n) => !labels.has(n));
    if (missing.length) {
      return emptyCheck(
        mission,
        `Place labeled spine blocks (not a finished core): missing ${missing.join(", ")}`,
        { cost: measureConstructionCost(components, wires) },
      );
    }
    // Datapath spine edges must be wired (not floating islands)
    const edges: [string, string][] = [
      ["PC", "IMEM"],
      ["IMEM", "REGFILE"],
      ["REGFILE", "ALU"],
      ["ALU", "DMEM"],
      ["DMEM", "WB_MUX"],
    ];
    const missingEdges = edges.filter(
      ([a, b]) => !datapathBlocksConnected(components, wires, a, b),
    );
    if (missingEdges.length) {
      const show = missingEdges
        .slice(0, 3)
        .map(([a, b]) => `${a}→${b}`)
        .join(", ");
      return emptyCheck(
        mission,
        `Wire the datapath spine on Living Device (near block bodies): need ${show}`,
        { cost: measureConstructionCost(components, wires) },
      );
    }
    // Program proof: Core lab still required (scaffold ≠ silicon, but run is real)
    if (!coreLabPassed("sum3") && !coreLabPassed()) {
      return emptyCheck(
        mission,
        "Spine wired on Living Device — run Core lab · Sum 1..3 until x5=6 (assemble + run, not a paper core)",
        { cost: measureConstructionCost(components, wires) },
      );
    }
    // Sheet probe: A and Y must exist; prefer live sim, else proximity path via BUF
    const hasA = components.some((c) => c.typeId === "C-INPUT" && c.label === "A");
    const hasY = components.some(
      (c) =>
        (c.typeId === "C-OUTPUT" || c.typeId === "C-LED" || c.typeId === "C-PIXEL") &&
        c.label === "Y",
    );
    if (!hasA || !hasY) {
      return emptyCheck(
        mission,
        "Need labeled INPUT A and OUTPUT/LED Y for sheet probe · Living Device",
        { cost: measureConstructionCost(components, wires) },
      );
    }
    let ayOk = datapathBlocksConnected(components, wires, "A", "Y");
    if (!ayOk) {
      // A→BUF→Y counts
      const bufs = components.filter((c) => c.typeId === "C-BUF" || c.typeId === "C-CODE");
      ayOk = bufs.some((b) => {
        const lab = String(b.label || "BUF");
        // temporary label for touch test using id-based anchors
        const a = components.find((c) => c.label === "A")!;
        const y = components.find((c) => c.label === "Y")!;
        const aa = componentAnchor(a);
        const bb = componentAnchor(b);
        const yy = componentAnchor(y);
        let touchA = false,
          touchY = false;
        for (const w of wires) {
          const pts = (w.points as number[]) || [];
          if (wireTouches(pts, aa.x, aa.y) && wireTouches(pts, bb.x, bb.y)) touchA = true;
          if (wireTouches(pts, yy.x, yy.y) && wireTouches(pts, bb.x, bb.y)) touchY = true;
        }
        return touchA && touchY;
      });
    }
    if (!ayOk) {
      try {
        const nl = netlistFromCircuit(components as never, wires as never);
        const eng = new JsEngine(nl);
        const aGate = nl.gates.find(
          (g) => g.kind === "INPUT" && components.find((c) => c.id === g.id)?.label === "A",
        );
        const yGate = nl.gates.find((g) => {
          const comp = components.find((c) => c.id === g.id);
          if (!comp || comp.label !== "Y") return false;
          return (
            g.kind === "OUTPUT" ||
            g.kind === "LED" ||
            comp.typeId === "C-LED" ||
            comp.typeId === "C-PIXEL"
          );
        });
        if (aGate && yGate) {
          eng.setInput(aGate.id, "1");
          const r = eng.settle();
          const yv = r.values[yGate.output] ?? r.values[`${yGate.id}`] ?? r.values[`${yGate.id}.a`];
          ayOk = yv === "1";
        }
      } catch {
        ayOk = false;
      }
    }
    if (!ayOk) {
      return emptyCheck(
        mission,
        "Wire A through to Y (BUF/CODE) so the sheet can probe the board · Living Device",
        { cost: measureConstructionCost(components, wires) },
      );
    }

    return {
      ok: true,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: mission.rows.length,
      total: mission.rows.length,
      message: "Single-cycle RV datapath labeled + Core lab green · Living Device",
      cost: measureConstructionCost(components, wires),
    };
  }

  if (mission.id === "sf.rv32i-sum") {
    if (!coreLabPassed("sum3")) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: 1,
        message: "Run Core lab · Sum 1..3 until x5=6 (Arch tab → Core lab) · Living Device",
      };
    }
    return {
      ok: true,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 1,
      total: 1,
      message: "Core program passed · structure holds · Living Device",
      cost: measureConstructionCost(components),
    };
  }

  const missingInputs = mission.inputs.filter((l) => !labeled(components, "C-INPUT", l));
  const missingOutputs = mission.outputs.filter((l) => !findDriverOutput(components, l));
  if (missingInputs.length || missingOutputs.length) {
    return {
      ok: false,
      missingInputs,
      missingOutputs,
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: [
        missingInputs.length ? `Missing inputs: ${missingInputs.join(", ")}` : "",
        missingOutputs.length ? `Missing outputs: ${missingOutputs.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }

  // Special path: code-and mission — require a C-CODE block
  if (mission.id === "sf.code-and" || mission.id === "sf.rom-lut") {
    const code = components.find((c) => c.typeId === "C-CODE");
    const hasXor = components.some((c) => c.typeId === "C-XOR" || c.typeId === "C-XNOR");
    if (mission.id === "sf.rom-lut" && !code && !hasXor) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Place a Code ROM (or XOR) implementing Y = A ⊕ B · Living Device",
      };
    }
    if (mission.id === "sf.code-and" && !code) {
      return {
        ok: false,
        missingInputs: [],
        missingOutputs: ["(code block)"],
        rows: [],
        passed: 0,
        total: mission.rows.length,
        message: "Place a Code block and wire A,B → block → Y · Living Device",
      };
    }
    if (mission.id === "sf.code-and" && code) {
      const body = String((code as { code?: string }).code || "").toLowerCase();
      const hasAnd =
        body.includes(" and ") || body.includes("&&") || /y\s*=\s*a\s*&\s*b/.test(body);
      const refsA = body.includes("a");
      const refsB = body.includes("b");
      if (!hasAnd || !refsA || !refsB) {
        return {
          ok: false,
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: mission.rows.length,
          message: "Edit the Code block: y = a and b (both inputs), then re-test · Living Device",
        };
      }
    }
  }

  const inputIds = Object.fromEntries(
    mission.inputs.map((label) => [label, labeled(components, "C-INPUT", label)!.id as string]),
  );
  const outputIds = Object.fromEntries(
    mission.outputs.map((label) => [label, findDriverOutput(components, label)!.id]),
  );

  const nl = netlistFromCircuit(compsForNetlist(components), wiresForNetlist(wires));

  const rows: RowResult[] = [];
  let passed = 0;

  for (const row of mission.rows) {
    const eng = new JsEngine(nl);
    for (const [label, bit] of Object.entries(row.in)) {
      const gateId = inputIds[label];
      if (gateId) eng.setInput(gateId, bit);
    }
    const result = eng.settle();
    const actual: Record<string, Logic> = {};
    let ok = !result.oscillation;
    for (const [label, expected] of Object.entries(row.out)) {
      const outGate = nl.gates.find((g) => g.id === outputIds[label]);
      const node = outGate?.inputs[0] ?? outGate?.output;
      const val: Logic = node ? (result.values[node] ?? "X") : "X";
      actual[label] = val;
      if (val !== expected) ok = false;
    }
    if (ok) passed += 1;
    rows.push({ ok, expected: row.out, actual, in: row.in });
  }

  let failRow: number | undefined;
  let failOutputs: string[] | undefined;
  let failIn: Record<string, string> | undefined;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    if (!r.ok) {
      failRow = i;
      failOutputs = Object.keys(r.expected).filter((k) => r.actual[k] !== r.expected[k]);
      failIn = { ...r.in };
      break;
    }
  }

  const allOk = passed === mission.rows.length && mission.rows.length > 0;
  const cost = measureConstructionCost(components);
  const viol = budgetViolations(mission.budget, cost);
  if (allOk && viol.length) {
    return assignDefined(
      {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows,
        passed,
        total: mission.rows.length,
        budgetFail: true,
        cost,
        message: `Structure works but over budget — ${viol.join(" · ")}. Trim the bridge.`,
      } as MissionCheck,
      { failRow, failOutputs, failIn },
    );
  }
  const failMsg =
    failRow != null
      ? ` · row ${failRow + 1} ${failOutputs?.map((o) => `${o}≠`).join(" ") ?? ""}`.trimEnd()
      : "";
  return assignDefined(
    {
      ok: allOk,
      missingInputs: [],
      missingOutputs: [],
      rows,
      passed,
      total: mission.rows.length,
      cost,
      message: allOk
        ? `All ${mission.rows.length} vectors pass · structure holds`
        : `${passed}/${mission.rows.length} vectors pass — bridge collapses${failMsg}`,
    } as MissionCheck,
    { failRow, failOutputs, failIn },
  );
}

/**
 * Grade an assessment vector set without changing the mission's practice
 * rows. Assessment callers own the held-out rows and can version them
 * independently of the learner-facing curriculum copy.
 */
export function checkMissionOnRows(
  mission: Mission,
  components: YComponent[],
  wires: YWire[],
  rows: MissionRow[],
): MissionCheck {
  return checkMission({ ...mission, rows }, components, wires);
}

/** Static build hint for I/O-only scaffolds (before first Test). */
export function buildScaffoldHint(mission?: Mission | null): string {
  if (!mission) return "";
  switch (mission.id) {
    case "sf.and":
      return "Law: Y = A∧B. Gates → AND between A/B and Y. Wire pin-to-pin (W), then lock prediction.";
    case "sf.mux21":
      return "Law: Y = S?B:A. Place MUX2, wire A/B/S in and Y out. S=0 picks A, S=1 picks B.";
    case "sf.half-add":
      return "Law: Sum=A⊕B, Carry=A∧B. XOR→Sum and AND→Carry; both gates share A and B.";
    case "sf.full-add":
      return "Law: Sum=A⊕B⊕Cin, Cout=majority. Two half-adders — XOR/XOR for Sum, AND/AND+OR for Cout.";
    case "sf.cmp-eq":
      return "Law: Y=1 iff A==B. Place XNOR (or XOR→NOT) between A/B and Y.";

    case "sf.code-and":
      return "Edit Code: change y = a into y = a and b. Ports stay wired — prove the table.";
    case "sf.cmos-inv":
      return "Law: complementary CMOS — pMOS up, nMOS down. Double-click NOT → name paths, lock prediction + Test.";
    case "sf.gate1-boss":
      return "Law: NAND = NOT(A∧B). Boss living: build NAND (or AND→NOT). Clear truth, then Blueprint static finale.";
    case "sf.reg-hold":
      return "Law: Q⁺ = D on rising CLK. Place REGISTER: D and CLK in, Q out — holds between edges.";
    case "sf.shift-reg":
      return "Law: chain D→Q each edge. Place two registers: D→r0→r1, shared CLK. Labels r0/r1 or Q0/Q1.";
    case "sf.fsm-toggle":
      return "Law: Q⁺ = T⊕Q. T-FF: XOR(T,Q) into REGISTER D, CLK on edge — Q toggles when T=1.";
    case "sf.timing-delay":
      return "Law: transport delay is not logic. Place NOT between A and Y; Test samples before/after delay.";
    case "sf.sr-nor":
      return "Law: S sets, R resets; forbid SR=11. Two NORs cross-coupled — hold is 00.";
    case "sf.edge-rise":
      return "Law: rising edge ≠ level. Delay A in a REGISTER; Y = A AND NOT prev on the same cycle.";
    case "sf.counter2":
      return "Law: binary +1 each edge. Two regs, D0=NOT Q0, D1=Q0 XOR Q1, shared CLK.";
    case "sf.counter4":
      return "Law: bit k toggles when lower bits are 1. Four regs on CLK — nibble up-count.";
    case "sf.jk-ff":
      return "Law: Q⁺ = J¬Q + ¬K Q. JK into REGISTER D on CLK — universal bit cell.";
    case "sf.traffic":
      return "Law: one-hot lamps from state. G=¬Q1¬Q0, Y=¬Q1 Q0, R=Q1 — never two greens.";
    case "sf.dec24":
      return "Law: one-hot decode. Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B — exactly one lamp.";
    case "sf.alu-bit":
      return "Law: OP selects path. XOR sum-bit; MUX2 selects B when OP=1 else A⊕B.";
    case "sf.seq-10":
      return "Law: detect 1→0. Sample A into REGISTER; Y = prev AND NOT A (falling edge).";
    case "sf.pri-enc":
      return "Law: A beats B. Y1=A, Y0=¬A∧B, V=A∨B.";
    case "sf.cmp-gt":
      return "Law: Y = A∧¬B. 1-bit greater-than — place AND + NOT on B.";
    case "sf.rom-lut":
      return "Law: memory as pure function. LUT/ROM or CODE y = a xor b.";
    case "sf.rv-decode":
      return "Law: S selects OR vs XOR. Decode path: XOR and OR under MUX — S picks OR vs XOR.";
    case "sf.rv32i-build":
      return "Law: PC→IMEM→RF→ALU→DMEM→WB spine. Wire labeled path + A→BUF→Y; Core lab Sum 1..3.";
    case "sf.pipe-hazard":
      return "Blueprint: load-use needs stall/bubble; forwarding helps ALU; branch is control.";
    case "sf.cpi-reflect":
      return "Blueprint: stall fraction raises CPI; forwarding + residual load-use bubble.";
    case "sf.path-synth":
      return "Blueprint: connect mux/timing path with a named hazard fix.";
    case "sf.setup-live":
      return "Law: meet setup/hold at the flop. Place REGISTER, D and CLK in, Q out.";
    case "sf.mem-bit":
      return "Law: Q⁺ = WE?Din:Q on CLK. Mux Din vs Q with WE, capture on edge.";
    case "sf.alu-or":
      return "Law: Y = OP ? (A∨B) : (A⊕B). XOR and OR in parallel, then MUX2 (OP select).";
    case "sf.ring3":
      return "Law: one-hot token rotates. Three regs Q0→Q1→Q2→Q0 on each posedge.";
    case "sf.uart-shift":
      return "Law: serial in shifts right each CLK. SI→Q0→Q1→Q2.";
    case "sf.datapath1":
      return "Blueprint: name IF/ID/EX/MEM/WB jobs and why clock ≥ critical path.";
    case "sf.handshake":
      return "Blueprint: transfer = ready∧valid; backpressure stalls the producer.";
    case "sf.gray2":
      return "Law: only one bit flips per edge. Two regs + NOT for Gray walk.";
    case "sf.setup-hold":
      return "Law: period ≥ clk→q + logic_max + setup; hold vs contamination. Timing desk — name both bounds.";
    case "sf.branch-pc":
      return "Law: next PC = TAKEN?TGT:PC+4. MUX2 steers TGT vs PC+4 on TAKEN.";
    case "sf.shift2":
      return "Law: left shift vs pass. NOT/AND/MUX pick pass-through vs {A0,0}.";
    case "sf.regfile2":
      return "Law: write port + read MUX. Two-slot RF: decode WE×SEL, hold-mux into regs, MUX read Q.";
    case "sf.reg-w4":
      return "Law: decode SEL, write on WE∧CLK. 4-slot RF: four regs + MUX tree on SEL1/SEL0.";
    case "sf.pla-sop":
      return "Law: majority Y=AB+AC+BC. Edit CODE or gates — SOP cover.";
    case "sf.mutex-light":
      return "Law: one-hot SAFE. Edit CODE so exactly one of G/Y/R is hot.";
    case "sf.add2":
      return "Law: ripple Sum/Cout. 2-bit add: edit CODE (or gates) for S1S0 and Cout.";
    case "sf.alu-w4":
      return "Law: OP picks XOR vs OR per bit. 4-bit ALU: edit CODE at nibble width.";
    case "sf.add-w4":
      return "Law: ripple S3..S0 + Cout. 4-bit add: edit CODE for the full nibble sum.";
    case "sf.alu-w8":
      return "Law: same OP story at byte width. 8-bit ALU: edit CODE — XOR vs OR per bit.";
    case "sf.not":
    case "sf.inverter":
    case "sf.blink":
    case "sf.first-light":
      return "Law: Y=¬A. First light: place NOT between A and Y — then toggle A.";
    case "sf.or-static":
      return "Blueprint Desk: reason Y = A OR B from duals (no live board required).";
    case "sf.voltage":
      return "Law: valid 0 below VOL; invalid band; need VOH ≥ VIH for composition.";
    case "sf.cmos-nand":
      return "Law: NAND = series nMOS, parallel pMOS. Y=0 only when A=B=1.";
    case "sf.kmap2":
      return "Law: cover the 1s. 2-var K-map groups for Y=A+B (OR-of-ANDs).";
    case "sf.fsm-door":
      return "Law: combinational Y(A) has no memory. Door needs state (register/latch).";
    case "sf.cla-idea":
      return "Law: G=A∧B, P=A⊕B. Carry lookahead shortens ripple critical path.";
    case "sf.cache-hit":
      return "Law: hit = tag match ∧ valid. Miss must fetch then refill (or stall).";
    case "sf.meta-sync":
      return "Law: two-flop sync. First may go metastable; second samples a settled value.";
    case "sf.fp-order":
      return "Law: float order ≠ int order. Sign/exp/frac roles — NaN and −0 are classic pitfalls.";
    case "sf.rv-explain":
      return "Law: fetch→decode→RF→ALU→DMEM→WB. Regfile writes on WB when rd valid.";
    case "sf.rv32i-sum":
      return "Law: x5=6 proves the path. Core lab: Arch → Core lab, run Sum 1..3 (RV32I factory optional).";
    case "sf.x86-micro":
      return "Law: variable-length decode needs more front-end state than fixed 32-bit RV.";
    default:
      return "";
  }
}

/** MIT-style first-fail coach — key then localize via t(). */
export function coachFirstFailKey(check: MissionCheck, mission?: Mission | null): string {
  if (!check || check.ok) return "";
  if (check.budgetFail) return "coach.budgetBroke";
  if (check.missingInputs?.length || check.missingOutputs?.length) return "coach.labelPins";
  const msg = (check.message || "").toLowerCase();
  // CODE stub / body fail-fast (checkMission structure gates)
  if (
    msg.includes("majority code") ||
    msg.includes("pairwise") ||
    (mission?.id === "sf.pla-sop" && msg.includes("sop"))
  )
    return "coach.plaMajority";
  if (
    msg.includes("one-hot") ||
    msg.includes("safe code") ||
    (mission?.id === "sf.mutex-light" && msg.includes("safe"))
  )
    return "coach.mutexMultiHot";
  if (msg.includes("2-bit add") || msg.includes("ripple") || msg.includes("s0/s1/cout"))
    return "coach.rippleAdd";
  if (
    msg.includes("width alu") ||
    msg.includes("op selects") ||
    ((mission?.id === "sf.alu-w4" || mission?.id === "sf.alu-w8") && msg.includes("xor"))
  )
    return "coach.aluWidth";
  if (msg.includes("width add") && msg.includes("cout")) return "coach.rippleAdd";
  // Combinational fail with a concrete row: teach backward tracing from the bad output.
  if (
    mission?.id === "sf.blink" &&
    (check as { failRow?: number }).failRow != null &&
    (check as { failOutputs?: string[] }).failOutputs?.length
  ) {
    return "coach.blinkBackward";
  }
  if (mission?.id === "sf.mutex-light") {
    return "coach.mutexMultiHot";
  }
  if (msg.includes("place and") || (mission?.id === "sf.and" && msg.includes("and")))
    return "coach.andBuild";
  if (
    msg.includes("half-adder") ||
    (mission?.id === "sf.half-add" && (msg.includes("xor") || msg.includes("half")))
  )
    return "coach.halfAdd";
  if (msg.includes("mux") || (mission?.id === "sf.mux21" && msg.includes("place")))
    return "coach.muxDrop";
  if (mission?.id === "sf.blink") return "coach.blinkNot";
  if (msg.includes("place not") || (msg.includes("not") && msg.includes("place")))
    return "coach.placeNot";
  if (msg.includes("place ") || msg.includes("wire")) return "coach.buildFirst";
  if (mission?.id === "sf.reg-hold") return "coach.regHold";
  if (mission?.id === "sf.timing-delay") return "coach.timingDelay";
  if (mission?.id === "sf.rv32i-sum") return "coach.rv32iSum";
  if (mission?.id === "sf.mux21") return "coach.muxSelect";
  if (mission?.id === "sf.fsm-toggle") return "coach.fsmToggle";
  if (mission?.id === "sf.alu-bit") return "coach.aluBit";
  if (mission?.id === "sf.full-add") return "coach.fullAdd";
  if (mission?.id === "sf.cmp-eq") return "coach.cmpEq";
  if (mission?.id === "sf.code-and") return "coach.codeAnd";
  if (mission?.id === "sf.cmos-inv") return "coach.cmosInv";
  if (mission?.id === "sf.gate1-boss") return "coach.gate1Boss";
  if (mission?.id === "sf.shift-reg") return "coach.shiftReg";
  if (mission?.id === "sf.or-static") return "coach.orStatic";
  if (mission?.id === "sf.voltage") return "coach.voltage";
  if (mission?.id === "sf.fsm-door") return "coach.fsmDoor";
  if (mission?.id === "sf.counter2" || mission?.id === "sf.counter4") return "coach.counter";
  if (mission?.id === "sf.sr-latch") return "coach.srLatch";
  if (mission?.id === "sf.edge-rise") return "coach.edgeRise";
  if (mission?.id === "sf.alu-or") return "coach.aluOr";
  if (mission?.id === "sf.branch-pc") return "coach.branchPc";
  if (mission?.id === "sf.datapath1") return "coach.datapath1";
  if (mission?.id === "sf.pipe-hazard" || mission?.id === "sf.cpi-reflect") return "coach.pipeline";
  if (mission?.id === "sf.mem-bit") return "coach.memBit";
  if (mission?.id === "sf.ring3") return "coach.ring3";
  if (mission?.id === "sf.gray2") return "coach.gray2";
  if (mission?.id === "sf.setup-hold") return "coach.setupHold";
  if (mission?.id === "sf.handshake") return "coach.handshake";
  if (mission?.id === "sf.cmos-nand") return "coach.cmosNand";
  if (mission?.id === "sf.rv-explain") return "coach.rvExplain";
  if (mission?.id === "sf.jk-ff") return "coach.jkFf";
  if (mission?.id === "sf.alu-w4" || mission?.id === "sf.alu-w8") return "coach.aluWidth";
  if (mission?.id === "sf.add-w4" || mission?.id === "sf.add2") return "coach.rippleAdd";
  if (mission?.id === "sf.reg-w4" || mission?.id === "sf.regfile2") return "coach.regfilePick";
  if (mission?.id === "sf.rv32i-build") return "coach.rv32iBuild";
  if (mission?.id === "sf.meta-sync") return "coach.metaSync";
  if (mission?.id === "sf.two-ff") return "coach.twoFlopSync";
  if (mission?.id === "sf.or-cover") return "coach.kmapOr";
  if (mission?.id === "sf.forward-mux" || mission?.id === "sf.wb-mux") return "coach.forwarding";
  if (
    mission?.id === "sf.load-use-stall" ||
    mission?.id === "sf.stall-tax" ||
    mission?.id === "sf.pipe-hazard"
  )
    return "coach.pipeline";
  if (mission?.id === "sf.ready-valid") return "coach.handshake";
  if (mission?.id === "sf.tag-hit") return "coach.cacheHit";
  if (mission?.id === "sf.pla-sop") return "coach.plaMajority";
  if (mission?.id === "sf.kmap2") return "coach.kmapOr";
  if (mission?.id === "sf.shift2") return "coach.shift2";
  if (mission?.id === "sf.fp-order") return "coach.fpOrder";
  if (mission?.id === "sf.uart-shift") return "coach.uartShift";
  if (mission?.id === "sf.cache-hit") return "coach.cacheHit";
  if (mission?.id === "sf.path-synth") return "coach.pathSynth";
  if (mission?.id === "sf.cla-idea") return "coach.claIdea";
  if (mission?.id === "sf.dec24") return "coach.dec24";
  if (mission?.id === "sf.pri-enc") return "coach.priEnc";
  if (mission?.id === "sf.sr-nor") return "coach.srNor";
  if (mission?.id === "sf.cmp-gt") return "coach.cmpGt";
  if (mission?.id === "sf.setup-live") return "coach.setupLive";
  if (mission?.id === "sf.traffic") return "coach.traffic";
  if (mission?.id === "sf.seq-10") return "coach.seq10";
  if (mission?.id === "sf.rom-lut") return "coach.romLut";
  if (mission?.id === "sf.rv-decode") return "coach.rvDecode";
  if (mission?.id === "sf.x86-micro") return "coach.x86Micro";
  // Alias / legacy ids used by first-hour, floors, and coaches
  if (mission?.id === "sf.not" || mission?.id === "sf.inverter" || mission?.id === "sf.first-light")
    return "coach.blinkNot";
  if (mission?.id === "sf.or") return "coach.orStatic";
  if (mission?.id === "sf.nand") return "coach.gate1Boss";
  if (mission?.id === "sf.latch-sr") return "coach.srLatch";
  if (mission?.id === "sf.dff") return "coach.regHold";
  if (mission?.id === "sf.datapath") return "coach.datapath1";
  if (mission?.id === "sf.cache-sense") return "coach.cacheHit";
  if (mission?.id === "sf.mux-chain") return "coach.muxSelect";
  // Combinational/sequential check produced a concrete failing vector — teach backward trace.
  if (
    check.failOutputs?.length &&
    check.failIn &&
    Object.keys(check.failIn).length > 0 &&
    !msg.includes("place") &&
    !msg.includes("missing")
  ) {
    return "coach.vectorBackward";
  }
  return "coach.genericFail";
}

function formatFailVector(check: MissionCheck): { out: string; vector: string } {
  const out = (check.failOutputs ?? []).slice(0, 4).join(", ");
  const vector = Object.entries(check.failIn ?? {})
    .map(([k, v]) => `${k}=${v}`)
    .join(" ");
  return { out, vector };
}

export function coachFirstFail(
  check: MissionCheck,
  mission?: Mission | null,
  locale: LocaleId = "en",
): string {
  const key = coachFirstFailKey(check, mission);
  if (!key) return "";
  let line = t(key as never, locale);
  const { out, vector } = formatFailVector(check);
  if (key === "coach.vectorBackward" && out && vector) {
    return line.replaceAll("{out}", out).replaceAll("{vector}", vector);
  }
  // MIT habit: every first-fail with a concrete vector names the bad pin + stimulus.
  if (
    out &&
    vector &&
    key !== "coach.budgetBroke" &&
    key !== "coach.labelPins" &&
    key !== "coach.buildFirst" &&
    !line.includes(vector) &&
    !line.includes("{vector}")
  ) {
    const tip = t("coach.failVectorTip" as never, locale)
      .replaceAll("{out}", out)
      .replaceAll("{vector}", vector);
    if (tip && !line.includes(tip.slice(0, 24))) {
      line = `${line} ${tip}`.trim();
    }
  }
  return line;
}

/**
 * Probe window (ns) the demand-pressure throughput goal is measured against —
 * derived from the crossroads probe tuning so the overlay and the check agree.
 */
export const MISSION_PROBE_WINDOW_NS = 0.4;
