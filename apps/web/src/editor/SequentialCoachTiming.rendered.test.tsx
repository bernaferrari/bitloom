import { afterEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { analyzeEdgeTiming } from "../lib/foundryFloor";
import { localizeTimingCoach } from "../lib/timingCoachCopy";
import { SequentialCoachPanel } from "./SequentialCoachPanel";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("mission-specific sequential trace guidance", () => {
  it.each([
    ["sf.counter4", "en", /0–15/],
    ["sf.counter4", "pt-BR", /0 a 15/],
    ["sf.counter-display", "en", /0–F/],
    ["sf.counter-display", "pt-BR", /0 a F/],
    ["sf.score-controls", "en", /RESET clears.*even while paused/],
    ["sf.score-controls", "pt-BR", /RESET zera.*mesmo em pausa/],
  ] as const)("explains the actual %s goal in %s on an empty board", (missionId, locale, goal) => {
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        missionId={missionId}
        locale={locale}
        visible
        level="need"
        labelsRequired
        edges={[]}
        timing={localizeTimingCoach(analyzeEdgeTiming([]), locale)}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={vi.fn()}
        onTick={vi.fn()}
      />
    ));
    const blurb = rendered.container.querySelector("[data-timing-blurb]")!;
    expect(blurb.textContent).toMatch(goal);
    expect(blurb.textContent).not.toMatch(
      /setup\/hold|toggle D|alterne D|Living Device|Dispositivo Vivo/,
    );
    expect(rendered.container.querySelectorAll("[data-timing-chip]")).toHaveLength(0);
    expect(rendered.container.querySelector("[data-seq-edge-step]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-sequential-output-decimal]")).toBeNull();
  });

  it("retains register timing evidence when changing from a Score stage to a register lesson", () => {
    const [missionId, setMissionId] = createSignal("sf.counter4");
    const registerTiming = {
      blurb: "Keep D stable for setup/hold around the capture edge.",
      chips: [{ id: "setup", label: "setup ok", ok: true }],
    };
    rendered = renderSolid(() => (
      <SequentialCoachPanel
        missionId={missionId()}
        locale="en"
        visible
        level="ok"
        labelsRequired
        edges={["↑", "↓"]}
        timing={registerTiming}
        onOpenSupport={vi.fn()}
        onAddClock={vi.fn()}
        onDistributeClock={vi.fn()}
        onStepEdge={vi.fn()}
        onTick={vi.fn()}
      />
    ));
    expect(rendered.container.querySelectorAll("[data-timing-chip]")).toHaveLength(0);
    expect(rendered.container.querySelector("[data-timing-blurb]")?.textContent).toContain(
      "falling edges",
    );
    setMissionId("sf.dff");
    expect(rendered.container.querySelector("[data-timing-blurb]")?.textContent).toBe(
      registerTiming.blurb,
    );
    expect(rendered.container.querySelector('[data-timing-chip="setup"]')?.textContent).toBe(
      "setup ok",
    );
    expect(
      rendered.container
        .querySelector('[data-timing-chip="setup"]')
        ?.getAttribute("data-timing-chip-ok"),
    ).toBe("1");
  });
});
