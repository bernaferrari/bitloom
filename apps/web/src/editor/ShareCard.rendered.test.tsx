import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ShareCard } from "./ShareCard";
import { installStudioWindowListeners } from "./studioWindowKeys";

let rendered: RenderedSolid | undefined;
function focusPageBody() {
  const previous = document.body.getAttribute("tabindex");
  document.body.tabIndex = -1;
  document.body.focus();
  if (previous === null) document.body.removeAttribute("tabindex");
  else document.body.setAttribute("tabindex", previous);
}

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
  it("restores keyboard focus after export, then closes Share without clearing the selection or pausing", async () => {
    const [visible, setVisible] = createSignal(true);
    let selected = ["input", "output"];
    const pause = vi.fn(() => { selected = []; });
    const close = vi.fn(() => setVisible(false));
    let finish = () => {};
    const saveSnapshot = () => new Promise<void>((resolve) => { finish = resolve; });
    const removeWindowListeners = installStudioWindowListeners({
      setGamepadConnected: vi.fn(), settingsOpen: () => false, moreOpen: () => false, paused: () => false,
      setSettingsOpen: vi.fn(), setMoreOpen: vi.fn(), setPaused: vi.fn(), setQuitConfirm: vi.fn(),
      onPause: pause, onHelp: vi.fn(),
    });
    try {
      rendered = renderSolid(() => <ShareCard visible={visible()} projectName="Grouped circuit" circuitName="Main"
        partCount={2} wireCount={0} onExportPng={vi.fn()} onExportGit={vi.fn()} onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()} onSaveSnapshot={saveSnapshot} onClose={close} />);
      const save = rendered.container.querySelector<HTMLButtonElement>("[data-share-save-snapshot]")!;
      save.focus(); save.click();
      expect(save.disabled).toBe(true);
      // jsdom does not emulate Chrome's focus loss when a focused button is disabled.
      focusPageBody(); expect(document.activeElement).toBe(document.body);
      finish();
      await vi.waitFor(() => expect(document.activeElement).toBe(save));
      expect(save.disabled).toBe(false);
      const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
      save.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(close).toHaveBeenCalledOnce();
      expect(rendered.container.querySelector("[data-share-card]")).toBeNull();
      expect(pause).not.toHaveBeenCalled();
      expect(selected).toEqual(["input", "output"]);
    } finally { removeWindowListeners(); }
  });

  it("does not reclaim focus from a nested modal while a download finishes", async () => {
    let finish = () => {};
    rendered = renderSolid(() => <>
      <ShareCard projectName="Circuit" circuitName="Main" partCount={2} wireCount={0}
        onExportPng={vi.fn()} onExportGit={vi.fn()} onExportVhdl={vi.fn()} onCopyRemix={vi.fn()}
        onSaveSnapshot={() => new Promise<void>((resolve) => { finish = resolve; })} onClose={vi.fn()} />
      <div role="dialog" aria-label="Nested workflow"><input aria-label="Modal field" /></div>
    </>);
    const save = rendered.container.querySelector<HTMLButtonElement>("[data-share-save-snapshot]")!;
    const field = rendered.container.querySelector<HTMLInputElement>("input")!;
    save.focus(); save.click(); field.focus(); finish();
    await vi.waitFor(() => expect(save.disabled).toBe(false));
    expect(document.activeElement).toBe(field);
  });

  it("restores focus after a failed save without focusing a removed Share control", async () => {
    let fail = (_error: Error) => {};
    const [visible, setVisible] = createSignal(true);
    rendered = renderSolid(() => <ShareCard visible={visible()} projectName="Circuit" circuitName="Main"
      partCount={2} wireCount={0} onExportPng={vi.fn()} onExportGit={vi.fn()} onExportVhdl={vi.fn()}
      onCopyRemix={vi.fn()} onSaveSnapshot={() => new Promise<void>((_resolve, reject) => { fail = reject; })} />);
    const save = rendered.container.querySelector<HTMLButtonElement>("[data-share-save-snapshot]")!;
    save.focus(); save.click(); focusPageBody(); fail(new Error("Download failed"));
    await vi.waitFor(() => expect(save.disabled).toBe(false));
    expect(document.activeElement).toBe(save);
    expect(rendered.container.querySelector('[role="alert"]')?.textContent).toContain("Could not");
    save.click(); setVisible(false); fail(new Error("Share dismissed"));
    await Promise.resolve(); await Promise.resolve();
    expect(save.isConnected).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it("leaves already-owned Escape events to an inner control", () => {
    const close = vi.fn();
    rendered = renderSolid(() => <ShareCard projectName="Circuit" circuitName="Main" partCount={2} wireCount={0}
      onExportPng={vi.fn()} onExportGit={vi.fn()} onExportVhdl={vi.fn()} onCopyRemix={vi.fn()} onClose={close} />);
    const button = rendered.container.querySelector<HTMLButtonElement>("[data-share-export-png]")!;
    const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    event.preventDefault(); button.dispatchEvent(event);
    expect(close).not.toHaveBeenCalled();
    expect(rendered.container.querySelector("[data-share-card]")).not.toBeNull();
  });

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
