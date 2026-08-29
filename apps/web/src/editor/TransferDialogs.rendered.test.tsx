import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { TransferDialogs } from "./TransferDialogs";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("TransferDialogs", () => {
  it("contains and restores focus for VHDL export and Logisim import", async () => {
    const [vhdlOpen, setVhdlOpen] = createSignal(false);
    const [importOpen, setImportOpen] = createSignal(false);
    const onCloseVhdl = vi.fn(() => setVhdlOpen(false));
    const onCloseImport = vi.fn(() => setImportOpen(false));
    rendered = renderSolid(() => (
      <>
        <button type="button" data-vhdl-trigger onClick={() => setVhdlOpen(true)}>
          Export VHDL
        </button>
        <button type="button" data-import-trigger onClick={() => setImportOpen(true)}>
          Import Logisim
        </button>
        <TransferDialogs
          locale="en"
          vhdlOpen={vhdlOpen()}
          vhdlText="entity demo is end;"
          importOpen={importOpen()}
          importReport={null}
          onCloseVhdl={onCloseVhdl}
          onCloseImport={onCloseImport}
          onCopiedVhdl={vi.fn()}
          onImportFile={vi.fn()}
          onOpenImportSupport={vi.fn()}
        />
      </>
    ));

    const vhdlTrigger = rendered.container.querySelector(
      "[data-vhdl-trigger]",
    ) as HTMLButtonElement;
    vhdlTrigger.focus();
    vhdlTrigger.click();
    await Promise.resolve();
    const vhdlDialog = rendered.container.querySelector("[data-vhdl-dialog]") as HTMLElement;
    const copy = rendered.container.querySelector("[data-vhdl-copy]") as HTMLButtonElement;
    const close = rendered.container.querySelector("[data-vhdl-close]") as HTMLButtonElement;
    expect(vhdlDialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(copy);
    close.focus();
    close.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement).toBe(copy);
    vhdlDialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(onCloseVhdl).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(vhdlTrigger);

    const importTrigger = rendered.container.querySelector(
      "[data-import-trigger]",
    ) as HTMLButtonElement;
    importTrigger.focus();
    importTrigger.click();
    await Promise.resolve();
    const importDialog = rendered.container.querySelector("[data-import-dialog]") as HTMLElement;
    const file = rendered.container.querySelector("[data-import-file]") as HTMLInputElement;
    expect(importDialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(file);
    importDialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await Promise.resolve();
    expect(onCloseImport).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(importTrigger);
  });
});
