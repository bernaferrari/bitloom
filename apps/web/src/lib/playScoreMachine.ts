import type { ProjectDocument } from "@signal-foundry/project-model";
import type { LocaleId } from "./i18n";
import type { Bit, Mission, MissionRow } from "./missions";

export const SCORE_CONTROLS_MISSION_ID = "sf.score-controls";
export type ScoreMachineMissionId = "sf.counter4" | "sf.counter-display" | typeof SCORE_CONTROLS_MISSION_ID;
export type ScoreMachineStage = {
  missionId: ScoreMachineMissionId;
  circuitMetadataKey: string;
  title: Record<LocaleId, string>;
  goal: Record<LocaleId, string>;
  reward: Record<LocaleId, string>;
  hint: Record<LocaleId, string>;
  nextMissionId?: ScoreMachineMissionId;
};

export const SCORE_MACHINE_STAGES: readonly ScoreMachineStage[] = [
  {
    missionId: "sf.counter4", circuitMetadataKey: "playDirectionCircuitId",
    title: { en: "Build the counter", "pt-BR": "Construa o contador" },
    goal: { en: "Count 0–15, then wrap to 0, advancing once on each rising clock edge. Select the counter and use Make Chip to package it as a reusable chip.", "pt-BR": "Conte de 0 a 15 e volte a 0, avançando uma vez por borda de subida do clock. Selecione o contador e use Make Chip (Criar chip da seleção) para torná-lo reutilizável." },
    reward: { en: "A machine that remembers", "pt-BR": "Uma máquina que lembra" },
    hint: { en: "Q0 toggles each tick; each higher bit toggles when all lower bits are 1. Keep the count between edges. Select your working counter and choose Make Chip before testing the completed build.", "pt-BR": "Q0 alterna a cada pulso; cada bit superior alterna quando todos os inferiores são 1. Mantenha a contagem entre bordas. Selecione seu contador e escolha Criar chip da seleção (Make Chip) antes de testar a construção completa." },
    nextMissionId: "sf.counter-display",
  },
  {
    missionId: "sf.counter-display", circuitMetadataKey: "playCounterDisplayCircuitId",
    title: { en: "Give it a display", "pt-BR": "Adicione um display" },
    goal: { en: "Connect Q3–Q0 to the Count display’s D3–D0. Watch 0–9, A–F, then 0.", "pt-BR": "Conecte Q3–Q0 a D3–D0 do display Count. Veja 0–9, A–F e depois 0." },
    reward: { en: "A readable score", "pt-BR": "Uma pontuação legível" },
    hint: { en: "D3 is the top display pin; D0 is the bottom. A–F represent decimal 10–15. Keep the reusable counter and its clock.", "pt-BR": "D3 é o pino superior do display; D0 é o inferior. A–F representam 10–15 em decimal. Preserve o contador reutilizável e seu clock." },
    nextMissionId: SCORE_CONTROLS_MISSION_ID,
  },
  {
    missionId: SCORE_CONTROLS_MISSION_ID, circuitMetadataKey: "playScoreControlsCircuitId",
    title: { en: "Take control", "pt-BR": "Assuma o controle" },
    goal: { en: "Add EN and RESET ports to your copied counter chip. EN pauses and resumes your score. RESET clears it on the next rising edge, even while paused.", "pt-BR": "Adicione portas EN e RESET ao chip copiado do contador. EN pausa e retoma a pontuação. RESET zera na próxima borda de subida, mesmo em pausa." },
    reward: { en: "Your working Score Machine", "pt-BR": "Sua Máquina de Pontuação funcionando" },
    hint: { en: "Double-click your copied counter chip. Add inputs named EN and RESET inside, then update its D logic: RESET → 0, otherwise EN → increment, otherwise keep Q. Keep CLK connected directly. Return to the parent sheet and wire its EN/RESET controls to the new chip ports. Resume score, then step the clock to play.", "pt-BR": "Clique duas vezes no chip copiado do contador. Adicione entradas EN e RESET dentro e atualize a lógica de D: RESET → 0; caso contrário, EN → incrementar; sem EN, mantenha Q. Mantenha CLK conectado diretamente. Volte à folha principal e ligue os controles EN/RESET às novas portas do chip. Retome a pontuação e avance o clock para jogar." },
  },
];

export function scoreMachineStage(missionId: string | null | undefined) {
  return SCORE_MACHINE_STAGES.find((stage) => stage.missionId === missionId);
}

function completedStages(metadata: ProjectDocument["metadata"]): ScoreMachineMissionId[] {
  try {
    const value: unknown = JSON.parse(metadata.playScoreCompleted ?? "[]");
    if (!Array.isArray(value)) return [];
    return SCORE_MACHINE_STAGES.filter((stage) => value.includes(stage.missionId)).map((stage) => stage.missionId);
  } catch { return []; }
}

export function scoreMachineStageWasTested(metadata: ProjectDocument["metadata"], missionId: string) {
  return completedStages(metadata).some((id) => id === missionId);
}

export function scoreMachineStageCompleted(metadata: ProjectDocument["metadata"], stage: ScoreMachineStage) {
  return scoreMachineStageWasTested(metadata, stage.missionId);
}

/** Call only after the live stage passes. This records history, not edited-board validity. */
export function markScoreMachineStageComplete(metadata: ProjectDocument["metadata"], missionId: string) {
  const stage = scoreMachineStage(missionId);
  if (!stage || metadata.playMachine !== "score") return metadata;
  return { ...metadata, playScoreCompleted: JSON.stringify([...new Set([...completedStages(metadata), stage.missionId])]) };
}

export function scoreMachineProgress(metadata: ProjectDocument["metadata"], circuitId?: string) {
  if (metadata.playMachine !== "score") return null;
  const stage = scoreMachineStage(circuitId ? metadata[`playMission:${circuitId}`] : metadata.missionId);
  if (!stage) return null;
  const completed = completedStages(metadata).length;
  return { stage, index: SCORE_MACHINE_STAGES.indexOf(stage), total: SCORE_MACHINE_STAGES.length, completed, finished: completed === SCORE_MACHINE_STAGES.length };
}

/** Resume real unfinished work, even if the player last inspected an earlier sheet. */
export function scoreMachineResume(project: Pick<ProjectDocument, "metadata" | "circuitDocuments">) {
  if (project.metadata.playMachine !== "score") return null;
  const available = SCORE_MACHINE_STAGES.flatMap((stage) => {
    const circuitId = project.metadata[stage.circuitMetadataKey];
    return circuitId && project.circuitDocuments[circuitId] ? [{ stage, circuitId }] : [];
  });
  const resume = [...available].reverse().find(({ stage }) => !scoreMachineStageCompleted(project.metadata, stage)) ?? available.at(-1);
  if (!resume) return null;
  const completed = completedStages(project.metadata).length;
  return { ...resume, completed, total: SCORE_MACHINE_STAGES.length, finished: completed === SCORE_MACHINE_STAGES.length };
}

function scoreOutputs(count: number, display: boolean): Record<string, Bit> {
  const out: Record<string, Bit> = {};
  for (let bit = 0; bit < 4; bit++) {
    const value = ((count >> bit) & 1) ? "1" : "0";
    out[`Q${bit}`] = value;
    if (display) out[`H${bit}`] = value;
  }
  return out;
}

export function scoreCounterRows(display = false): MissionRow[] {
  return Array.from({ length: 33 }, (_, edge) => ({ in: { CLK: edge % 2 ? "1" : "0" }, out: scoreOutputs(Math.ceil(edge / 2) % 16, display) }));
}

/** Control changes during a held clock never count; RESET has synchronous priority. */
export function scoreControlsRows(): MissionRow[] {
  const rows: MissionRow[] = [];
  let previousClock: Bit = "0";
  let count = 0;
  const sample = (CLK: Bit, EN: Bit = "1", RESET: Bit = "0") => {
    if (previousClock === "0" && CLK === "1") count = RESET === "1" ? 0 : EN === "1" ? (count + 1) % 16 : count;
    rows.push({ in: { CLK, EN, RESET }, out: scoreOutputs(count, true) });
    previousClock = CLK;
  };
  const pulse = (EN: Bit = "1", RESET: Bit = "0") => { sample("0", EN, RESET); sample("1", EN, RESET); sample("1", EN, RESET); };
  sample("0");
  for (let n = 0; n < 5; n++) pulse();
  sample("1", "0"); // Pausing at high clock must retain the nonzero score.
  for (let n = 0; n < 3; n++) pulse("0");
  sample("1", "1"); // Resuming while high cannot create a clock edge.
  pulse();
  sample("1", "0", "1"); // RESET while high must not clear asynchronously.
  sample("0", "0", "1");
  sample("1", "0", "1"); // RESET wins even when EN=0.
  sample("1", "1", "0");
  pulse();
  pulse("1", "1"); // RESET also wins when enabled.
  sample("1", "1", "0");
  for (let n = 0; n < 16; n++) pulse(); // Every display bit and wrap are tested after reset.
  for (let n = 0; n < 3; n++) pulse();
  pulse("0"); pulse("0"); pulse();
  sample("0");
  return rows;
}

export function scoreMachineMission(missionId: string, base?: Mission): Mission | undefined {
  const stage = scoreMachineStage(missionId);
  if (!stage) return undefined;
  const display = stage.missionId !== "sf.counter4";
  const controls = stage.missionId === SCORE_CONTROLS_MISSION_ID;
  return {
    ...base, id: stage.missionId, title: stage.title.en, goal: stage.goal.en,
    desire: controls ? "Turn the counter you built into a score you can pause, resume, and reset." : "Build one machine, then make it more useful.",
    blurb: "The same machine grows from memory into a readable, controllable score.", reward: stage.reward.en,
    hint: stage.hint.en,
    inputs: controls ? ["CLK", "EN", "RESET"] : ["CLK"],
    outputs: Object.keys(scoreOutputs(0, display)), rows: controls ? scoreControlsRows() : scoreCounterRows(display),
    scaffold: "living", requirePrediction: false, domainId: "sequential_timing", kind: "commission",
    ...(controls ? { continuation: "explore" as const } : {}),
    ...(stage.missionId === "sf.counter4" && !base ? { seed: "counter4" } : {}),
  };
}

export function scoreControlsMission(): Mission { return scoreMachineMission(SCORE_CONTROLS_MISSION_ID)!; }
export function isScoreMachineDisplayMission(missionId: string) { return missionId === "sf.counter-display" || missionId === SCORE_CONTROLS_MISSION_ID; }
