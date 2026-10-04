import { uiText as t, type LocaleId } from "../lib/i18n";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import type { Mission, MissionCheck } from "../lib/missions";
import { validateConnection } from "./wiring/connection";

export type WireFinishOrigin = {
  x: number;
  y: number;
  compId: string;
  pinId: string;
  dir: "in" | "out" | "inout";
  width: number;
};

export type WireFinishSnap = {
  compId: string;
  pinId: string;
  x: number;
  y: number;
  dir: "in" | "out" | "inout";
  width: number;
};

export type WireConnectionVerdict = {
  valid: boolean;
  code?: string;
  params?: { sourceWidth: number; targetWidth: number };
  driver: { componentId: string; pinId: string; direction: string };
  receiver: { componentId: string; pinId: string; direction: string };
  width: number;
};

export function sameWirePort(
  origin: { x: number; y: number },
  snap: { x: number; y: number },
): boolean {
  return Math.hypot(origin.x - snap.x, origin.y - snap.y) < 1;
}

export function planFinishWire(input: {
  bindingReady: boolean;
  origin: WireFinishOrigin | null;
  snap: WireFinishSnap;
  verdictValid: boolean;
}): { kind: "no-binding" } | { kind: "same-port" } | { kind: "invalid" } | { kind: "ok" } {
  if (!input.bindingReady || !input.origin) return { kind: "no-binding" };
  if (sameWirePort(input.origin, input.snap)) return { kind: "same-port" };
  if (!input.verdictValid) return { kind: "invalid" };
  return { kind: "ok" };
}

export function connectionVerdictCopy(
  verdict: {
    valid: boolean;
    width: number;
    code?: string;
    params?: { sourceWidth?: number; targetWidth?: number };
  },
  locale: LocaleId,
): string {
  if (verdict.valid)
    return t("wire.connectionValid", locale).replace("{width}", String(verdict.width));
  if (verdict.code === "same-pin") return t("wire.samePin", locale);
  if (verdict.code === "no-driver") return t("wire.noDriver", locale);
  if (verdict.code === "multiple-drivers") return t("wire.multipleDrivers", locale);
  return t("wire.widthMismatch", locale)
    .replace("{sourceWidth}", String(verdict.params?.sourceWidth ?? verdict.width))
    .replace("{targetWidth}", String(verdict.params?.targetWidth ?? verdict.width));
}

export function wireEndpointRole(direction: string): "inout" | "source" | "target" {
  if (direction === "inout") return "inout";
  return direction === "out" || direction === "source" ? "source" : "target";
}

export function connectedPinStatus(locale: LocaleId, destination: string, pinId: string): string {
  return t("status.connectedPin", locale).replace("{dst}", `${destination}.${pinId.toUpperCase()}`);
}

export function postWireClearStatus(input: {
  locale: LocaleId;
  mission: Mission;
  result: MissionCheck;
  requirePrediction: boolean;
  predictionLocked: boolean;
  bossPhase: "living" | "static";
}): "boss-living" | "boss-static" | "complete" | "predict" | "fail" | null {
  if (!input.result.ok) return input.result.message ? "fail" : null;
  if (input.mission.id === "sf.gate1-boss") {
    return input.bossPhase === "living" ? "boss-living" : "boss-static";
  }
  if (input.requirePrediction && !input.predictionLocked) return "predict";
  return "complete";
}

export type KeyboardWirePin = {
  compId: string;
  pinId: string;
  dir: "in" | "out" | "inout";
  x: number;
  y: number;
  width: number;
};

export function planKeyboardWire(input: {
  selectedCount: number;
  pins: readonly KeyboardWirePin[];
  originCompId: string | null;
  origin?: KeyboardWirePin | null;
  connected: (pin: { x: number; y: number }) => boolean;
}): {
  kind: "no-selection" | "no-output" | "finish" | "no-free" | "need-target" | "need-input";
  source?: KeyboardWirePin;
  target?: KeyboardWirePin;
} {
  if (input.selectedCount === 0) return { kind: "no-selection" };
  if (!input.originCompId) {
    const source = input.pins.find((pin) => pin.dir === "out" || pin.dir === "inout");
    if (!source) return { kind: "no-output" };
    const receivers = input.pins.filter(
      (pin) => pin.compId !== source.compId && (pin.dir === "in" || pin.dir === "inout"),
    );
    const target = keyboardWireTarget(receivers, source, input.connected);
    if (target) return { kind: "finish", source, target };
    if (receivers.length) return { kind: "no-free", source };
    return { kind: "need-target", source };
  }
  const receivers = input.pins.filter(
    (pin) => pin.compId !== input.originCompId && (pin.dir === "in" || pin.dir === "inout"),
  );
  const origin = input.origin ?? input.pins.find((pin) => pin.compId === input.originCompId);
  const target = keyboardWireTarget(receivers, origin, input.connected);
  if (target) return { kind: "finish", target };
  return { kind: receivers.length ? "no-free" : "need-input" };
}

function keyboardWireTarget(
  receivers: readonly KeyboardWirePin[],
  source: KeyboardWirePin | undefined,
  connected: (pin: { x: number; y: number }) => boolean,
): KeyboardWirePin | undefined {
  const free = receivers.filter((pin) => !connected(pin));
  // Prefer a compatible port. If none exists, the common finish validator
  // explains the selected target's mismatch and preserves the source for retry.
  return (source && free.find((pin) => validateConnection(
    { componentId: source.compId, pinId: source.pinId, direction: source.dir, width: source.width },
    { componentId: pin.compId, pinId: pin.pinId, direction: pin.dir, width: pin.width },
  ).valid)) || free[0];
}

export function buildWireAddCommand(
  verdict: WireConnectionVerdict,
  points: { x: number; y: number }[],
  layerId: string,
): {
  type: "wire.add";
  points: { x: number; y: number }[];
  options: {
    layerId: string;
    start: { componentId: string; pinId: string; role: "inout" | "source" | "target" };
    end: { componentId: string; pinId: string; role: "inout" | "source" | "target" };
    bitWidth?: number;
  };
} {
  const endRole = wireEndpointRole(verdict.receiver.direction);
  return {
    type: "wire.add",
    points,
    options: {
      layerId,
      start: {
        componentId: verdict.driver.componentId,
        pinId: verdict.driver.pinId,
        role: wireEndpointRole(verdict.driver.direction),
      },
      end: {
        componentId: verdict.receiver.componentId,
        pinId: verdict.receiver.pinId,
        role: endRole === "source" ? "target" : endRole,
      },
      ...(verdict.width > 1 ? { bitWidth: verdict.width } : {}),
    },
  };
}

export function postWireMissionKind(input: {
  completed: boolean;
  award: boolean;
  resultMessage?: string;
  clear: Parameters<typeof postWireClearStatus>[0];
}): ReturnType<typeof postWireClearStatus> {
  if (input.completed) return null;
  if (!input.award) return input.resultMessage ? "fail" : null;
  return postWireClearStatus(input.clear);
}

export function postWireFailStatus(locale: LocaleId, message: string | undefined): string {
  return t("status.connectedMsg", locale).replace(
    "{message}",
    missionCheckMessageCopy(message, locale) || t("coach.genericFail", locale),
  );
}

export type StudioFinishWirePorts = Readonly<{
  ready: boolean;
  origin: WireFinishOrigin | null;
  snap: WireFinishSnap;
  validate: (
    from: { componentId: string; pinId: string; direction: string; width: number },
    to: { componentId: string; pinId: string; direction: string; width: number },
  ) => WireConnectionVerdict;
  setPreview: (verdict: WireConnectionVerdict | null) => void;
  samePortStatus: string;
  verdictCopy: (verdict: WireConnectionVerdict) => string;
  orthogonalize: (
    from: { x: number; y: number },
    to: { x: number; y: number },
  ) => { x: number; y: number }[];
  dispatchAdd: (verdict: WireConnectionVerdict, points: { x: number; y: number }[]) => boolean;
  setFlash: (points: { x: number; y: number }[] | null) => void;
  clearFlashTimer: () => void;
  scheduleFlashClear: (ms: number) => void;
  clearOrigin: () => void;
  setWireActive: (active: boolean) => void;
  setWireDraft: (points: { x: number; y: number }[] | null) => void;
  setWirePreviewPts: (points: { x: number; y: number }[] | null) => void;
  setMagnet: (point: { x: number; y: number } | null) => void;
  originStillEmpty: () => boolean;
  destinationName: (compId: string) => string;
  locale: LocaleId;
  track: () => void;
  simRunning: () => boolean;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
  activeMission: () => Mission | null;
  bindingReady: () => boolean;
  completed: () => readonly string[];
  scopedCheck: (mission: Mission) => MissionCheck;
  setMissionCheck: (result: MissionCheck) => void;
  recordFail: (result: MissionCheck, missionId: string) => void;
  setMissionCheckGate: (result: MissionCheck) => void;
  bumpCheck: () => void;
  patchSession: (patch: { check: MissionCheck }) => void;
  canAward: (input: {
    requirePrediction: boolean;
    predictionLocked: boolean;
    structureOk: boolean;
    scaffold?: string;
    kind?: string;
  }) => boolean;
  requirePrediction: () => boolean;
  predictionLocked: () => boolean;
  bossPhase: () => "living" | "static";
  enterBoss: () => void;
  openMissionRail: () => void;
  completeMission: (mission: Mission) => void;
  actionStatus: (kind: ReturnType<typeof postWireMissionKind>) => string | null;
  failStatus: (message: string | undefined) => string;
  setStatus: (status: string) => void;
  refresh: () => void;
}>;

export function applyStudioFinishWire(p: StudioFinishWirePorts): boolean {
  const origin = p.origin;
  if (!p.ready || !origin) return false;
  const verdict = p.validate(
    { componentId: origin.compId, pinId: origin.pinId, direction: origin.dir, width: origin.width },
    { componentId: p.snap.compId, pinId: p.snap.pinId, direction: p.snap.dir, width: p.snap.width },
  );
  const plan = planFinishWire({
    bindingReady: true,
    origin,
    snap: p.snap,
    verdictValid: verdict.valid,
  });
  p.setPreview(verdict);
  if (plan.kind === "same-port") {
    p.setStatus(p.samePortStatus);
    return false;
  }
  if (plan.kind === "invalid") {
    p.setStatus(p.verdictCopy(verdict));
    return false;
  }
  const originIsDriver =
    verdict.driver.componentId === origin.compId && verdict.driver.pinId === origin.pinId;
  const points = p.orthogonalize(
    originIsDriver ? origin : p.snap,
    originIsDriver ? p.snap : origin,
  );
  // A viewer permission change or document rebind can refuse the command.
  // Keep the draft and the boundary's explanation instead of announcing success.
  if (!p.dispatchAdd(verdict, points)) return false;
  // success flash along new wire
  p.setFlash(points);
  p.clearFlashTimer();
  p.scheduleFlashClear(380);
  p.clearOrigin();
  p.setWireActive(false);
  p.setWireDraft(null);
  p.setWirePreviewPts(null);
  p.setPreview(null);
  p.setMagnet({ x: p.snap.x, y: p.snap.y });
  globalThis.setTimeout(() => {
    if (p.originStillEmpty()) p.setMagnet(null);
  }, 220);
  p.setStatus(connectedPinStatus(p.locale, p.destinationName(p.snap.compId), p.snap.pinId));
  p.track();
  // Factorio loop: bits should move immediately
  if (!p.simRunning()) p.setSimRunning(true);
  queueMicrotask(() => {
    p.runSim();
    const mission = p.activeMission();
    if (!mission || !p.bindingReady()) return;
    if (p.completed().includes(mission.id)) return;
    const result = p.scopedCheck(mission);
    p.setMissionCheck(result);
    if (p.activeMission()) p.recordFail(result, p.activeMission()!.id);
    p.setMissionCheckGate(result);
    p.bumpCheck();
    p.patchSession({ check: result });
    const kind = postWireMissionKind({
      completed: false,
      award:
        result.ok &&
        p.canAward({
          requirePrediction: p.requirePrediction(),
          predictionLocked: p.predictionLocked(),
          structureOk: true,
          ...(mission.scaffold !== undefined ? { scaffold: mission.scaffold } : {}),
          ...(mission.kind !== undefined ? { kind: mission.kind } : {}),
        }),
      ...(result.message ? { resultMessage: result.message } : {}),
      clear: {
        locale: p.locale,
        mission,
        result,
        requirePrediction: p.requirePrediction(),
        predictionLocked: p.predictionLocked(),
        bossPhase: p.bossPhase(),
      },
    });
    if (kind === "boss-living") p.enterBoss();
    else if (kind === "boss-static") p.openMissionRail();
    else if (kind === "complete") p.completeMission(mission);
    const status = p.actionStatus(kind);
    if (status) p.setStatus(status);
    else if (kind === "fail") {
      // Keep wire tool; coach the next gap without a second Test click
      p.setStatus(p.failStatus(result.message));
    }
  });
  p.refresh();
  return true;
}
