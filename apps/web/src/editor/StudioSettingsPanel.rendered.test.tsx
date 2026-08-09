import { createEmptyProject } from "@signal-foundry/project-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioSettingsPanel } from "./StudioSettingsPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StudioSettingsPanel", () => {
  it("routes preference, support, locale, and close interactions", () => {
    const onPerformanceModeChange = vi.fn();
    const onOpenSupport = vi.fn();
    const onLocaleChange = vi.fn();
    const onClose = vi.fn();
    rendered = renderSolid(() => (
      <StudioSettingsPanel
        open
        locale="en"
        project={createEmptyProject({ name: "Settings test" })}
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
        onClose={onClose}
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
        onResetCertification={vi.fn()}
        onResetProgress={vi.fn()}
        onResetProgressAndPrefs={vi.fn()}
        onResetAll={vi.fn()}
      />
    ));

    expect(rendered.container.querySelector("[data-settings-panel]")).toBeNull();
    (document.querySelector("[data-settings-perf]") as HTMLInputElement).click();
    (document.querySelector("[data-settings-deck-tip-support-faq]") as HTMLButtonElement).click();
    const locale = document.querySelector("[data-locale-select]") as HTMLSelectElement;
    locale.value = "pt-BR";
    locale.dispatchEvent(new Event("change", { bubbles: true }));
    (document.querySelector("[data-settings-close]") as HTMLButtonElement).click();

    expect(onPerformanceModeChange).toHaveBeenCalledWith(true);
    expect(onOpenSupport).toHaveBeenCalledWith("deck");
    expect(onLocaleChange).toHaveBeenCalledWith("pt-BR");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
