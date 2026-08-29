import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { CurriculumSpine } from "./CurriculumSpine";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("CurriculumSpine", () => {
  it("routes compact mode and support controls", () => {
    const onRailModeChange = vi.fn();
    const onSettingsSupportOpenChange = vi.fn();
    const onSettingsOpenChange = vi.fn();
    const onStatusChange = vi.fn();
    rendered = renderSolid(() => (
      <CurriculumSpine
        locale="en"
        completedMissionIds={[]}
        activeMissionId={null}
        full={false}
        delayedPathReady={false}
        labHint={null}
        onRailModeChange={onRailModeChange}
        onSettingsSupportOpenChange={onSettingsSupportOpenChange}
        onSettingsOpenChange={onSettingsOpenChange}
        onStatusChange={onStatusChange}
        onOpenMission={vi.fn()}
      />
    ));

    expect(rendered.container.querySelector("[data-rail-chrome-compact]")).not.toBeNull();
    (rendered.container.querySelector("[data-rail-chrome-toggle]") as HTMLButtonElement).click();
    (
      rendered.container.querySelector("[data-stage-spine-support-faq]") as HTMLButtonElement
    ).click();
    expect(onRailModeChange).toHaveBeenCalledWith("full");
    expect(onSettingsSupportOpenChange).toHaveBeenCalledWith(true);
    expect(onSettingsOpenChange).toHaveBeenCalledWith(true);
    expect(onStatusChange).toHaveBeenCalledOnce();
  });

  it("reacts to expanded state without remounting", () => {
    const [full, setFull] = createSignal(false);
    rendered = renderSolid(() => (
      <CurriculumSpine
        locale="en"
        completedMissionIds={[]}
        activeMissionId={null}
        full={full()}
        delayedPathReady={false}
        labHint={null}
        onRailModeChange={setFull}
        onSettingsSupportOpenChange={vi.fn()}
        onSettingsOpenChange={vi.fn()}
        onStatusChange={vi.fn()}
        onOpenMission={vi.fn()}
      />
    ));

    (rendered.container.querySelector("[data-rail-chrome-toggle]") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-rail-chrome-compact]")).toBeNull();
    expect(rendered.container.querySelectorAll("[data-stage-chip]").length).toBeGreaterThan(0);
  });
});
