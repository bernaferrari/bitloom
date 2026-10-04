import { afterEach, describe, expect, it, vi } from "vitest";
import { focusPropsLabel } from "./studioBoardActions";

let studio: HTMLDivElement;

afterEach(() => {
  studio?.remove();
  vi.unstubAllGlobals();
});

function delayedInspector() {
  studio = document.createElement("div");
  studio.className = "cs-studio";
  const canvas = document.createElement("button");
  studio.append(canvas);
  document.body.append(studio);
  canvas.focus();
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
  focusPropsLabel();
  for (let frame = 0; frame < 30; frame++) frames.shift()?.(frame * 16);
  const label = document.createElement("input");
  label.dataset.propsLabel = "";
  return { label, canvas };
}

describe("property command focus", () => {
  it("focuses an inspector input that mounts after a cold module delay", async () => {
    const { label } = delayedInspector();
    studio.append(label);
    await Promise.resolve();
    expect(document.activeElement).toBe(label);
  });

  it("does not steal focus after another keyboard action while the inspector loads", async () => {
    const { label, canvas } = delayedInspector();
    canvas.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    const next = document.createElement("button");
    studio.append(next);
    next.focus();
    studio.append(label);
    await Promise.resolve();
    expect(document.activeElement).toBe(next);
  });
});
