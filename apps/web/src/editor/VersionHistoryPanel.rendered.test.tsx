import { captureVersion, createCircuitDoc } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { VersionHistoryPanel, type StudioCircuitDiff } from "./VersionHistoryPanel";
import { VersionHistoryHeader } from "./VersionHistoryHeader";
import { VersionHistoryList } from "./VersionHistoryList";
import { VersionHistoryDiff } from "./VersionHistoryDiff";
import { uiText as t } from "../lib/i18n";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("VersionHistoryPanel", () => {
  it("saves once with Enter after composition finishes and ignores key repeat", () => {
    const onSave = vi.fn();
    rendered = renderSolid(() => (
      <VersionHistoryHeader
        locale="en"
        name="Circuit"
        onNameChange={vi.fn()}
        onSave={onSave}
        onOpenSupport={vi.fn()}
      />
    ));
    const input = rendered.container.querySelector("input") as HTMLInputElement;
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }),
    );
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", repeat: true, bubbles: true }),
    );
    expect(onSave).not.toHaveBeenCalled();
    const save = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    input.dispatchEvent(save);
    expect(save.defaultPrevented).toBe(true);
    expect(onSave).toHaveBeenCalledOnce();
  });

  it("identifies automatic versions and the active comparison for assistive technology", () => {
    const binding = createCircuitDoc(createCircuitId());
    const version = captureVersion(binding, "Automatic checkpoint", "auto");
    rendered = renderSolid(() => (
      <VersionHistoryList
        locale="pt-BR"
        versions={[version]}
        comparedVersionId={version.id}
        onCompare={vi.fn()}
        onRestore={vi.fn()}
      />
    ));
    expect(rendered.container.querySelector(".cs-badge")?.textContent).toBe(
      t("versions.kindAuto", "pt-BR"),
    );
    const compare = rendered.container.querySelector("[data-version-compare]");
    expect(compare?.getAttribute("aria-pressed")).toBe("true");
    expect(compare?.getAttribute("aria-label")).toContain(version.name);
    expect(rendered.container.querySelector("time")?.dateTime).toBe(version.createdAt);
    binding.doc.destroy();
  });

  it("makes additions beyond the first eight available in the scrollable comparison", () => {
    const added = Array.from({ length: 9 }, (_, index) => ({
      id: `gate-${index}`,
      typeId: "C-AND",
      label: `Gate ${index + 1}`,
    }));
    const diff: StudioCircuitDiff = {
      added,
      removed: [],
      moved: [],
      changed: [],
      wireAdded: [],
      wireRemoved: [],
      summary: "9 parts added",
    };
    rendered = renderSolid(() => (
      <VersionHistoryDiff
        locale="en"
        diff={diff}
        componentName={() => "AND"}
        onClearDiff={vi.fn()}
      />
    ));
    expect(rendered.container.textContent).toContain("Gate 9");
  });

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
