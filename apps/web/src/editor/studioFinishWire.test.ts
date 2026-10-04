import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyStudioFinishWire,
  connectedPinStatus,
  connectionVerdictCopy,
  planFinishWire,
  planKeyboardWire,
  postWireClearStatus,
  postWireFailStatus,
  postWireMissionKind,
  sameWirePort,
  wireEndpointRole,
  type StudioFinishWirePorts,
} from "./studioFinishWire";

describe("studio finish wire", () => {
  it("rejects a click on the same port", () => {
    expect(sameWirePort({ x: 8, y: 8 }, { x: 8, y: 8 })).toBe(true);
    expect(sameWirePort({ x: 0, y: 0 }, { x: 40, y: 0 })).toBe(false);
  });

  it("maps pin directions onto wire endpoint roles", () => {
    expect(wireEndpointRole("inout")).toBe("inout");
    expect(wireEndpointRole("out")).toBe("source");
    expect(wireEndpointRole("in")).toBe("target");
  });

  it("routes a living boss clear to the static finale", () => {
    expect(
      postWireClearStatus({
        locale: "en",
        mission: { id: "sf.gate1-boss" } as never,
        result: { ok: true } as never,
        requirePrediction: false,
        predictionLocked: true,
        bossPhase: "living",
      }),
    ).toBe("boss-living");
    expect(
      postWireClearStatus({
        locale: "en",
        mission: { id: "sf.and" } as never,
        result: { ok: true } as never,
        requirePrediction: false,
        predictionLocked: true,
        bossPhase: "living",
      }),
    ).toBe("complete");
  });

  it("plans keyboard wire finish from selected pins", () => {
    const pins = [
      { compId: "a", pinId: "y", dir: "out" as const, x: 0, y: 0, width: 1 },
      { compId: "b", pinId: "a", dir: "in" as const, x: 40, y: 0, width: 1 },
    ];
    expect(
      planKeyboardWire({ selectedCount: 0, pins, originCompId: null, connected: () => false }).kind,
    ).toBe("no-selection");
    expect(
      planKeyboardWire({ selectedCount: 2, pins, originCompId: null, connected: () => false }),
    ).toMatchObject({
      kind: "finish",
      source: pins[0],
      target: pins[1],
    });
    expect(
      planKeyboardWire({ selectedCount: 2, pins, originCompId: "a", connected: () => true }).kind,
    ).toBe("no-free");
  });

  it("connects a bus to its matching free input instead of the target's first scalar control", () => {
    const source = { compId: "source", pinId: "y", dir: "out" as const, x: 0, y: 0, width: 8 };
    const clock = { compId: "target", pinId: "clk", dir: "in" as const, x: 40, y: 0, width: 1 };
    const data = { ...clock, pinId: "d", y: 20, width: 8 };
    expect(planKeyboardWire({ selectedCount: 2, pins: [source, clock, data], originCompId: null, connected: () => false }))
      .toMatchObject({ kind: "finish", source, target: data });
  });

  it("retains an existing bus source when only the target is selected for the next keyboard connection", () => {
    const source = { compId: "source", pinId: "y", dir: "out" as const, x: 0, y: 0, width: 8 };
    const clock = { compId: "target", pinId: "clk", dir: "in" as const, x: 40, y: 0, width: 1 };
    const data = { ...clock, pinId: "d", y: 20, width: 8 };
    expect(planKeyboardWire({ selectedCount: 1, pins: [clock, data], originCompId: source.compId, origin: source, connected: () => false }))
      .toMatchObject({ kind: "finish", target: data });
  });

  it("localizes connected-pin and fail status", () => {
    expect(connectedPinStatus("en", "AND", "a")).toBe(
      t("status.connectedPin", "en").replace("{dst}", "AND.A"),
    );
    expect(postWireFailStatus("en", undefined)).toContain(t("coach.genericFail", "en"));
    expect(connectionVerdictCopy({ valid: true, width: 1 }, "en")).toContain("1");
    expect(connectionVerdictCopy({ valid: false, width: 1, code: "same-pin" }, "en")).toBe(
      t("wire.samePin", "en"),
    );
  });

  it("plans finish-wire early exits before dispatch", () => {
    const snap = { compId: "b", pinId: "a", x: 40, y: 0, dir: "in" as const, width: 1 };
    const origin = { ...snap, compId: "a", pinId: "y", dir: "out" as const, x: 0, y: 0 };
    expect(planFinishWire({ bindingReady: false, origin, snap, verdictValid: true }).kind).toBe(
      "no-binding",
    );
    expect(
      planFinishWire({ bindingReady: true, origin, snap: origin, verdictValid: true }).kind,
    ).toBe("same-port");
    expect(planFinishWire({ bindingReady: true, origin, snap, verdictValid: false }).kind).toBe(
      "invalid",
    );
    expect(planFinishWire({ bindingReady: true, origin, snap, verdictValid: true }).kind).toBe(
      "ok",
    );
  });

  it("finishes a leftover wire and starts the Factorio loop", () => {
    const snap = { compId: "b", pinId: "a", x: 40, y: 0, dir: "in" as const, width: 1 };
    const origin = { ...snap, compId: "a", pinId: "y", dir: "out" as const, x: 0, y: 0 };
    const seen: string[] = [];
    const realSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = ((cb: TimerHandler) => {
      void cb;
      return 0;
    }) as typeof setTimeout;
    const ports: StudioFinishWirePorts = {
      ready: true,
      origin,
      snap,
      validate: () => ({
        valid: true,
        driver: { componentId: "a", pinId: "y", direction: "out" },
        receiver: { componentId: "b", pinId: "a", direction: "in" },
        width: 1,
      }),
      setPreview: () => seen.push("preview"),
      samePortStatus: "same",
      verdictCopy: () => "bad",
      orthogonalize: (from, to) => [from, to],
      dispatchAdd: () => { seen.push("add"); return true; },
      setFlash: () => seen.push("flash"),
      clearFlashTimer: () => undefined,
      scheduleFlashClear: () => undefined,
      clearOrigin: () => seen.push("clear"),
      setWireActive: () => undefined,
      setWireDraft: () => undefined,
      setWirePreviewPts: () => undefined,
      setMagnet: () => undefined,
      originStillEmpty: () => true,
      destinationName: () => "AND",
      locale: "en",
      track: () => seen.push("track"),
      simRunning: () => false,
      setSimRunning: () => seen.push("sim"),
      runSim: () => seen.push("run"),
      activeMission: () => null,
      bindingReady: () => true,
      completed: () => [],
      scopedCheck: () => ({ ok: false }),
      setMissionCheck: () => undefined,
      recordFail: () => undefined,
      setMissionCheckGate: () => undefined,
      bumpCheck: () => undefined,
      patchSession: () => undefined,
      canAward: () => false,
      requirePrediction: () => false,
      predictionLocked: () => true,
      bossPhase: () => "living",
      enterBoss: () => undefined,
      openMissionRail: () => undefined,
      completeMission: () => undefined,
      actionStatus: () => null,
      failStatus: () => "fail",
      setStatus: () => seen.push("status"),
      refresh: () => seen.push("refresh"),
    };
    try {
      expect(applyStudioFinishWire(ports)).toBe(true);
      expect(seen).toEqual([
        "preview",
        "add",
        "flash",
        "clear",
        "preview",
        "status",
        "track",
        "sim",
        "refresh",
      ]);
      expect(applyStudioFinishWire({ ...ports, ready: false })).toBe(false);
    } finally {
      globalThis.setTimeout = realSetTimeout;
    }
  });
});
