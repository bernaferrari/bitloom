import { createSignal } from "solid-js";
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
    (rendered.container.querySelector("[data-pause-support]") as HTMLButtonElement).click();

    expect(onResume).toHaveBeenCalledOnce();
    expect(onOpenKeymap).toHaveBeenCalledOnce();
    expect(onOpenSettings).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledOnce();
    expect(rendered.container.querySelectorAll("button")).toHaveLength(5);
    expect(rendered.container.querySelector("[data-pause-tip]")).toBeNull();
    expect(rendered.container.querySelector("[data-pause-home]")).toBeNull();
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
    expect(quitRegion.textContent).toContain("Leave editor");
    const buttons = Array.from(quitRegion.querySelectorAll("button"));
    buttons.at(-1)?.click();
    expect(onQuitConfirmChange).toHaveBeenCalledWith(false);
  });

  it("focuses Resume, contains Tab, closes on Escape, and restores focus", async () => {
    const [visible, setVisible] = createSignal(false);
    const onResume = vi.fn(() => setVisible(false));
    rendered = renderSolid(() => (
      <>
        <button type="button" data-pause-trigger onClick={() => setVisible(true)}>
          Pause
        </button>
        <StudioPauseOverlay
          visible={visible()}
          locale="en"
          deckMode={false}
          quitConfirm={false}
          onResume={onResume}
          onOpenKeymap={vi.fn()}
          onOpenSettings={vi.fn()}
          onOpenSupport={vi.fn()}
          onQuitConfirmChange={vi.fn()}
        />
      </>
    ));
    const trigger = rendered.container.querySelector("[data-pause-trigger]") as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    await Promise.resolve();

    const dialog = rendered.container.querySelector("[data-pause-overlay]") as HTMLElement;
    const resume = rendered.container.querySelector("[data-pause-resume]") as HTMLButtonElement;
    expect(document.activeElement).toBe(resume);
    const focusable = [...dialog.querySelectorAll<HTMLElement>("button, a[href]")];
    const last = focusable.at(-1)!;
    const first = focusable[0]!;
    last.focus();
    last.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(first);

    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(onResume).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });
});
