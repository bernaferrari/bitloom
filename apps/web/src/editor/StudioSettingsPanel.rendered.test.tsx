import { createEmptyProject } from "@signal-foundry/project-model";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioSettingsPanel } from "./StudioSettingsPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
});

describe("StudioSettingsPanel", () => {
  it("routes interactions, contains focus, and restores the opener", async () => {
    const onPerformanceModeChange = vi.fn();
    const onOpenSupport = vi.fn();
    const onLocaleChange = vi.fn();
    const onClose = vi.fn();
    const onExportStudyData = vi.fn();
    const [open, setOpen] = createSignal(false);
    rendered = renderSolid(() => (
      <>
        <button type="button" data-settings-trigger onClick={() => setOpen(true)}>
          Open settings
        </button>
        <StudioSettingsPanel
          open={open()}
          locale="en"
          getBackupProject={() => createEmptyProject({ name: "Settings test" })}
          desktopInfo={null}
          playMs={60_000}
          supportOpen={false}
          unlockedAchievements={[]}
          cleanMode={false}
          performanceMode={false}
          stayOnClear={false}
          reduceMotion={false}
          muted={false}
          deckMode={false}
          uiScale="100"
          onClose={() => {
            onClose();
            setOpen(false);
          }}
          onSupportOpenChange={vi.fn()}
          onOpenSupport={onOpenSupport}
          onCleanModeChange={vi.fn()}
          onPerformanceModeChange={onPerformanceModeChange}
          onStayOnClearChange={vi.fn()}
          onReduceMotionChange={vi.fn()}
          onMutedChange={vi.fn()}
          onDeckModeChange={vi.fn()}
          onUiScaleChange={vi.fn()}
          onLocaleChange={onLocaleChange}
          onStatus={vi.fn()}
          onExportStudyData={onExportStudyData}
          onResetCertification={vi.fn()}
          onResetProgress={vi.fn()}
          onResetProgressAndPrefs={vi.fn()}
          onResetAll={vi.fn()}
        />
      </>
    ));

    expect(rendered.container.querySelector("[data-settings-panel]")).toBeNull();
    const trigger = rendered.container.querySelector(
      "[data-settings-trigger]",
    ) as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    await Promise.resolve();
    const dialog = document.querySelector("[data-settings-panel]") as HTMLElement;
    const close = document.querySelector("[data-settings-close]") as HTMLButtonElement;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(close);
    const dialogButtons = [...dialog.querySelectorAll<HTMLButtonElement>("button")];
    const lastButton = dialogButtons.at(-1)!;
    lastButton.focus();
    lastButton.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(close);
    close.focus();
    close.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }),
    );
    expect(document.activeElement).toBe(lastButton);
    (document.querySelector("[data-settings-perf]") as HTMLInputElement).click();
    (document.querySelector("[data-study-export]") as HTMLButtonElement).click();
    (document.querySelector("[data-settings-deck-tip-support-faq]") as HTMLButtonElement).click();
    const locale = document.querySelector("[data-locale-select]") as HTMLSelectElement;
    locale.value = "pt-BR";
    locale.dispatchEvent(new Event("change", { bubbles: true }));
    close.click();
    await Promise.resolve();

    expect(onPerformanceModeChange).toHaveBeenCalledWith(true);
    expect(onOpenSupport).toHaveBeenCalledWith("deck");
    expect(onLocaleChange).toHaveBeenCalledWith("pt-BR");
    expect(onClose).toHaveBeenCalledOnce();
    expect(onExportStudyData).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });

  it("requests the current project snapshot at backup click time", async () => {
    const initial = createEmptyProject({ name: "Initial" });
    const current = createEmptyProject({ name: "Current" });
    let project = initial;
    const getBackupProject = vi.fn(() => project);
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:backup");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);
    rendered = renderSolid(() => (
      <StudioSettingsPanel
        open
        locale="en"
        getBackupProject={getBackupProject}
        desktopInfo={null}
        playMs={0}
        supportOpen={false}
        unlockedAchievements={[]}
        cleanMode={false}
        performanceMode={false}
        stayOnClear={false}
        reduceMotion={false}
        muted={false}
        deckMode={false}
        uiScale="100"
        onClose={vi.fn()}
        onSupportOpenChange={vi.fn()}
        onOpenSupport={vi.fn()}
        onCleanModeChange={vi.fn()}
        onPerformanceModeChange={vi.fn()}
        onStayOnClearChange={vi.fn()}
        onReduceMotionChange={vi.fn()}
        onMutedChange={vi.fn()}
        onDeckModeChange={vi.fn()}
        onUiScaleChange={vi.fn()}
        onLocaleChange={vi.fn()}
        onStatus={vi.fn()}
        onExportStudyData={vi.fn()}
        onResetCertification={vi.fn()}
        onResetProgress={vi.fn()}
        onResetProgressAndPrefs={vi.fn()}
        onResetAll={vi.fn()}
      />
    ));
    project = current;
    (document.querySelector("[data-backup-export]") as HTMLButtonElement).click();
    expect(getBackupProject).toHaveBeenCalledOnce();
    expect(createObjectURL).toHaveBeenCalledOnce();
    const blob = createObjectURL.mock.calls[0]?.[0] as Blob;
    expect(blob.size).toBeGreaterThan(0);
    const payload = JSON.parse(await blob.text()) as { projects: { name: string }[] };
    expect(payload.projects.map(({ name }) => name)).toEqual(["Current"]);
    expect(click).toHaveBeenCalledOnce();
    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
    click.mockRestore();
  });
});
