import { captureVersion, createCircuitDoc } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { VersionHistoryPanel, type StudioCircuitDiff } from "./VersionHistoryPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("VersionHistoryPanel", () => {
  it("routes save, support, diff, compare, and restore interactions", () => {
    const version = captureVersion(createCircuitDoc(createCircuitId()), "Checkpoint");
    const diff: StudioCircuitDiff = {
      added: [{ id: "new", typeId: "C-AND", label: "Gate" }],
      removed: [],
      moved: [],
      changed: [],
      wireAdded: [],
      wireRemoved: [],
      summary: "1 part added",
    };
    const onNameChange = vi.fn();
    const onSave = vi.fn();
    const onOpenSupport = vi.fn();
    const onClearDiff = vi.fn();
    const onCompare = vi.fn();
    const onRestore = vi.fn();
    rendered = renderSolid(() => (
      <VersionHistoryPanel
        locale="en"
        name="Draft"
        versions={[version]}
        diff={diff}
        comparedVersionId={version.id}
        onNameChange={onNameChange}
        onSave={onSave}
        onOpenSupport={onOpenSupport}
        onClearDiff={onClearDiff}
        onCompare={onCompare}
        onRestore={onRestore}
      />
    ));

    const input = rendered.container.querySelector("input") as HTMLInputElement;
    input.value = "Release";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    (rendered.container.querySelector("[data-history-support-faq]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-version-diff] button") as HTMLButtonElement).click();
    (
      rendered.container.querySelector(
        `[data-version-compare="${version.id}"]`,
      ) as HTMLButtonElement
    ).click();
    (
      rendered.container.querySelector(
        `[data-version-restore="${version.id}"]`,
      ) as HTMLButtonElement
    ).click();

    expect(onNameChange).toHaveBeenCalledWith("Release");
    expect(onSave).toHaveBeenCalledOnce();
    expect(onOpenSupport).toHaveBeenCalledOnce();
    expect(onClearDiff).toHaveBeenCalledOnce();
    expect(onCompare).toHaveBeenCalledWith(version);
    expect(onRestore).toHaveBeenCalledWith(version);
  });
});
