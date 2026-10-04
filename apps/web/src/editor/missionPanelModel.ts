import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachFirstFail, type Mission, type MissionCheck } from "../lib/missions";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";

export type MissionPanelMission = Readonly<{
  id: string;
  scaffold?: string;
  kind?: string;
  requirePrediction?: boolean;
  outputs?: readonly string[];
  rows?: readonly Readonly<{ in: Record<string, string>; out: Record<string, string> }>[];
  title?: string;
}>;

export type PredSuggestion = Readonly<{
  attr: string;
  requireOutput?: string;
  okKey: string;
  badKey: string;
  okAttr: string;
  badAttr: string;
  ok: Readonly<Record<string, "0" | "1">>;
  bad: Readonly<Record<string, "0" | "1">>;
}>;

const PRED_SUGGESTIONS: Readonly<Record<string, PredSuggestion>> = {
  "sf.blink": {
    attr: "pred-suggest",
    requireOutput: "Y",
    okKey: "pred.y_1_if_a_0_not",
    badKey: "pred.y_0_if_a_0",
    okAttr: "pred-suggest-y1",
    badAttr: "pred-suggest-y0",
    ok: { Y: "1" },
    bad: { Y: "0" },
  },
  "sf.and": {
    attr: "pred-suggest-and",
    requireOutput: "Y",
    okKey: "pred.y_0_if_a_b_0_and",
    badKey: "pred.y_1_if_a_b_0",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Y: "0" },
    bad: { Y: "1" },
  },
  "sf.mux21": {
    attr: "pred-suggest-mux",
    requireOutput: "Y",
    okKey: "pred.y_0_if_s_0_selects_a_0",
    badKey: "pred.y_1_if_s_0_selects_a_0",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Y: "0" },
    bad: { Y: "1" },
  },
  "sf.half-add": {
    attr: "pred-suggest-half",
    okKey: "pred.sum_0_carry_0_if_a_b_0",
    badKey: "pred.sum_1_carry_1_if_a_b_0",
    okAttr: "pred-suggest-half-ok",
    badAttr: "pred-suggest-half-bad",
    ok: { Sum: "0", Carry: "0" },
    bad: { Sum: "1", Carry: "1" },
  },
  "sf.full-add": {
    attr: "pred-suggest-full",
    okKey: "pred.sum_0_cout_0_if_all_inputs_0",
    badKey: "pred.sum_1_cout_1_if_all_inputs_0",
    okAttr: "pred-suggest-full-ok",
    badAttr: "pred-suggest-full-bad",
    ok: { Sum: "0", Cout: "0" },
    bad: { Sum: "1", Cout: "1" },
  },
  "sf.cmp-eq": {
    attr: "pred-suggest-cmp",
    requireOutput: "Y",
    okKey: "pred.y_1_if_a_b_0_equal",
    badKey: "pred.y_0_if_a_b_0",
    okAttr: "pred-suggest-y1",
    badAttr: "pred-suggest-y0",
    ok: { Y: "1" },
    bad: { Y: "0" },
  },
  "sf.gate1-boss": {
    attr: "pred-suggest-boss",
    requireOutput: "Y",
    okKey: "pred.y_1_if_a_b_0_nand",
    badKey: "pred.y_0_if_a_b_0",
    okAttr: "pred-suggest-y1",
    badAttr: "pred-suggest-y0",
    ok: { Y: "1" },
    bad: { Y: "0" },
  },
  "sf.cmos-inv": {
    attr: "pred-suggest-cmos",
    requireOutput: "Y",
    okKey: "pred.y_1_if_a_0_cmos_inv",
    badKey: "pred.y_0_if_a_0",
    okAttr: "pred-suggest-y1",
    badAttr: "pred-suggest-y0",
    ok: { Y: "1" },
    bad: { Y: "0" },
  },
  "sf.code-and": {
    attr: "pred-suggest-code",
    requireOutput: "Y",
    okKey: "pred.y_0_if_a_b_0_and_in_code",
    badKey: "pred.y_1_if_a_b_0",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Y: "0" },
    bad: { Y: "1" },
  },
  "sf.reg-hold": {
    attr: "pred-suggest-reghold",
    requireOutput: "Q",
    okKey: "pred.q_0_before_first_rise",
    badKey: "pred.q_1_before_first_rise",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Q: "0" },
    bad: { Q: "1" },
  },
  "sf.timing-delay": {
    attr: "pred-suggest-timing",
    requireOutput: "Y",
    okKey: "pred.y_1_if_a_0_after_delay",
    badKey: "pred.y_0_if_a_0",
    okAttr: "pred-suggest-y1",
    badAttr: "pred-suggest-y0",
    ok: { Y: "1" },
    bad: { Y: "0" },
  },
  "sf.fsm-toggle": {
    attr: "pred-suggest-tff",
    requireOutput: "Q",
    okKey: "pred.q_0_at_start_t0_clk0",
    badKey: "pred.q_1_at_start",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Q: "0" },
    bad: { Q: "1" },
  },
  "sf.shift-reg": {
    attr: "pred-suggest-shift",
    okKey: "pred.q0_q1_0_before_first_edge",
    badKey: "pred.q0_q1_1_before_first_edge",
    okAttr: "pred-suggest-shift-ok",
    badAttr: "pred-suggest-shift-bad",
    ok: { Q0: "0", Q1: "0" },
    bad: { Q0: "1", Q1: "1" },
  },
  "sf.alu-or": {
    attr: "pred-suggest-aluor",
    requireOutput: "Y",
    okKey: "pred.y_0_if_a_b_op_0_xor_path",
    badKey: "pred.y_1_if_a_b_op_0",
    okAttr: "pred-suggest-y0",
    badAttr: "pred-suggest-y1",
    ok: { Y: "0" },
    bad: { Y: "1" },
  },
};

export function isBlueprintMission(
  mission: Pick<MissionPanelMission, "scaffold" | "kind">,
  blueprintMode?: boolean,
): boolean {
  return blueprintMode || mission.scaffold === "blueprint" || mission.kind === "static_cert";
}

export function predictionCoachKind(
  mission: Pick<MissionPanelMission, "requirePrediction">,
  opts: Readonly<{ locked: boolean; blueprint: boolean; primaryCoachOwns: boolean }>,
): "full" | "lite" | "none" {
  if (!mission.requirePrediction || opts.locked || opts.blueprint) return "none";
  return opts.primaryCoachOwns ? "lite" : "full";
}

export function canLockPrediction(
  outputs: readonly string[],
  pred: Readonly<Record<string, string>>,
): boolean {
  return outputs.length > 0 && outputs.every((k) => pred[k] === "0" || pred[k] === "1");
}

export function truthTablePercent(
  check: Readonly<{ passed: number; total: number }> | null | undefined,
): number {
  if (!check || !check.total) return 0;
  return Math.round((check.passed / check.total) * 100);
}

export function filterMissionList<T extends { id: string; title?: string }>(opts: {
  missions: readonly T[];
  query: string;
  unlocked: ReadonlySet<string>;
  completed: ReadonlySet<string>;
  currentId: string;
  title?: (mission: T) => string;
}): T[] {
  const searchable = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  const q = searchable(opts.query);
  const base = opts.missions.filter(
    (m) => opts.unlocked.has(m.id) || opts.completed.has(m.id) || m.id === opts.currentId,
  );
  if (!q) return base;
  return base.filter(
    (m) =>
      searchable(m.id).includes(q) ||
      searchable(m.title || "").includes(q) ||
      searchable(opts.title?.(m) ?? "").includes(q),
  );
}

export function visibleCapsuleList<T extends { id: string }>(opts: {
  missions: readonly T[];
  primaryCoachOwns: boolean;
  currentId: string;
  completed: ReadonlySet<string>;
}): T[] {
  if (!opts.primaryCoachOwns) return [...opts.missions];
  return opts.missions
    .filter((m) => m.id === opts.currentId || opts.completed.has(m.id))
    .slice(0, 4);
}

export function fillFirstRowPrediction(
  mission: Pick<MissionPanelMission, "outputs" | "rows">,
  current: Readonly<Record<string, "0" | "1">>,
): Record<string, "0" | "1"> {
  const next: Record<string, "0" | "1"> = { ...current };
  const row = mission.rows?.[0];
  for (const k of mission.outputs ?? []) {
    const exp = row?.out[k];
    next[k] = exp === "0" || exp === "1" ? exp : "0";
  }
  return next;
}

export function predSuggestionsFor(
  missionId: string,
  outputs: readonly string[],
): PredSuggestion | null {
  const row = PRED_SUGGESTIONS[missionId];
  if (!row) return null;
  if (row.requireOutput && outputs[0] !== row.requireOutput) return null;
  return row;
}

export function scaffoldBadgeLabel(
  scaffold: string | undefined,
  locale: LocaleId,
): string | undefined {
  if (!scaffold) return undefined;
  if (scaffold === "living") return t("mission.scaffoldLiving", locale);
  if (scaffold === "blueprint") return t("mission.scaffoldBlueprint", locale);
  return scaffold;
}

export function certCountLabel(done: number, total: number, locale: LocaleId): string {
  return t("mission.certCount", locale)
    .replace("{done}", String(done))
    .replace("{total}", String(total));
}

export function missionBeatLabel(
  beat: number,
  beats: number,
  theme: string | null | undefined,
  locale: LocaleId,
): string {
  return t("mission.labBeat", locale)
    .replace("{beat}", String(beat))
    .replace("{beats}", String(beats))
    .replace("{theme}", theme ? ` · ${theme}` : "");
}

export function firstStimulusPairs(
  inputs: readonly string[],
  rowIn: Record<string, string> | undefined,
): { key: string; value: string }[] {
  return inputs.map((key) => ({ key, value: rowIn?.[key] ?? "?" }));
}

export function lockedPredValue(
  out: string,
  local: Readonly<Record<string, string>>,
  prop: Readonly<Record<string, string>> | null | undefined,
): string {
  return local[out] ?? prop?.[out] ?? "?";
}

export function distinctMasteryBarPct(done: number, total: number): number {
  return Math.min(100, Math.round((done / Math.max(1, total)) * 100));
}

export function resolvePredictionLocked(opts: {
  documentLocked?: boolean;
  globalLocked?: boolean;
  gateLocked: boolean;
  propLocked?: boolean;
  requirePrediction?: boolean;
  sessionLocked?: boolean;
}): boolean {
  if (opts.documentLocked || opts.globalLocked || opts.gateLocked || opts.propLocked) return true;
  return !!opts.requirePrediction && !!opts.sessionLocked;
}

export function readExternalPredLock(): { documentLocked: boolean; globalLocked: boolean } {
  let documentLocked = false;
  let globalLocked = false;
  try {
    documentLocked =
      typeof document !== "undefined" && document.documentElement.dataset.predLocked === "1";
  } catch {
    /* ignore */
  }
  try {
    const g = (globalThis as unknown as { __csPredGate?: { locked?: boolean } }).__csPredGate;
    globalLocked = !!g?.locked;
  } catch {
    /* ignore */
  }
  return { documentLocked, globalLocked };
}

export function staticResultLabel(ok: boolean, score: number, locale: LocaleId): string {
  return ok
    ? t("mission.staticPass", locale).replace("{score}", String(score))
    : t("mission.staticNotYet", locale).replace("{score}", String(score));
}

export function dispatchMissionSupport(topic: "testStructure" | "progress" | "hierarchy"): void {
  window.dispatchEvent(new CustomEvent("cs:open-support", { detail: { topic } }));
}

export function resolveLiveMission<T extends { id: string }>(
  sessionMissionId: string | null | undefined,
  missions: readonly T[],
  fallback: T,
): T {
  if (!sessionMissionId || sessionMissionId === fallback.id) return fallback;
  return missions.find((m) => m.id === sessionMissionId) ?? fallback;
}

export function completedIdSet(
  sessionIds: readonly string[],
  propIds?: readonly string[],
): Set<string> {
  return new Set(sessionIds.length ? sessionIds : (propIds ?? []));
}

export function pickEffectiveCheck<T>(...candidates: Array<T | null | undefined>): T | null {
  return candidates.find((c) => c != null) ?? null;
}

export function panelLayout(embedded: boolean | undefined): "embedded" | "full" {
  return embedded ? "embedded" : "full";
}

export function showAssessmentPanel(kind: string | undefined, id: string): boolean {
  return kind === "assessment" || id.includes("quiz");
}

export function skillsLine(ready: number, total: number, locale: LocaleId): string {
  return t("mission.skillsLine", locale)
    .replace("{ready}", String(ready))
    .replace("{total}", String(total));
}

export function ownedBorrowedLine(
  owned: number,
  total: number,
  borrowed: number,
  locale: LocaleId,
): string {
  return t("mission.ownedBorrowed", locale)
    .replace("{owned}", String(owned))
    .replace("{total}", String(total))
    .replace("{borrowed}", String(borrowed));
}

export function distinctMasteryLine(done: number, total: number, locale: LocaleId): string {
  return t("mission.distinctMasteryLine", locale)
    .replace("{done}", String(done))
    .replace("{total}", String(total));
}

export function truthProgressLabel(passed: number, total: number, pct: number): string {
  return `${passed}/${total} · ${pct}%`;
}

export function failCoachText(
  check: { ok?: boolean; message?: string; completionBlocked?: "hierarchy" | "cmos" } | null,
  mission: Mission,
  locale: LocaleId,
): string {
  if (!check || check.ok !== false) return "";
  if (check.completionBlocked && check.message)
    return missionCheckMessageCopy(check.message, locale);
  try {
    const tip = coachFirstFail(check as MissionCheck, mission, locale);
    if (tip) return tip;
    const msg = missionCheckMessageCopy((check as MissionCheck).message, locale);
    return msg || t("coach.genericFail", locale);
  } catch {
    return t("coach.genericFail", locale);
  }
}

export function showNextAction(
  checkOk: boolean | undefined,
  blueprintOk: boolean | undefined,
  completed: boolean,
): boolean {
  return !!(checkOk || blueprintOk || completed);
}

export function certCompletedIds(
  sessionIds: readonly string[],
  propIds: readonly string[] | undefined,
  campaignIds: readonly string[] | undefined,
): string[] {
  if (sessionIds.length) return [...sessionIds];
  return [...(propIds ?? campaignIds ?? [])];
}

export function unlockedForSearch(
  query: string,
  unlocked: ReadonlySet<string>,
  defaultUnlocked: (ids: ReadonlySet<string>) => ReadonlySet<string>,
): ReadonlySet<string> {
  return query.trim() ? unlocked : defaultUnlocked(unlocked);
}

export function showPredLocked(opts: {
  locked: boolean;
  requirePrediction: boolean | undefined;
  blueprint: boolean;
}): boolean {
  return opts.locked && !!opts.requirePrediction && !opts.blueprint;
}

export function showFillHint(check: { ok?: boolean } | null): boolean {
  return !!check && check.ok === false;
}

export function checkDisabled(requirePrediction: boolean | undefined, locked: boolean): boolean {
  return !!requirePrediction && !locked;
}

export function safeScaffoldHint(build: () => string): string {
  try {
    return build();
  } catch {
    return "";
  }
}

export function missionCopyFallback(m: {
  title: string;
  desire?: string;
  goal: string;
  blurb: string;
}): { title: string; desire?: string; goal: string; blurb: string } {
  return {
    title: m.title,
    ...(m.desire ? { desire: m.desire } : {}),
    goal: m.goal,
    blurb: m.blurb,
  };
}

export function blueprintScoreCard(scored: { ok: boolean; hits?: string[]; score: number }): {
  ok: boolean;
  hits: string[];
  score: number;
} {
  return { ok: scored.ok, hits: scored.hits ?? [], score: scored.score };
}

export function applyCheckGate<T>(
  result: T | void | null | undefined,
  setGate: (next: T) => void,
): void {
  if (!result) return;
  try {
    setGate(result);
  } catch {
    /* */
  }
}
