import { configuredLocale } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import { blueprintKeyPhrases } from "../lib/blueprintCopy";
import { createEffect, createMemo, createSignal, onCleanup, onMount } from "solid-js";
import { hasPrimaryAssembleCoach } from "../lib/firstHour";
import {
  MISSIONS,
  scoreBlueprintAnswer,
  buildScaffoldHint,
  type MissionCheck,
} from "../lib/missions";
import { blueprintMisses } from "../lib/steamBridge";
import { computeReadiness, type ReadinessSnapshot } from "../lib/mastery";
import { ownershipFrontier } from "../lib/ownership";
import { getStudioSession } from "../lib/studioSession";
import { certificationProgress, loadCampaign, unlockedCapsuleIds } from "../lib/campaignPaths";
import { defaultUnlockedCapsuleIds } from "../lib/distinctLabs";
import {
  getPredictionLocked,
  getPredictionDraft,
  getMissionCheck,
  getActiveMissionId,
  setPredLocked,
  setPredDraft,
  setMissionCheckGate,
  subscribePredGate,
  type MissionCheckLike,
} from "../lib/predGate";
import {
  applyCheckGate,
  blueprintScoreCard,
  canLockPrediction as canLockPredictionDraft,
  certCompletedIds,
  completedIdSet,
  failCoachText,
  filterMissionList,
  isBlueprintMission,
  missionCopyFallback,
  pickEffectiveCheck,
  predictionCoachKind,
  readExternalPredLock,
  resolveLiveMission,
  resolvePredictionLocked,
  safeScaffoldHint,
  truthTablePercent,
  unlockedForSearch,
} from "./missionPanelModel";
import type { MissionPanelProps } from "./missionPanelTypes";

export function shouldResetPredDesk(prevId: string, nextId: string): boolean {
  return nextId !== prevId;
}

export function createMissionPanelState(props: MissionPanelProps) {
  const localeId = () => props.locale ?? configuredLocale();
  const [gateTick, setGateTick] = createSignal(0);
  onMount(() => {
    const bump = () => setGateTick((n) => n + 1);
    onCleanup(subscribePredGate(bump));
    window.addEventListener("cs:session", bump);
    onCleanup(() => window.removeEventListener("cs:session", bump));
    bump();
  });

  const liveMission = () => {
    gateTick();
    return resolveLiveMission(getStudioSession().missionId, MISSIONS, props.mission);
  };
  const copy = createMemo(() =>
    missionCopy(liveMission().id, localeId(), missionCopyFallback(liveMission())),
  );
  const completed = () => completedIdSet(getStudioSession().completedIds, props.completedIds);
  const effectiveCheck = (): MissionCheck | MissionCheckLike | null => {
    gateTick();
    const id = liveMission().id;
    const session = getStudioSession();
    // A cleared gate is meaningful: editing or changing lessons invalidates
    // the old result, so never resurrect a result captured at panel mount.
    if (getActiveMissionId() === id) return getMissionCheck();
    return pickEffectiveCheck(
      session.missionId === id ? session.check : null,
      getActiveMissionId() === null ? getMissionCheck() : null,
      props.mission.id === id ? props.check : null,
    );
  };
  const pct = () => truthTablePercent(effectiveCheck());
  const readiness = createMemo<ReadinessSnapshot | null>(() =>
    props.mastery ? computeReadiness(props.mastery) : null,
  );
  const frontier = createMemo(() => (props.ownership ? ownershipFrontier(props.ownership) : null));

  const [bpAnswer, setBpAnswer] = createSignal("");
  const [bpResult, setBpResult] = createSignal<{
    ok: boolean;
    hits: string[];
    score: number;
  } | null>(null);
  const [predLocal, setPredLocal] = createSignal<Record<string, "0" | "1">>({
    ...getPredictionDraft(),
  });
  let predMissionId = liveMission().id;
  createEffect(() => {
    const id = liveMission().id;
    if (!shouldResetPredDesk(predMissionId, id)) return;
    predMissionId = id;
    setPredLocal({});
    setBpResult(null);
    setBpAnswer("");
  });
  const locked = () => {
    gateTick();
    return resolvePredictionLocked({
      ...readExternalPredLock(),
      gateLocked: getPredictionLocked(),
      propLocked: props.mission.id === liveMission().id && !!props.predictionLocked,
      requirePrediction: !!liveMission().requirePrediction,
      sessionLocked: getStudioSession().predictionLocked,
    });
  };
  const canLockPrediction = createMemo(() =>
    canLockPredictionDraft(liveMission().outputs ?? [], predLocal()),
  );
  function setPred(next: Record<string, "0" | "1">) {
    setPredLocal({ ...next });
    setPredDraft(next);
    props.onPredictionChange?.(next);
  }

  const isBlueprint = () => isBlueprintMission(liveMission(), props.blueprintMode);
  const primaryCoachOwns = () => hasPrimaryAssembleCoach(liveMission().id);
  const predCoach = () =>
    predictionCoachKind(liveMission(), {
      locked: locked(),
      blueprint: isBlueprint(),
      primaryCoachOwns: primaryCoachOwns(),
    });

  function submitBlueprint() {
    const m = liveMission();
    const bp = m.blueprint;
    if (!bp) return;
    const phrases = blueprintKeyPhrases(m.id, localeId(), bp.keyPhrases);
    const scored = scoreBlueprintAnswer(bpAnswer(), bp, phrases);
    setBpResult(blueprintScoreCard(scored));
    props.onBlueprintSubmit?.(bpAnswer(), scored, m);
    try {
      if (bp.keyPhrases) blueprintMisses(bpAnswer(), phrases);
    } catch {
      /* optional analytics */
    }
  }

  const camp = () => loadCampaign();
  const certProg = createMemo(() =>
    certificationProgress(
      certCompletedIds(getStudioSession().completedIds, props.completedIds, camp().completed),
    ),
  );
  const failCoach = createMemo(() => failCoachText(effectiveCheck(), liveMission(), localeId()));
  const scaffoldHint = createMemo(() => safeScaffoldHint(() => buildScaffoldHint(liveMission())));
  const [labSearch, setLabSearch] = createSignal("");
  const missionList = createMemo(() => {
    const q = labSearch().trim();
    return filterMissionList({
      missions: MISSIONS,
      query: q,
      unlocked: unlockedForSearch(q, unlockedCapsuleIds(camp()), defaultUnlockedCapsuleIds),
      completed: completed(),
      currentId: liveMission().id,
      title: (mission) => missionCopy(mission.id, localeId(), mission).title,
    });
  });

  return {
    localeId,
    liveMission,
    copy,
    completed,
    effectiveCheck,
    pct,
    readiness,
    frontier,
    bpAnswer,
    setBpAnswer,
    bpResult,
    predLocal,
    setPred,
    locked,
    canLockPrediction,
    isBlueprint,
    primaryCoachOwns,
    predCoach,
    submitBlueprint,
    certProg,
    failCoach,
    scaffoldHint,
    labSearch,
    setLabSearch,
    missionList,
    onLock: (draft: Record<string, "0" | "1">) => {
      setPred(draft);
      setPredDraft(draft);
      setPredLocked(true);
      props.onCommitPrediction?.(draft);
    },
    onCheck: () => applyCheckGate(props.onCheck?.(), setMissionCheckGate),
  };
}
