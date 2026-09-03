import { afterEach, describe, expect, it, vi } from "vitest";
import { loadOnboard } from "../lib/onboardingChecklist";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { FirstSessionGuidance, FreePlayRail } from "./MissionPreludePanels";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
});

describe("Mission prelude panels", () => {
  it("routes first-light and free-play support actions", () => {
    const onOpenSupport = vi.fn();
    const onStartFirstLight = vi.fn();
    rendered = renderSolid(() => (
      <FreePlayRail
        locale="en"
        spineComplete={false}
        firstLightComplete={false}
        onOpenSupport={onOpenSupport}
        onStartFirstLight={onStartFirstLight}
        onContinueBasics={vi.fn()}
        onOpenElective={vi.fn()}
        onOpenArchitecture={vi.fn()}
        onOpenResearch={vi.fn()}
        onReplayFirstLight={vi.fn()}
      />
    ));
    (
      rendered.container.querySelector("[data-free-play-tip-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-free-play-start-light]") as HTMLButtonElement).click();
    expect(onOpenSupport).toHaveBeenCalledOnce();
    expect(onStartFirstLight).toHaveBeenCalledOnce();
  });

  it("routes tour, onboarding dismissal, and support", () => {
    const onTourStepChange = vi.fn();
    const onDismissOnboarding = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <FirstSessionGuidance
        locale="en"
        visible
        tourStep={0}
        onboard={loadOnboard()}
        onTourStepChange={onTourStepChange}
        onDismissOnboarding={onDismissOnboarding}
        onOpenSupport={onOpenSupport}
      />
    ));
    (rendered.container.querySelector("[data-tour-next]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-onboard-hide]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-onboard-tip-support-faq]") as HTMLButtonElement
    ).click();
    expect(onTourStepChange).toHaveBeenCalledWith(1);
    expect(onDismissOnboarding).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });
});
