import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBoardCrossingExample, createEmptyProject } from "@signal-foundry/project-model";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardExchangeControls } from "./BoardExchangeControls";
import BoardWorkspace from "./BoardWorkspace";

vi.mock("./BoardViewport", () => ({ BoardViewport: () => <div data-board-viewport /> }));
let rendered: RenderedSolid | undefined;
let blobs: Blob[];
let names: string[];
beforeEach(() => {
  vi.useFakeTimers();
  blobs = [];
  names = [];
  vi.spyOn(URL, "createObjectURL").mockImplementation((value) => {
    blobs.push(value as Blob);
    return "blob:board-exchange";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
    expect(this.isConnected).toBe(true);
    names.push(this.download);
  });
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const exportButton = () =>
  rendered!.container.querySelector<HTMLButtonElement>("[data-board-kicad-export]")!;
const openExport = () => {
  rendered!.container.querySelector<HTMLDetailsElement>("[data-board-exchange]")!.open = true;
  exportButton().focus();
};
const download = async () => {
  exportButton().click();
  await Promise.resolve();
};

describe("saved physical board exchange", () => {
  it("exports the saved snapshot captured on activation, then uses the latest saved board on the next download", async () => {
    const board = createBoardCrossingExample();
    const [saved, setSaved] = createSignal(board);
    rendered = renderSolid(() => (
      <BoardExchangeControls board={saved()} hasPreview={false} locale="en" />
    ));
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-board-exchange]")!.open,
    ).toBe(false);
    openExport();
    exportButton().click();
    setSaved({
      ...board,
      name: "Revised board",
      devices: board.devices.map((device) =>
        device.id === "west" ? { ...device, positionMm: { x: 6, y: 12 } } : device,
      ),
    });
    await Promise.resolve();
    expect(blobs).toHaveLength(1);
    expect(blobs[0]!.type).toBe("application/zip");
    const first = await blobs[0]!.text();
    expect(first).toContain(".kicad_pcb");
    expect(first).toContain(".kicad_pro");
    expect(first).toContain(".kicad_dru");
    expect(first).toContain("(at 4 14");
    expect(first).not.toContain("(at 6 12");
    expect(names[0]).toMatch(/\.zip$/);
    expect(document.activeElement).toBe(exportButton());
    const notes = rendered.container.querySelector<HTMLDetailsElement>(
      "[data-board-export-notes]",
    )!;
    expect(notes.open).toBe(false);
    expect(notes.querySelector("summary")?.textContent).toMatch(/^Export notes · \d+$/);
    const summary = notes.querySelector<HTMLElement>("summary")!;
    summary.focus();
    const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    summary.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
    // JSDOM does not perform summary keyboard defaults; native browser coverage activates it with Enter.
    notes.open = true;
    expect(
      notes.querySelector('[data-board-export-diagnostic="no-3d-models"] strong')?.textContent,
    ).toBe("Packages");
    expect(
      notes.querySelector('[data-board-export-diagnostic="no-mask-paste-model"] strong')
        ?.textContent,
    ).toBe("Pads");
    expect(document.querySelector("a[download]")).toBeNull();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:board-exchange");
    await download();
    expect(await blobs[1]!.text()).toContain("(at 6 12");
    expect(saved().devices[0]!.positionMm).toEqual({ x: 6, y: 12 });
  });

  it("explains that an active device preview is excluded and exports the real saved board without committing", async () => {
    const board = createBoardCrossingExample(),
      project = { ...createEmptyProject(), boards: [board] };
    const save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={() => project}
        locale="en"
        active
        canMutate
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    rendered.container.querySelector<HTMLDetailsElement>("[data-board-devices]")!.open = true;
    rendered.container
      .querySelector<HTMLButtonElement>('[data-board-device-action="west"]')!
      .click();
    for (const [label, value] of [
      ["X (mm)", "6"],
      ["Y (mm)", "12"],
    ]) {
      const field = rendered.container.querySelector<HTMLInputElement>(
        `input[aria-label="${label}"]`,
      )!;
      field.value = value!;
      field.dispatchEvent(new InputEvent("input", { bubbles: true }));
    }
    openExport();
    expect(
      rendered.container.querySelector("[data-board-export-preview-notice]")?.textContent,
    ).toContain("Your current preview is not included");
    await download();
    const content = await blobs[0]!.text();
    expect(content).toContain("(at 4 14");
    expect(content).not.toContain("(at 6 12");
    expect(save).not.toHaveBeenCalled();
    expect(board.devices[0]!.positionMm).toEqual({ x: 4, y: 14 });
    expect(
      rendered.container.querySelector<HTMLInputElement>('input[aria-label="X (mm)"]')!.value,
    ).toBe("6");
  });

  it("reports an invalid package mapping before creating a file and can retry after a corrected saved snapshot", async () => {
    const board = createBoardCrossingExample();
    const [saved, setSaved] = createSignal({
      ...board,
      devices: board.devices.map((device) =>
        device.id === "west" ? { ...device, footprintId: "missing-package" } : device,
      ),
    });
    rendered = renderSolid(() => (
      <BoardExchangeControls board={saved()} hasPreview={false} locale="en" />
    ));
    openExport();
    await download();
    expect(blobs).toHaveLength(0);
    expect(names).toHaveLength(0);
    expect(
      rendered.container.querySelector('[data-board-export-feedback][role="alert"]')?.textContent,
    ).toContain("cannot be exported yet");
    expect(rendered.container.querySelector("[data-board-export-diagnostic]")).not.toBeNull();
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-board-export-notes]")!.open,
    ).toBe(true);
    expect(document.activeElement).toBe(exportButton());
    expect(exportButton().disabled).toBe(false);
    setSaved(board);
    await download();
    expect(blobs).toHaveLength(1);
    expect(names).toHaveLength(1);
    expect(
      rendered.container.querySelector('[data-board-export-feedback][role="alert"]'),
    ).toBeNull();
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-board-export-notes]")!.open,
    ).toBe(false);
  });
  it("locates unrepresentable precision before producing a package", async () => {
    const original = createBoardCrossingExample();
    const board = {
      ...original,
      devices: original.devices.map((device) =>
        device.id === "west" ? { ...device, positionMm: { x: 4.0000001, y: 14 } } : device,
      ),
    };
    rendered = renderSolid(() => (
      <BoardExchangeControls board={board} hasPreview={false} locale="en" />
    ));
    openExport();
    await download();
    const error = rendered.container.querySelector(
      '[data-board-export-diagnostic="unsupported-precision"]',
    )!;
    expect(error.textContent).toContain("J1");
    expect(error.textContent).toContain("0.000001 mm precision");
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-board-export-notes]")!.open,
    ).toBe(true);
    expect(blobs).toHaveLength(0);
    expect(names).toHaveLength(0);
    expect(board.devices[0]!.positionMm.x).toBe(4.0000001);
    expect(document.activeElement).toBe(exportButton());
  });

  it("allows read-only export and preserves focus and the saved board after a browser download failure", async () => {
    const board = createBoardCrossingExample(),
      original = structuredClone(board);
    const save = vi.fn(() => true);
    rendered = renderSolid(() => (
      <BoardWorkspace
        project={() => ({ ...createEmptyProject(), boards: [board] })}
        locale="pt-BR"
        active
        canMutate={false}
        onSave={save}
        onClose={vi.fn()}
      />
    ));
    await Promise.resolve();
    openExport();
    expect(exportButton().textContent).toBe("Baixar ZIP para KiCad");
    expect(exportButton().disabled).toBe(false);
    vi.mocked(URL.createObjectURL).mockImplementationOnce(() => {
      throw new Error("Browser download unavailable");
    });
    await download();
    expect(
      rendered.container.querySelector('[data-board-export-feedback][role="alert"]')?.textContent,
    ).toContain("Sua placa salva está intacta");
    expect(document.activeElement).toBe(exportButton());
    expect(names).toHaveLength(0);
    expect(board).toEqual(original);
    await download();
    expect(blobs).toHaveLength(1);
    expect(save).not.toHaveBeenCalled();
    expect(board).toEqual(original);
    expect(document.activeElement).toBe(exportButton());
  });
});
