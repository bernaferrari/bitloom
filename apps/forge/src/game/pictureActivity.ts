import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { Engine as IsolatedEngine } from "../sim/engine";
import type { CaseResult } from "./runner";

export type PicturePrediction = "fewer" | "same" | "more";

/** Reference image is independent of the editable implementation and its gate names. */
export function picturePattern(rule: "xor" | "and") {
  return Array.from({ length: 256 }, (_, index) => {
    const x = index % 16, y = Math.floor(index / 16);
    return (rule === "xor" ? x ^ y : x & y) >>> 1;
  });
}

export function observePicture(project: Project, engine: Engine) {
  const activity = project.pictureActivity;
  const node = activity ? engine.nodeByKey.get(activity.display) : undefined;
  const fb = node?.state.fb;
  const written = node?.state.fbWritten;
  const pixels = fb ? [...fb] : [];
  const count = written?.reduce((sum, value) => sum + (value ? 1 : 0), 0) ?? 0;
  const complete = pixels.length === 256 && count === pixels.length;
  const target = picturePattern("and");
  return {
    pixels,
    written: count,
    knownPixels: written ? [...written] : [],
    complete,
    matches: complete && pixels.every((value, index) => value === target[index]),
    lit: pixels.filter((value) => value !== 0).length,
    colors: new Set(pixels.filter((_, index) => written?.[index])).size,
  };
}

/** A bounded, reproducible workload. Simulation clocks are independent of animation speed. */
export function runPictureFrame(project: Project) {
  const engine = new IsolatedEngine();
  engine.compile(project, project.main);
  for (let edge = 0; edge < 512 && !engine.oscillating; edge++) engine.tick();
  return { ...observePicture(project, engine), oscillating: engine.oscillating };
}

export function comparePictureFrame(project: Project, expected: readonly number[]) {
  const result = runPictureFrame(project);
  const cases: CaseResult[] = expected.map((value, index) => ({
    inputs: { X: index % 16, Y: Math.floor(index / 16) },
    expected: { C: value },
    got: { C: result.knownPixels[index] ? result.pixels[index] ?? "X" : "X" },
    pass: !!result.knownPixels[index] && result.pixels[index] === value,
  }));
  return { pass: cases.length === 256 && cases.every((row) => row.pass) && !result.oscillating, cases, oscillating: result.oscillating };
}
