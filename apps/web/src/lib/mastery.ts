import {
  GATE1_SKILLS,
  MASTERY_DIMS,
  READINESS,
  SIGNAL_FOUNDRY,
  type MasteryDim,
  type ScaffoldLevel,
  type SkillId,
} from "./foundryCurriculum";
import { masteryDimCopy } from "./foundryCopy";
import { skillCopy } from "./skillCopy";
import { configuredLocale } from "./i18n";

export type EvidenceEvent = {
  id: string;
  skillId: SkillId;
  dim: MasteryDim;
  at: string;
  capsuleId?: string | undefined;
  scaffold?: ScaffoldLevel | undefined;
  note?: string | undefined;
  /** 0–1 quality */
  score?: number;
};

export type SkillMastery = {
  skillId: SkillId;
  dims: Partial<Record<MasteryDim, number>>; // best score 0–1
  variants: number;
  lastAt?: string;
};

export type ReadinessSnapshot = {
  gate1Ready: boolean;
  domainScores: Record<string, number>;
  skillReady: number;
  skillTotal: number;
  staticPasses: number;
  predictPasses: number;
  disclaimer: string;
  updatedAt: string;
};

export type MasteryState = {
  evidence: EvidenceEvent[];
  skills: Record<string, SkillMastery>;
  completedCapsules: string[];
  predictions: Record<string, { committed: boolean; correct?: boolean | undefined }>;
};

const KEY = "circuit-foundry.mastery.v1";

export function emptyMastery(): MasteryState {
  return { evidence: [], skills: {}, completedCapsules: [], predictions: {} };
}

export function loadMastery(): MasteryState {
  if (typeof localStorage === "undefined") return emptyMastery();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyMastery();
    const p = JSON.parse(raw) as MasteryState;
    return {
      evidence: Array.isArray(p.evidence) ? p.evidence : [],
      skills: p.skills && typeof p.skills === "object" ? p.skills : {},
      completedCapsules: Array.isArray(p.completedCapsules) ? p.completedCapsules : [],
      predictions: p.predictions && typeof p.predictions === "object" ? p.predictions : {},
    };
  } catch {
    return emptyMastery();
  }
}

export function saveMastery(state: MasteryState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function recordEvidence(
  state: MasteryState,
  ev: Omit<EvidenceEvent, "id" | "at"> & { at?: string },
): MasteryState {
  const event: EvidenceEvent = {
    id: `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    at: ev.at ?? new Date().toISOString(),
    skillId: ev.skillId,
    dim: ev.dim,
    score: ev.score ?? 1,
  };
  if (ev.capsuleId !== undefined) event.capsuleId = ev.capsuleId;
  if (ev.scaffold !== undefined) event.scaffold = ev.scaffold;
  if (ev.note !== undefined) event.note = ev.note;
  const evidence = [...state.evidence, event].slice(-500);
  const prev = state.skills[ev.skillId] ?? {
    skillId: ev.skillId,
    dims: {},
    variants: 0,
  };
  const score = event.score ?? 1;
  const dims = { ...prev.dims, [ev.dim]: Math.max(prev.dims[ev.dim] ?? 0, score) };
  const skills = {
    ...state.skills,
    [ev.skillId]: {
      ...prev,
      dims,
      variants: prev.variants + (ev.dim === "construct" || ev.dim === "transfer" ? 1 : 0),
      lastAt: event.at,
    },
  };
  const next = { ...state, evidence, skills };
  saveMastery(next);
  return next;
}

export function markCapsuleComplete(state: MasteryState, capsuleId: string): MasteryState {
  if (state.completedCapsules.includes(capsuleId)) return state;
  const next = {
    ...state,
    completedCapsules: [...state.completedCapsules, capsuleId],
  };
  const cap = SIGNAL_FOUNDRY.find((c) => c.id === capsuleId);
  let s = next;
  if (cap) {
    for (const skillId of cap.skillIds) {
      const skill = GATE1_SKILLS.find((x) => x.id === skillId);
      const dims = skill?.requiredDims ?? ["construct"];
      for (const dim of dims) {
        let score = 0.75;
        if (dim === "construct") score = 1;
        if (dim === "predict" && cap.requirePrediction) {
          score = state.predictions[capsuleId]?.correct ? 1 : 0.7;
        }
        if (dim === "transfer" && (cap.scaffold === "blueprint" || cap.scaffold === "timed")) {
          score = 1;
        }
        s = recordEvidence(s, {
          skillId,
          dim,
          capsuleId,
          scaffold: cap.scaffold,
          score,
        });
      }
    }
  }
  saveMastery(s);
  return s;
}

export function setPrediction(
  state: MasteryState,
  capsuleId: string,
  committed: boolean,
  correct?: boolean,
): MasteryState {
  const pred: { committed: boolean; correct?: boolean } = { committed };
  if (correct !== undefined) pred.correct = correct;
  const next: MasteryState = {
    ...state,
    predictions: {
      ...state.predictions,
      [capsuleId]: pred,
    },
  };
  saveMastery(next);
  return next;
}

export function skillIsReady(m: SkillMastery | undefined, skillId: SkillId): boolean {
  const skill = GATE1_SKILLS.find((s) => s.id === skillId);
  if (!skill || !m) return false;
  return skill.requiredDims.every((d) => (m.dims[d] ?? 0) >= 0.7);
}

export function readinessPercent(state: MasteryState): number {
  const r = computeReadiness(state);
  const skillFrac = r.skillTotal ? r.skillReady / r.skillTotal : 0;
  const domainFrac =
    Object.values(r.domainScores).reduce((a, b) => a + b, 0) /
    Math.max(1, Object.keys(r.domainScores).length);
  const examBoost = r.gate1Ready ? 0.15 : Math.min(0.12, (r.staticPasses + r.predictPasses) * 0.02);
  return Math.round(Math.min(99, (skillFrac * 0.55 + domainFrac * 0.3 + examBoost) * 100));
}

export function computeReadiness(state: MasteryState): ReadinessSnapshot {
  const domainScores: Record<string, number> = {};
  const byDomain = new Map<string, SkillId[]>();
  for (const s of GATE1_SKILLS) {
    const list = byDomain.get(s.domainId) ?? [];
    list.push(s.id);
    byDomain.set(s.domainId, list);
  }
  let skillReady = 0;
  for (const [dom, ids] of byDomain) {
    let ready = 0;
    for (const id of ids) {
      if (skillIsReady(state.skills[id], id)) {
        ready++;
        skillReady++;
      }
    }
    domainScores[dom] = ids.length ? ready / ids.length : 0;
  }
  const staticPasses = state.evidence.filter(
    (e) => e.dim === "transfer" && (e.scaffold === "blueprint" || e.scaffold === "timed") && (e.score ?? 0) >= 0.7,
  ).length;
  const predictPasses = state.evidence.filter((e) => e.dim === "predict" && (e.score ?? 0) >= 0.7).length;
  const domainsOk = Object.values(domainScores).every((v) => v >= 0.5);
  const gate1Ready =
    skillReady >= Math.ceil(GATE1_SKILLS.length * 0.7) &&
    domainsOk &&
    staticPasses >= 1 &&
    predictPasses >= 2 &&
    state.completedCapsules.length >= 4;

  return {
    gate1Ready,
    domainScores,
    skillReady,
    skillTotal: GATE1_SKILLS.length,
    staticPasses,
    predictPasses,
    disclaimer: READINESS.disclaimer,
    updatedAt: new Date().toISOString(),
  };
}

export function skillLabel(skillId: string): string {
  const sk = GATE1_SKILLS.find((x) => x.id === skillId);
  if (!sk) return skillId;
  return skillCopy(sk.id, configuredLocale(), sk).title;
}

export function dimLabel(d: MasteryDim): string {
  const base = MASTERY_DIMS.find((x) => x.id === d);
  if (!base) return d;
  return masteryDimCopy(d, configuredLocale(), base).title;
}
