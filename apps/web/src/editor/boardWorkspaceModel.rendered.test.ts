import { createRoot, createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createBoardCrossingExample,
  createEmptyProject,
  type BoardDocument,
} from "@signal-foundry/project-model";
import { createBoardWorkspaceModel } from "./boardWorkspaceModel";

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  dispose = undefined;
});
const setup = (canMutate = () => true, saveResult = () => true, locale: "en" | "pt-BR" = "en") => {
  const board = createBoardCrossingExample();
  const project = { ...createEmptyProject(), boards: [board] };
  let saved: BoardDocument | undefined = board;
  const save = vi.fn((next: BoardDocument | undefined, expected: BoardDocument | undefined) => {
    expect(expected).toBe(saved);
    if (!saveResult()) return false;
    saved = next;
    return true;
  });
  const model = createRoot((cleanup) => {
    dispose = cleanup;
    return createBoardWorkspaceModel({
      project: () => project,
      locale: () => locale,
      canMutate,
      save,
    });
  });
  return { board, project, save, model, saved: () => saved };
};

describe("physical placement intent and history", () => {
  it("keeps all field and canvas previews unsaved, commits once, and restores exact copper and connectivity with undo/redo", () => {
    const { board, model, save, saved } = setup();
    model.selectDevice("west");
    model.updateDeviceField("yMm", "16");
    model.startDeviceMove();
    model.updateDevicePosition({ x: 4.1, y: 16.3 });
    model.moveDevice(0, 0.25);
    model.rotateDevice(-90);
    expect(model.deviceDraft()).toEqual({
      deviceId: "west",
      xMm: "4",
      yMm: "16.5",
      rotationDeg: "270",
    });
    expect(model.board()).toBe(board);
    expect(saved()).toBe(board);
    expect(save).not.toHaveBeenCalled();
    expect(model.deviceNeedsRouteReview()).toBe(true);
    expect(model.deviceReport()!.connectivity.map((net) => net.connected)).toEqual([false, true]);
    expect(model.canApplyDevicePlacement()).toBe(true);
    expect(model.applyDevicePlacement()).toBe(true);
    const edited = model.board()!;
    expect(edited.devices[0]!.positionMm).toEqual({ x: 4, y: 16.5 });
    expect(edited.tracks).toBe(board.tracks);
    expect(edited.vias).toBe(board.vias);
    expect(save).toHaveBeenCalledOnce();
    expect(model.deviceDraft()).toBeUndefined();
    expect(model.movingDevice()).toBe(false);
    expect(model.message()).toContain("copper stayed fixed");
    model.undo();
    expect(model.board()).toBe(board);
    expect(model.report()!.connectivity.every((net) => net.connected)).toBe(true);
    expect(model.canUndo()).toBe(false);
    model.redo();
    expect(model.board()).toBe(edited);
    expect(saved()).toBe(edited);
    expect(model.report()!.connectivity.map((net) => net.connected)).toEqual([false, true]);
  });

  it("retains invalid text for repair, blocks unsafe placement, and cancels without a save or undo entry", () => {
    const { board, model, save } = setup();
    model.selectDevice("west");
    model.updateDeviceField("xMm", "4.1");
    expect(model.deviceDraft()!.xMm).toBe("4.1");
    expect(model.deviceProblems()[0]).toContain("0.25 mm");
    expect(model.devicePreview()).toBeUndefined();
    expect(model.applyDevicePlacement()).toBe(false);
    model.updateDeviceField("xMm", "Infinity");
    expect(model.deviceProblems()[0]).toContain("finite numbers");
    model.updateDeviceField("xMm", "1");
    expect(model.devicePreview()).toBeDefined();
    expect(model.deviceProblems()[0]).toContain("inside the board outline");
    expect(model.canApplyDevicePlacement()).toBe(false);
    model.cancelDevicePlacement();
    expect(model.deviceDraft()).toBeUndefined();
    expect(model.board()).toBe(board);
    expect(model.canUndo()).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });

  it("retains a failed preview for retry without publishing it or creating a phantom history entry", () => {
    let succeeds = false;
    const { board, model, save, saved } = setup(
      () => true,
      () => succeeds,
    );
    model.selectDevice("west");
    model.updateDeviceField("yMm", "16");
    expect(model.applyDevicePlacement()).toBe(false);
    expect(model.error()).toBe(true);
    expect(model.board()).toBe(board);
    expect(saved()).toBe(board);
    expect(model.deviceDraft()!.yMm).toBe("16");
    expect(model.canUndo()).toBe(false);
    succeeds = true;
    expect(model.applyDevicePlacement()).toBe(true);
    expect(model.error()).toBe(false);
    expect(model.deviceDraft()).toBeUndefined();
    expect(save).toHaveBeenCalledTimes(2);
    model.undo();
    expect(model.board()).toBe(board);
    expect(model.canUndo()).toBe(false);
  });

  it("protects read-only inspection and permission changes while retaining an editable pending placement", () => {
    const [allowed, setAllowed] = createSignal(false);
    const { model, board, save } = setup(allowed);
    model.selectDevice("west");
    expect(model.selectedDevice()!.reference).toBe("J1");
    expect(model.beginDevicePlacement()).toBe(false);
    model.updateDeviceField("yMm", "16");
    model.startDeviceMove();
    expect(model.deviceDraft()).toBeUndefined();
    setAllowed(true);
    model.updateDeviceField("yMm", "16");
    setAllowed(false);
    model.updateDevicePosition({ x: 8, y: 20 });
    model.rotateDevice();
    expect(model.deviceDraft()!.yMm).toBe("16");
    expect(model.canApplyDevicePlacement()).toBe(false);
    expect(model.applyDevicePlacement()).toBe(false);
    expect(model.board()).toBe(board);
    expect(save).not.toHaveBeenCalled();
    setAllowed(true);
    expect(model.applyDevicePlacement()).toBe(true);
  });

  it("keeps another-device selection from discarding a draft and explicitly cancels it when routing starts", () => {
    const { model, save } = setup();
    model.selectDevice("west");
    model.startDeviceMove();
    model.updateDeviceField("yMm", "16");
    model.selectDevice("east");
    expect(model.selectedDeviceId()).toBe("west");
    expect(model.deviceDraft()!.yMm).toBe("16");
    expect(model.message()).toContain("Apply or cancel");
    model.startManualRoute();
    expect(model.deviceDraft()).toBeUndefined();
    expect(model.movingDevice()).toBe(false);
    expect(model.routing()).toBe(true);
    expect(model.preview()).toBeUndefined();
    expect(save).not.toHaveBeenCalled();
    model.selectDevice("east");
    expect(model.selectedDeviceId()).toBe("west");
    model.cancelRoute();
    model.selectDevice("east");
    expect(model.selectedDeviceId()).toBe("east");
  });

  it("reports actionable Portuguese feedback and does not save equivalent rotations", () => {
    const { model, save } = setup(
      () => true,
      () => true,
      "pt-BR",
    );
    model.selectDevice("west");
    model.updateDeviceField("xMm", "");
    expect(model.deviceProblems()[0]).toContain("números finitos");
    model.updateDeviceField("xMm", "0.5");
    expect(model.deviceProblems()[0]).toContain("dentro do contorno");
    model.updateDeviceField("xMm", "4");
    model.updateDeviceField("rotationDeg", "360");
    expect(model.deviceProblems()).toEqual([]);
    expect(model.canApplyDevicePlacement()).toBe(false);
    expect(model.applyDevicePlacement()).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });
});
