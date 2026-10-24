import type { Text } from "../i18n";
import { LIBRARY } from "../model/library";
import type { Circuit, Project } from "../model/types";
import { createStore } from "../state/store";
import { LEVELS, type Level } from "./levels";
import { scoreOf } from "./score";

/*
 * Achievements: a short, honest list in the Steam style. Each one names something you really did,
 * checked from facts the game already has (a solve, your saved scores, the board you are editing).
 * Nothing is granted for time spent or clicks. Unlocks are stored on this device.
 */

export type AchievementId =
  | "first"
  | "par"
  | "beat"
  | "improve"
  | "nandSweep"
  | "onlyNand"
  | "solve25"
  | "unaided"
  | "chipV3"
  | "repeat32"
  | "shared"
  | "fastCpu";

export interface Achievement {
  id: AchievementId;
  /** Printed on the chip badge, like a chip's glyph. */
  mark: string;
  title: Text;
  detail: Text;
}

const t = (en: string, pt: string): Text => ({ en, pt, fr: en, hi: en, "zh-TW": en, "zh-CN": en });

/** The Mini Beta CPU: the puzzle "A CPU under 1 ns" is measured on. */
export const CPU_LEVEL = "minibeta";
export const FAST_CPU_PS = 1000;
export const REPEAT_COPIES = 32;
const NAND_CHAPTER = 1;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first", mark: "1", title: t("First light", "Primeira luz"), detail: t("Solve your first puzzle.", "Resolva seu primeiro desafio.") },
  { id: "par", mark: "★★★", title: t("On par", "No par"), detail: t("Match our best design on any puzzle.", "Iguale nosso melhor projeto em qualquer desafio.") },
  { id: "beat", mark: "<", title: t("Better than ours", "Melhor que o nosso"), detail: t("Beat our best design on a puzzle.", "Supere nosso melhor projeto em um desafio.") },
  { id: "improve", mark: "↻", title: t("Back for more", "De volta para melhorar"), detail: t("Improve your own best score on a solved puzzle.", "Melhore sua própria pontuação em um desafio já resolvido.") },
  {
    id: "nandSweep",
    mark: "NAND",
    title: t("Under par everywhere", "No par em tudo"),
    detail: t("Three stars on every puzzle in Logic from NAND.", "Três estrelas em todos os desafios de Lógica a partir de NAND."),
  },
  {
    id: "onlyNand",
    mark: "⊼",
    title: t("Only NAND", "Só NAND"),
    detail: t("Solve a puzzle that offers other gates using nothing but NAND.", "Resolva um desafio que oferece outras portas usando apenas NAND."),
  },
  { id: "solve25", mark: "25", title: t("Twenty-five", "Vinte e cinco"), detail: t("Solve 25 puzzles.", "Resolva 25 desafios.") },
  { id: "unaided", mark: "10", title: t("On your own", "Por conta própria"), detail: t("Solve 10 puzzles without the step-by-step hints.", "Resolva 10 desafios sem as dicas passo a passo.") },
  { id: "chipV3", mark: "v3", title: t("Version 3", "Versão 3"), detail: t("Make a chip and improve it until it reaches version 3.", "Crie um chip e melhore até chegar à versão 3.") },
  { id: "repeat32", mark: "×32", title: t("Thirty-two of a kind", "Trinta e dois iguais"), detail: t("Put 32 copies of one chip on a board.", "Coloque 32 cópias de um chip em uma placa.") },
  { id: "shared", mark: "↗", title: t("Shared a circuit", "Circuito compartilhado"), detail: t("Copy or send a link to one of your circuits.", "Copie ou envie o link de um dos seus circuitos.") },
  { id: "fastCpu", mark: "<1ns", title: t("A CPU under 1 ns", "Uma CPU abaixo de 1 ns"), detail: t("Finish the Mini Beta CPU with a clock period under 1 ns.", "Termine a CPU Mini Beta com período de clock abaixo de 1 ns.") },
];

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

/* ---------- Storage ---------- */

const KEY = "forge:achievements";

export function readAchievements(): Partial<Record<AchievementId, number>> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Partial<Record<AchievementId, number>>) : {};
  } catch {
    return {};
  }
}

/** Bumped on every unlock; `last` is the newest one, for the toast. */
export const achievementBus = createStore<{ v: number; last: AchievementId | null }>({ v: 0, last: null });

/** Store the ones not unlocked yet; returns only the new ones. */
export function unlockAchievements(ids: AchievementId[], at = Date.now()): AchievementId[] {
  if (!ids.length) return [];
  const all = readAchievements();
  const fresh = [...new Set(ids)].filter((id) => !all[id] && achievementById(id));
  if (!fresh.length) return [];
  for (const id of fresh) all[id] = at;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked: the unlock still shows this session */
  }
  for (const id of fresh) achievementBus.set((s) => ({ v: s.v + 1, last: id }));
  return fresh;
}

/* ---------- Rules (pure, so they are easy to test) ---------- */

export interface SolveFacts {
  level: Level;
  gates: number;
  critical: number;
  /** Clock period or slowest path of the solved board, in picoseconds. */
  ps: number;
  /** Your best score on this puzzle before this solve (undefined: first solve). */
  previousBest?: number;
  /** The board you solved it with. */
  circuit: Circuit;
}

/** Best scores per puzzle id (lower is better), as saved progress keeps them. */
export type Bests = Record<string, { best: number } | undefined>;

const scored = (level: Level) => !level.cpu && !level.frame && level.id !== "wire";

/** Every gate on the board is a NAND (no other gates, no chips or ready-made blocks). */
export function onlyNand(circuit: Circuit): boolean {
  const logic = circuit.parts.filter((p) => {
    const category = LIBRARY[p.kind]?.category;
    return category !== "io" && category !== "wiring";
  });
  return logic.length > 0 && logic.every((p) => p.kind === "nand");
}

/** Achievements earned by one solve, given progress AFTER saving it. */
export function solveAchievements(f: SolveFacts, bests: Bests, assisted: (id: string) => boolean): AchievementId[] {
  const out: AchievementId[] = ["first"];
  const { level } = f;
  const score = scoreOf(level, f);
  if (scored(level) && score <= level.par) out.push("par");
  if (scored(level) && score < level.par) out.push("beat");
  if (f.previousBest !== undefined && score < f.previousBest) out.push("improve");
  if (level.allowed.some((k) => k !== "nand" && !["split", "merge", "const"].includes(k)) && onlyNand(f.circuit)) out.push("onlyNand");
  if (level.id === CPU_LEVEL && f.ps > 0 && f.ps < FAST_CPU_PS) out.push("fastCpu");
  out.push(...progressAchievements(bests, assisted));
  return out;
}

/** Achievements that follow from saved progress alone (also re-checked when Progress opens). */
export function progressAchievements(bests: Bests, assisted: (id: string) => boolean): AchievementId[] {
  const out: AchievementId[] = [];
  const solved = LEVELS.filter((l) => bests[l.id]);
  if (solved.length > 0) out.push("first");
  if (solved.length >= 25) out.push("solve25");
  if (solved.filter((l) => !assisted(l.id)).length >= 10) out.push("unaided");
  const sweep = LEVELS.filter((l) => l.chapter === NAND_CHAPTER && scored(l));
  if (sweep.length && sweep.every((l) => (bests[l.id]?.best ?? Infinity) <= l.par)) out.push("nandSweep");
  if (solved.some((l) => scored(l) && bests[l.id]!.best <= l.par)) out.push("par");
  return out;
}

/** Achievements visible on the board you are editing: a chip at version 3, 32 copies of one chip. */
export function boardAchievements(project: Pick<Project, "circuits">): AchievementId[] {
  const out: AchievementId[] = [];
  const circuits = Object.values(project.circuits);
  if (circuits.some((c) => c.isChip && (c.versions?.at(-1)?.v ?? 0) >= 3)) out.push("chipV3");
  for (const c of circuits) {
    const count = new Map<string, number>();
    for (const p of c.parts) if (p.kind === "chip") count.set(String(p.props.circuit), (count.get(String(p.props.circuit)) ?? 0) + 1);
    if ([...count.values()].some((n) => n >= REPEAT_COPIES)) {
      out.push("repeat32");
      break;
    }
  }
  return out;
}

/** Call when a circuit link was copied or sent. Other parts of the game may dispatch `forge:shared` instead. */
export const markShared = () => unlockAchievements(["shared"]);
export const SHARED_EVENT = "forge:shared";
