import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WorkspaceGuidance } from "./WorkspaceGuidance";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const baseProps = {
  locale: "en" as const,
  desktopInfo: null,
  keyboardTipVisible: false,
  controllerTipVisible: false,
  gamepadHintVisible: false,
  gamepadConnected: false,
  deckMode: false,
  controllerTip: false,
};

describe("WorkspaceGuidance", () => {
  it("routes keyboard support and dismissal", () => {
    const onOpenDeckSupport = vi.fn();
    const onDismissKeyboardTip = vi.fn();
    rendered = renderSolid(() => (
      <WorkspaceGuidance
        {...baseProps}
        keyboardTipVisible
        onOpenDeckSupport={onOpenDeckSupport}
        onDismissKeyboardTip={onDismissKeyboardTip}
        onDismissControllerTip={vi.fn()}
      />
    ));

    expect(
      rendered.container
        .querySelector("[data-keyboard-tip]")
        ?.classList.contains("cs-guidance-tip"),
    ).toBe(true);
    expect(rendered.container.querySelector(".cs-guidance-tip__actions")).not.toBeNull();

    (
      rendered.container.querySelector("[data-keyboard-tip-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-keyboard-tip-dismiss]") as HTMLButtonElement).click();
    expect(onOpenDeckSupport).toHaveBeenCalledOnce();
    expect(onDismissKeyboardTip).toHaveBeenCalledOnce();
  });

  it("renders desktop and controller state and routes hint controls", () => {
    const onOpenDeckSupport = vi.fn();
    const onDismissControllerTip = vi.fn();
    rendered = renderSolid(() => (
      <WorkspaceGuidance
        {...baseProps}
        desktopInfo={{ version: "1.2.3", platform: "linux" }}
        controllerTipVisible
        gamepadHintVisible
        gamepadConnected
        controllerTip
        onOpenDeckSupport={onOpenDeckSupport}
        onDismissKeyboardTip={vi.fn()}
        onDismissControllerTip={onDismissControllerTip}
      />
    ));

    expect(rendered.container.querySelector("[data-desktop-badge]")?.textContent).toContain(
      "1.2.3",
    );
    (
      rendered.container.querySelector("[data-gamepad-hint-support-faq]") as HTMLButtonElement
    ).click();
    (rendered.container.querySelector("[data-gamepad-hint-dismiss]") as HTMLButtonElement).click();
    expect(onOpenDeckSupport).toHaveBeenCalledOnce();
    expect(onDismissControllerTip).toHaveBeenCalledOnce();
  });
});
