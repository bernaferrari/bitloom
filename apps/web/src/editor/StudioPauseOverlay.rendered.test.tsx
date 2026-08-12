import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioPauseOverlay } from "./StudioPauseOverlay";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StudioPauseOverlay", () => {
  it("routes pause actions through the owning controller", () => {
    const onResume = vi.fn();
    const onOpenKeymap = vi.fn();
    const onOpenSettings = vi.fn();
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <StudioPauseOverlay
        visible
        locale="en"
        deckMode={false}
        quitConfirm={false}
        onResume={onResume}
        onOpenKeymap={onOpenKeymap}
        onOpenSettings={onOpenSettings}
        onOpenSupport={onOpenSupport}
        onQuitConfirmChange={vi.fn()}
      />
    ));

    (rendered.container.querySelector("[data-pause-resume]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-pause-keymap]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-pause-settings]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-pause-tip-support-faq]") as HTMLButtonElement).click();

    expect(onResume).toHaveBeenCalledOnce();
    expect(onOpenKeymap).toHaveBeenCalledOnce();
    expect(onOpenSettings).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledWith("softlock");
  });

  it("exposes a reversible quit confirmation", () => {
    const onQuitConfirmChange = vi.fn();
    rendered = renderSolid(() => (
      <StudioPauseOverlay
        visible
        locale="en"
        deckMode
        quitConfirm
        onResume={vi.fn()}
        onOpenKeymap={vi.fn()}
        onOpenSettings={vi.fn()}
        onOpenSupport={vi.fn()}
        onQuitConfirmChange={onQuitConfirmChange}
      />
    ));

    const quitRegion = rendered.container.querySelector("[data-quit-home]") as HTMLElement;
    expect(quitRegion.textContent).toContain("Quit");
    const buttons = Array.from(quitRegion.querySelectorAll("button"));
    buttons.at(-1)?.click();
    expect(onQuitConfirmChange).toHaveBeenCalledWith(false);
  });
});
