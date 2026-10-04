import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ShareCard } from "./ShareCard";

let rendered: RenderedSolid | undefined;

beforeEach(() => {
  localStorage.setItem("circuit-studio.locale", "en");
});

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("ShareCard", () => {
  it("offers a portable editable file without requiring clipboard access", async () => {
    let finish: () => void = () => {};
    const save = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    rendered = renderSolid(() => (
      <ShareCard
        projectName="My inverter"
        circuitName="Main"
        partCount={3}
        wireCount={2}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()}
        onSaveSnapshot={save}
      />
    ));
    const button = rendered.container.querySelector<HTMLButtonElement>(
      "[data-share-save-snapshot]",
    )!;
    expect(button.closest("details")).toBeNull();
    button.click();
    expect(save).toHaveBeenCalledOnce();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    finish();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
  });
  it("offers standard Logisim separately from the native round-trip download", () => {
    const onExportCirc = vi.fn((format?: string) =>
      format === "standard" ? "Standard export ready" : "Native export ready",
    );
    rendered = renderSolid(() => (
      <ShareCard
        projectName="Export"
        circuitName="Main"
        partCount={4}
        wireCount={3}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()}
        onExportCirc={onExportCirc}
      />
    ));
    const standard = rendered.container.querySelector<HTMLButtonElement>(
      "[data-share-export-circ-standard]",
    )!;
    expect(standard.textContent).toContain("Export to Logisim");
    standard.click();
    expect(onExportCirc).toHaveBeenLastCalledWith("standard");
    expect(rendered.container.querySelector("[data-share-export-feedback]")?.textContent).toBe(
      "Standard export ready",
    );
    rendered.container.querySelector<HTMLButtonElement>("[data-share-export-circ]")!.click();
    expect(onExportCirc).toHaveBeenLastCalledWith();
  });

  it("leads with concise local actions and keeps advanced exports collapsed", () => {
    rendered = renderSolid(() => (
      <ShareCard
        projectName="Certification"
        circuitName="Main"
        partCount={5}
        wireCount={2}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()}
      />
    ));

    const card = rendered.container.querySelector("[data-share-card]");
    expect(card?.textContent).toContain("5 parts · 2 wires");
    expect(card?.textContent).toContain("Copy project summary");
    expect(card?.textContent).toContain("Copy editable snapshot");
    const image = rendered.container.querySelector<HTMLButtonElement>("[data-share-export-png]")!;
    expect(image.closest("details")).toBeNull();
    expect(image.textContent).toContain("Save a circuit image");
    expect(card?.textContent).not.toMatch(/board proof|board lab|board|no cloud/i);
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-share-advanced]")?.open,
    ).toBe(false);
    expect(rendered.container.querySelector("[data-share-card]")?.getAttribute("aria-label")).toBe(
      "Share and export",
    );
  });

  it("copies a summary without an unusable local project URL and reports permission failures", async () => {
    const writeText = vi
      .fn()
      .mockRejectedValueOnce(new Error("Permission denied"))
      .mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    rendered = renderSolid(() => (
      <ShareCard
        projectName="My inverter"
        circuitName="Main"
        partCount={3}
        wireCount={2}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()}
      />
    ));
    const copy = rendered.container.querySelector<HTMLButtonElement>("[data-share-copy-card]")!;
    copy.click();
    expect(copy.disabled).toBe(true);
    await vi.waitFor(() =>
      expect(rendered?.container.querySelector("[data-share-copy-error]")?.textContent).toContain(
        "Could not copy",
      ),
    );
    expect(copy.disabled).toBe(false);
    expect(copy.textContent).not.toContain("Copied");
    copy.click();
    await vi.waitFor(() => expect(copy.textContent).toContain("Copied"));
    expect(writeText).toHaveBeenLastCalledWith("My inverter / Main\n3 parts · 2 wires");
    expect(rendered.container.querySelector("[data-share-copy-error]")).toBeNull();
  });

  it("prevents overlapping snapshot copies and only confirms a completed copy", async () => {
    let finish: () => void = () => {};
    const onCopyRemix = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    rendered = renderSolid(() => (
      <ShareCard
        projectName="Demo"
        circuitName="Main"
        partCount={3}
        wireCount={2}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={onCopyRemix}
      />
    ));
    const copy = rendered.container.querySelector<HTMLButtonElement>("[data-share-copy-remix]")!;
    copy.click();
    copy.click();
    expect(onCopyRemix).toHaveBeenCalledTimes(1);
    expect(copy.textContent).toContain("Copying…");
    expect(copy.textContent).not.toContain("Copied");
    finish();
    await vi.waitFor(() => expect(copy.textContent).toContain("Copied"));
    expect(copy.disabled).toBe(false);
  });
});
