import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CircuitBinding } from "@signal-foundry/collab";
import type { Mission, MissionCheck } from "../lib/missions";
import { validateConnection } from "./wiring/connection";
import {
  applyStudioFinishWire,
  buildWireAddCommand,
  postWireFailStatus,
  type StudioFinishWirePorts,
  type WireFinishSnap,
} from "./studioFinishWire";
import { postWireActionStatus } from "./studioMissionUi";
import { componentDisplayName } from "./labels";
import type { OpaqueStudioSession } from "./studioAppSession";

// The app `s` object is a live closure; builders stay structural (same as studioAppSession).
interface WireFinishHostView {
  localeId: () => LocaleId;
  getBinding: () => CircuitBinding | undefined;
  components: () => readonly { id: string }[];
  activeLayerId: () => string;
  connectionVerdictCopy: (verdict: unknown) => string;
  orthogonalize: (
    a: { x: number; y: number },
    b: { x: number; y: number },
  ) => { x: number; y: number }[];
  setWireConnectionPreview: (preview: unknown) => void;
  dispatchDocumentCommand: (command: unknown) => unknown;
  setWireFlash: (points: { x: number; y: number }[] | null) => void;
  wireFlashTimerRef: { get(): number; set(next: number): void };
  clearWireOriginAndGesture: () => void;
  getWireOrigin: () => StudioFinishWirePorts["origin"];
  setWireActive: (active: boolean) => void;
  setWireDraft: (points: { x: number; y: number }[] | null) => void;
  setWirePreviewPts: (points: { x: number; y: number }[] | null) => void;
  setMagnet: (point: { x: number; y: number } | null) => void;
  track: (event: { type: string }) => void;
  simRunning: () => boolean;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
  activeMission: () => Mission | null;
  completedMissions: () => readonly string[];
  scopedMissionCheck: (m: Mission) => MissionCheck;
  setMissionCheck: (result: MissionCheck) => void;
  recordFailTrace: (result: unknown, missionId: string) => void;
  setMissionCheckGate: (result: MissionCheck) => void;
  setCheckEpoch: (update: (n: number) => number) => void;
  patchSession: (patch: { check: MissionCheck }) => void;
  canAwardMissionClear: StudioFinishWirePorts["canAward"];
  effectiveRequirePrediction: () => boolean;
  getPredictionLocked: () => boolean;
  bossPhase: () => "living" | "static";
  enterBossStaticFinale: () => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  completeMissionFoundry: (m: Mission) => void;
  setStatus: (status: string) => void;
  refresh: () => void;
}

function session(s: OpaqueStudioSession): WireFinishHostView {
  return s as unknown as WireFinishHostView;
}

/** App-closure ports for the finish-wire wrapper (mirrors studioAppSession builders). */
export function createStudioWireFinishAction(
  bag: OpaqueStudioSession,
): (snap: WireFinishSnap) => boolean {
  const s = session(bag);
  return (snap) =>
    applyStudioFinishWire({
      ready: !!s.getBinding(),
      origin: s.getWireOrigin(),
      snap,
      validate: (from, to) => {
        const verdict = validateConnection(
          {
            componentId: from.componentId,
            pinId: from.pinId,
            direction: from.direction as "in" | "out" | "inout",
            width: from.width,
          },
          {
            componentId: to.componentId,
            pinId: to.pinId,
            direction: to.direction as "in" | "out" | "inout",
            width: to.width,
          },
        );
        return {
          valid: verdict.valid,
          driver: { componentId: from.componentId, pinId: from.pinId, direction: from.direction },
          receiver: { componentId: to.componentId, pinId: to.pinId, direction: to.direction },
          width: "width" in verdict ? verdict.width : 1,
        };
      },
      setPreview: (verdict) => s.setWireConnectionPreview(verdict),
      samePortStatus: t("status.pickDifferentPort", s.localeId()),
      verdictCopy: (verdict) => s.connectionVerdictCopy(verdict),
      orthogonalize: s.orthogonalize,
      dispatchAdd: (verdict, points) =>
        s.dispatchDocumentCommand(buildWireAddCommand(verdict, points, s.activeLayerId())),
      setFlash: s.setWireFlash,
      clearFlashTimer: () => {
        const timer = s.wireFlashTimerRef.get();
        if (timer) window.clearTimeout(timer);
      },
      scheduleFlashClear: (ms) => {
        s.wireFlashTimerRef.set(window.setTimeout(() => s.setWireFlash(null), ms));
      },
      clearOrigin: s.clearWireOriginAndGesture,
      setWireActive: s.setWireActive,
      setWireDraft: s.setWireDraft,
      setWirePreviewPts: s.setWirePreviewPts,
      setMagnet: s.setMagnet,
      originStillEmpty: () => !s.getWireOrigin(),
      destinationName: (compId) => {
        const dst = s.components().find((c) => c.id === compId);
        return dst ? componentDisplayName(dst as never) : "port";
      },
      locale: s.localeId(),
      track: () => s.track({ type: "wire_add" }),
      simRunning: s.simRunning,
      setSimRunning: s.setSimRunning,
      runSim: s.runSim,
      activeMission: s.activeMission,
      bindingReady: () => !!s.getBinding(),
      completed: s.completedMissions,
      scopedCheck: (m) => s.scopedMissionCheck(m),
      setMissionCheck: s.setMissionCheck,
      recordFail: (result, missionId) => s.recordFailTrace(result, missionId),
      setMissionCheckGate: s.setMissionCheckGate,
      bumpCheck: () => s.setCheckEpoch((n) => n + 1),
      patchSession: s.patchSession,
      canAward: s.canAwardMissionClear,
      requirePrediction: s.effectiveRequirePrediction,
      predictionLocked: s.getPredictionLocked,
      bossPhase: s.bossPhase,
      enterBoss: s.enterBossStaticFinale,
      openMissionRail: () => {
        s.setInspectorTab("mission");
        s.setRightPanelOpen(true);
      },
      completeMission: (m) => s.completeMissionFoundry(m),
      actionStatus: (kind) => {
        const key = postWireActionStatus(kind);
        return key ? t(key, s.localeId()) : null;
      },
      failStatus: (message) => postWireFailStatus(s.localeId(), message),
      setStatus: s.setStatus,
      refresh: s.refresh,
    });
}
