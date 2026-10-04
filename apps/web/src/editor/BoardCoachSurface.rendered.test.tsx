import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardCoachSurface, type BoardCoachSurfaceProps } from "./BoardCoachSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function surfaceProps(overrides: Partial<BoardCoachSurfaceProps> = {}): BoardCoachSurfaceProps {
  return {
    wireBridge: {
      locale: "en",
      missionId: "sf.and",
      scaffold: null,
      kind: "combinational",
      bossStatic: false,
      cmosOpen: false,
      tip: null,
      visible: true,
      onRun: vi.fn(),
      onOpenSupport: vi.fn(),
    },
    overlays: {
      primary: null,
      tip: null,
      hierarchy: null,
      mode: null,
      inventory: null,
      onPrimary: vi.fn(),
      onFold: vi.fn(),
      onArmModule: vi.fn(),
      onOpenSupport: vi.fn(),
    },
    wallDecision: {
      wall: null,
      path: null,
      tip: null,
      onStamp: vi.fn(),
      onChain: vi.fn(),
      onContinuePath: vi.fn(),
      onShowPaths: vi.fn(),
      onOpenSupport: vi.fn(),
    },
    sequential: {
      locale: "en",
      visible: false,
      level: 0,
      labelsRequired: false,
      edges: [],
      timing: null,
      onOpenSupport: vi.fn(),
      onAddClock: vi.fn(),
      onDistributeClock: vi.fn(),
      onStepEdge: vi.fn(),
      onTick: vi.fn(),
    },
    foundryFloor: { visible: true, label: "Foundry floor", onOpen: vi.fn() },
    labCoach: { missionId: null, completedCount: 0 },
    pathDecision: {
      wall: null,
      path: null,
      tip: null,
      onStamp: vi.fn(),
      onChain: vi.fn(),
      onContinuePath: vi.fn(),
      onShowPaths: vi.fn(),
      onOpenSupport: vi.fn(),
    },
    ...overrides,
  };
}

describe("BoardCoachSurface", () => {
  it("keeps Play clock controls in front while retaining access to circuit tools", () => {
    const onFloor = vi.fn();
    const base = surfaceProps();
    rendered = renderSolid(() => (
      <BoardCoachSurface
        {...surfaceProps({
          compact: true,
          sequential: { ...base.sequential, visible: true },
          foundryFloor: { ...base.foundryFloor, onOpen: onFloor },
        })}
      />
    ));
    const toggle = rendered.container.querySelector(
      "[data-circuit-tools-toggle]",
    ) as HTMLButtonElement;
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(rendered.container.querySelector("[data-seq-edge-step]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-foundry-floor-nav]")).toBeNull();
    toggle.click();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(rendered.container.querySelector("[data-seq-edge-step]")).not.toBeNull();
    (rendered.container.querySelector("[data-foundry-floor-nav]") as HTMLButtonElement).click();
    expect(onFloor).toHaveBeenCalledOnce();
    toggle.click();
    expect(rendered.container.querySelector("[data-seq-edge-step]")).not.toBeNull();
  });

  it("composes injected coaching actions and keeps hidden overlays inert", () => {
    const onRun = vi.fn();
    const onFloor = vi.fn();
    rendered = renderSolid(() => (
      <BoardCoachSurface
        {...surfaceProps({
          wireBridge: { ...surfaceProps().wireBridge, onRun },
          foundryFloor: { ...surfaceProps().foundryFloor, onOpen: onFloor },
        })}
      />
    ));

    const coachNav = rendered.container.querySelector('[data-board-overlay-region="coach-nav"]');
    expect(coachNav?.querySelector("[data-wire-bridge]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-lab-coach-loading]")).toBeNull();
    expect(rendered.container.querySelector("[data-lab-coach-dock]")).toBeNull();
    (
      rendered.container.querySelector<HTMLButtonElement>("[data-wire-bridge]") as HTMLButtonElement
    ).click();
    rendered.container.querySelector<HTMLButtonElement>("[data-foundry-floor-nav]")?.click();

    expect(onRun).toHaveBeenCalledOnce();
    expect(onFloor).toHaveBeenCalledOnce();
  });

  it("requests the coach dock when the active mission policy allows it", () => {
    rendered = renderSolid(() => (
      <BoardCoachSurface
        {...surfaceProps({
          labCoach: { missionId: "sf.cmos-inv", completedCount: 0 },
        })}
      />
    ));

    expect(rendered.container.querySelector("[data-lab-coach-loading]")).not.toBeNull();
  });
});
