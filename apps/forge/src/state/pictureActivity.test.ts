// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildFirstPixelProject } from "../game/firstPixel";
import { observePicture } from "../game/pictureActivity";
import { changeKind, editor, engine, loadProject, undo } from "./editor";
import { drawPicture, openPictureShader, openSavedPicture, predictPicture, startPictureActivity, startPictureExperiment } from "./pictureActivity";
import { loadStored } from "./storage";
import { checkExperiment, experimentStore, returnToOriginal } from "./experiments";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  loadProject(buildFirstPixelProject(), { fit: false });
  editor.set({ locale: "en", sound: false });
});
afterEach(() => {
  vi.restoreAllMocks();
  if (experimentStore.get().session) returnToOriginal();
  editor.set({ screen: "home" });
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe("a protected, resumable picture activity", () => {
  it("lets a previously dismissed guide record a new human prediction without replacing the circuit", () => {
    startPictureActivity();
    const current = editor.get().project;
    editor.set({ project: { ...current, pictureActivity: { ...current.pictureActivity!, stage: "finished" } } });
    const circuit = editor.get().project.circuits[editor.get().project.main];
    expect(predictPicture("more")).toBe(true);
    expect(editor.get().project.pictureActivity).toMatchObject({ stage: "edit", prediction: "more" });
    expect(editor.get().project.circuits[editor.get().project.main]).toBe(circuit);
  });
  it("captures a reproducible frame for optional optimization and explains changed pixels", () => {
    startPictureActivity();
    predictPicture("same");
    const before = editor.get().project;
    expect(startPictureExperiment("smaller")).toBe(true);
    expect(editor.get().project.id).not.toBe(before.id);
    openPictureShader();
    changeKind(editor.get().project.pictureActivity!.shader, "and");
    expect(checkExperiment()).toEqual({ ok: false, reason: "notWorking" });
    const counterexample = experimentStore.get().session!.check.counterexample!;
    expect(counterexample.inputs).toHaveProperty("X");
    expect(counterexample.expected.C).not.toBe(counterexample.got.C);
    expect(returnToOriginal()).toEqual({ ok: true });
    expect(editor.get().project).toEqual(before);
  });
  it("preserves both starting machines, persists independent prediction and resumes an actual gate edit", () => {
    const first = editor.get().project;
    expect(startPictureActivity()).toBe(true);
    const picture = editor.get().project;
    expect(loadStored(first.id)).toEqual(first);
    expect(predictPicture("more")).toBe(true); // A wrong prediction remains a valid starting point.
    const activity = editor.get().project.pictureActivity!;
    expect(activity.prediction).toBe("more");
    expect(activity.stage).toBe("edit");
    const baseline = loadStored(activity.baseline!)!;
    expect(baseline.id).not.toBe(picture.id);
    expect(baseline.pictureActivity).toBeUndefined();
    expect(openPictureShader()).toBe(true);
    expect(editor.get().active).toBe(activity.compute);
    expect(changeKind(activity.shader, "and")).toBe(true);
    expect(drawPicture()).toBe(true);
    for (let edge = 0; edge < 512; edge++) engine.tick();
    expect(observePicture(editor.get().project, engine).matches).toBe(true);
    vi.advanceTimersByTime(400);
    const saved = loadStored(picture.id)!;
    expect(saved.pictureActivity?.prediction).toBe("more");
    expect(saved.circuits[activity.compute]!.parts.find((part) => part.id === activity.shader)?.kind).toBe("and");
    expect(loadStored(activity.baseline!)!.circuits[activity.compute]!.parts.find((part) => part.id === activity.shader)?.kind).toBe("xor");
    loadProject(saved, { fit: false });
    expect(openSavedPicture(first.id)).toBe(true);
    expect(editor.get().project).toEqual(first);
  });

  it("keeps the actual gate edit as one Undo and guidance out of circuit history", () => {
    startPictureActivity();
    predictPicture("fewer");
    const activity = editor.get().project.pictureActivity!;
    expect(editor.get().past).toHaveLength(0);
    openPictureShader();
    changeKind(activity.shader, "and");
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(editor.get().project.circuits[activity.compute]!.parts.find((part) => part.id === activity.shader)?.kind).toBe("xor");
    expect(editor.get().project.pictureActivity?.prediction).toBe("fewer");
  });

  it("does not navigate or discard edits when saving fails", () => {
    const before = editor.get().project;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage unavailable"); });
    expect(startPictureActivity()).toBe(false);
    expect(editor.get().project).toBe(before);
    expect(editor.get().active).toBe(before.main);
  });
});
