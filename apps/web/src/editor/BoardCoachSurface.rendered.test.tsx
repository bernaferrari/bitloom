import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardCoachSurface } from "./BoardCoachSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardCoachSurface", () => {
  it("composes injected coaching actions and keeps hidden overlays inert", () => {
    const onRun = vi.fn();
    const onFloor = vi.fn();
    rendered = renderSolid(() => (
      <BoardCoachSurface
        wireBridge={{
          locale: "en",
          missionId: "sf.and",
          scaffold: null,
          kind: "combinational",
          bossStatic: false,
          cmosOpen: false,
          tip: null,
          visible: true,
          onRun,
          onOpenSupport: vi.fn(),
        }}
        overlays={{
          primary: null,
          tip: null,
          hierarchy: null,
          mode: null,
          inventory: null,
          onPrimary: vi.fn(),
          onFold: vi.fn(),
          onArmModule: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
        wallDecision={{
          wall: null,
          path: null,
          tip: null,
          onStamp: vi.fn(),
          onChain: vi.fn(),
          onContinuePath: vi.fn(),
          onShowPaths: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
        sequential={{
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
        }}
        foundryFloor={{ visible: true, label: "Foundry floor", onOpen: onFloor }}
        labCoach={{ missionId: null, completedCount: 0 }}
        pathDecision={{
          wall: null,
          path: null,
          tip: null,
          onStamp: vi.fn(),
          onChain: vi.fn(),
          onContinuePath: vi.fn(),
          onShowPaths: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
      />
    ));

    const coachNav = rendered.container.querySelector('[data-board-overlay-region="coach-nav"]');
    expect(coachNav?.querySelector("[data-wire-bridge]")).not.toBeNull();
    (
      rendered.container.querySelector<HTMLButtonElement>("[data-wire-bridge]") as HTMLButtonElement
    ).click();
    rendered.container.querySelector<HTMLButtonElement>("[data-foundry-floor-nav]")?.click();

    expect(onRun).toHaveBeenCalledOnce();
    expect(onFloor).toHaveBeenCalledOnce();
  });
});
