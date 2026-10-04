import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StuckHelpToast } from "./StuckHelpToast";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StuckHelpToast", () => {
  it("routes oscillation diagnostics and lab recovery", () => {
    const onOpenWhy = vi.fn();
    const onOpenNextLab = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <StuckHelpToast
        locale="en"
        visible
        failureCount={3}
        signature="oscillation"
        tip={{
          missionId: "sf.fsm-toggle",
          goal: "Stabilize feedback",
          place: "At the register",
          truth: "Q toggles on edges",
          blurb: "Check the clock path",
        }}
        whyAvailable
        nextLabLabel="Continue lab beat 2"
        supportTopic="softlock"
        onRestoreSeed={vi.fn()}
        onOpenQuest={vi.fn()}
        onOpenPrediction={vi.fn()}
        onOpenWhy={onOpenWhy}
        onOpenNextLab={onOpenNextLab}
        onResetProgress={vi.fn()}
        onOpenSupport={onOpenSupport}
        onDismiss={vi.fn()}
      />
    ));

    expect(
      rendered.container.querySelector("[data-stuck-osc-why]")?.getAttribute("data-stuck-osc-why"),
    ).toBe("1");
    (rendered.container.querySelector("[data-stuck-why]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-stuck-next]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-stuck-support-faq]") as HTMLButtonElement).click();
    expect(onOpenWhy).toHaveBeenCalledOnce();
    expect(onOpenNextLab).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("softlock");
    const recovery = rendered.container.querySelector<HTMLDetailsElement>("[data-stuck-recovery]")!;
    expect(recovery.open).toBe(false);
    expect(recovery.querySelector("[data-stuck-reseed]")).not.toBeNull();
    expect(recovery.querySelector("[data-stuck-reset-progress]")).not.toBeNull();
  });

  it("offers prediction recovery for predict-first failures", () => {
    const onOpenPrediction = vi.fn();
    rendered = renderSolid(() => (
      <StuckHelpToast
        locale="en"
        visible
        failureCount={1}
        signature="predict-first"
        tip={null}
        whyAvailable={false}
        nextLabLabel={null}
        supportTopic="softlock"
        onRestoreSeed={vi.fn()}
        onOpenQuest={vi.fn()}
        onOpenPrediction={onOpenPrediction}
        onOpenWhy={vi.fn()}
        onOpenNextLab={vi.fn()}
        onResetProgress={vi.fn()}
        onOpenSupport={vi.fn()}
        onDismiss={vi.fn()}
      />
    ));
    (rendered.container.querySelector("[data-stuck-predict-lock]") as HTMLButtonElement).click();
    expect(onOpenPrediction).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector("[data-stuck-quest]")).toBeNull();
    expect(
      rendered.container
        .querySelector("[data-stuck-predict-lock]")
        ?.classList.contains("cs-btn--primary"),
    ).toBe(true);
  });
});
