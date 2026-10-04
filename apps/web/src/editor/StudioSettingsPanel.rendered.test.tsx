import { createEmptyProject } from "@signal-foundry/project-model";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { uiText } from "../lib/i18n";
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
    const groups = [...dialog.querySelectorAll<HTMLDetailsElement>(".cs-settings-group")];
    expect(groups).toHaveLength(7);
    expect(groups.every((group) => !group.open)).toBe(true);
    expect(dialog.querySelector("[data-settings-support] > summary")?.textContent?.trim()).toMatch(
      /help/i,
    );
    expect(dialog.querySelector(".cs-settings-primary")?.tagName).toBe("FIELDSET");
    expect(dialog.querySelector(".cs-settings-primary legend")?.textContent).toBe(
      "Studio preferences",
    );
    expect(dialog.querySelector("[data-settings-clean]")?.parentElement?.textContent).toContain(
      "Hide side panels for screenshots",
    );
    const version = dialog.querySelector("[data-app-version]");
    expect(version?.closest(".cs-settings-group")).not.toBeNull();
    const lastFocusable = groups.at(-1)!.querySelector("summary") as HTMLElement;
    lastFocusable.focus();
    lastFocusable.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(close);
    close.focus();
    close.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }),
    );
    expect(document.activeElement).toBe(lastFocusable);
    (document.querySelector("[data-settings-perf]") as HTMLInputElement).click();
    const studyExport = document.querySelector("[data-study-export]") as HTMLButtonElement;
    (studyExport.closest("details") as HTMLDetailsElement).open = true;
    studyExport.click();
    const deckSupport = document.querySelector(
      "[data-settings-deck-tip-support-faq]",
    ) as HTMLButtonElement;
    (deckSupport.closest("details") as HTMLDetailsElement).open = true;
    deckSupport.click();
    const locale = document.querySelector("[data-locale-select]") as HTMLSelectElement;
    (locale.closest("details") as HTMLDetailsElement).open = true;
    locale.value = "pt-BR";
    locale.dispatchEvent(new Event("change", { bubbles: true }));
    const backupRestore = dialog.querySelector("[data-backup-import]") as HTMLButtonElement;
    const backupInput = dialog.querySelector('input[type="file"]') as HTMLInputElement;
    (backupRestore.closest("details") as HTMLDetailsElement).open = true;
    expect(backupRestore.tagName).toBe("BUTTON");
    const chooseFile = vi.spyOn(backupInput, "click").mockImplementation(() => {});
    backupRestore.click();
    expect(chooseFile).toHaveBeenCalledOnce();
    const file = new File(["unreadable"], "backup.json", { type: "application/json" });
    let rejectRead!: (reason: Error) => void;
    Object.defineProperty(file, "text", {
      value: () =>
        new Promise<string>((_resolve, reject) => {
          rejectRead = reject;
        }),
    });
    Object.defineProperty(backupInput, "files", { value: [file], configurable: true });
    backupInput.dispatchEvent(new Event("change", { bubbles: true }));
    expect(backupRestore.disabled).toBe(true);
    rejectRead(new Error("read failed"));
    await Promise.resolve();
    await Promise.resolve();
    expect(backupRestore.disabled).toBe(false);
    expect(dialog.querySelector("[data-settings-backup-feedback]")?.textContent).toBe(
      uiText("status.restoreFailed", "en"),
    );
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
    const exportButton = document.querySelector("[data-backup-export]") as HTMLButtonElement;
    (exportButton.closest("details") as HTMLDetailsElement).open = true;
    exportButton.click();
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
