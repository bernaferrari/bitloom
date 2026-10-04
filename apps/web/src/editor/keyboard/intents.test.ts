import { describe, expect, it } from "vitest";
import {
  resolveKeyboardIntent,
  STUDIO_COMMAND_SHORTCUTS,
  type KeyboardState,
  type KeyboardStroke,
} from "./intents";

const state: KeyboardState = {
  target: "other",
  paused: false,
  settingsOpen: false,
  moreOpen: false,
  commentMode: false,
  hasDraftOrSelection: false,
  selectionCount: 0,
  tool: "select",
};

function stroke(key: string, overrides: Partial<KeyboardStroke> = {}): KeyboardStroke {
  return {
    key,
    code: key === " " ? "Space" : undefined,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    ...overrides,
  };
}

describe("resolveKeyboardIntent", () => {
  it.each([true, false])(
    "keeps every displayed studio shortcut aligned with its command on isMac=%s",
    (isMac) => {
      for (const binding of Object.values(STUDIO_COMMAND_SHORTCUTS)) {
        const primary = binding.keys.includes("primary");
        const key = binding.keys.find((part) => !["primary", "shift", "alt"].includes(part)) ?? "";
        const resolved = resolveKeyboardIntent(
          stroke(key, {
            metaKey: primary && isMac,
            ctrlKey: primary && !isMac,
            shiftKey: binding.keys.includes("shift"),
            altKey: binding.keys.includes("alt"),
          }),
          { ...state, ...binding.state },
        );
        expect(resolved).toEqual(binding.intent);
      }
    },
  );

  it.each(["metaKey", "ctrlKey"] as const)("maps %s document shortcuts", (modifier) => {
    expect(resolveKeyboardIntent(stroke("z", { [modifier]: true }), state)).toEqual({
      type: "history",
      redo: false,
    });
    expect(resolveKeyboardIntent(stroke("Z", { [modifier]: true, shiftKey: true }), state)).toEqual(
      { type: "history", redo: true },
    );
    expect(resolveKeyboardIntent(stroke("c", { [modifier]: true }), state).type).toBe(
      "selection.copy",
    );
    expect(resolveKeyboardIntent(stroke("v", { [modifier]: true }), state)).toEqual({
      type: "selection.paste",
      inPlace: false,
    });
    expect(resolveKeyboardIntent(stroke("g", { [modifier]: true, shiftKey: true }), state)).toEqual(
      { type: "selection.group", ungroup: true },
    );
    expect(resolveKeyboardIntent(stroke("Enter", { [modifier]: true }), state)).toEqual({
      type: "mission.test",
    });
  });

  it("supports the conventional Windows redo shortcut", () => {
    expect(resolveKeyboardIntent(stroke("y", { ctrlKey: true }), state)).toEqual({
      type: "history",
      redo: true,
    });
  });

  it.each(["input", "textarea", "contenteditable"] as const)(
    "does not steal shortcuts from %s",
    (target) => {
      expect(resolveKeyboardIntent(stroke("z", { metaKey: true }), { ...state, target })).toEqual({
        type: "none",
      });
      expect(resolveKeyboardIntent(stroke("w"), { ...state, target })).toEqual({ type: "none" });
      expect(resolveKeyboardIntent(stroke("Escape"), { ...state, target })).toEqual({
        type: "none",
      });
    },
  );

  it("prioritizes Escape modes deterministically", () => {
    expect(
      resolveKeyboardIntent(stroke("Escape"), { ...state, paused: true, settingsOpen: true }),
    ).toEqual({ type: "pause.resume" });
    expect(
      resolveKeyboardIntent(stroke("Escape"), { ...state, settingsOpen: true, moreOpen: true }),
    ).toEqual({ type: "settings.close" });
    expect(
      resolveKeyboardIntent(stroke("Escape"), { ...state, moreOpen: true, commentMode: true }),
    ).toEqual({ type: "menu.close" });
    expect(resolveKeyboardIntent(stroke("Escape"), { ...state, commentMode: true })).toEqual({
      type: "comment.close",
    });
    expect(
      resolveKeyboardIntent(stroke("Escape"), { ...state, hasDraftOrSelection: true }),
    ).toEqual({ type: "workspace.clear" });
    expect(resolveKeyboardIntent(stroke("Escape"), state)).toEqual({ type: "pause.open" });
  });

  it("blocks studio shortcuts while paused", () => {
    expect(resolveKeyboardIntent(stroke("w"), { ...state, paused: true })).toEqual({
      type: "block",
    });
    expect(resolveKeyboardIntent(stroke("w"), { ...state, paused: true, target: "input" })).toEqual(
      { type: "none" },
    );
  });

  it("ignores repeated mutations while allowing nudge and temporary pan", () => {
    expect(resolveKeyboardIntent(stroke("c", { metaKey: true, repeat: true }), state)).toEqual({
      type: "none",
    });
    expect(resolveKeyboardIntent(stroke("ArrowRight", { repeat: true }), state)).toEqual({
      type: "selection.nudge",
      direction: "right",
      multiplier: 1,
    });
    expect(resolveKeyboardIntent(stroke(" ", { code: "Space", repeat: true }), state)).toEqual({
      type: "pan.space",
    });
  });

  it("keeps tool shortcuts stable and gives flips an explicit modifier", () => {
    expect(resolveKeyboardIntent(stroke("v"), { ...state, selectionCount: 2 })).toEqual({
      type: "tool.select",
    });
    expect(resolveKeyboardIntent(stroke("v"), state)).toEqual({ type: "tool.select" });
    expect(resolveKeyboardIntent(stroke("h"), { ...state, selectionCount: 1 })).toEqual({
      type: "tool.pan",
    });
    expect(resolveKeyboardIntent(stroke("h"), state)).toEqual({ type: "tool.pan" });
    expect(
      resolveKeyboardIntent(stroke("V", { shiftKey: true }), { ...state, selectionCount: 1 }),
    ).toEqual({ type: "selection.flip", axis: "v" });
    expect(
      resolveKeyboardIntent(stroke("H", { shiftKey: true }), { ...state, selectionCount: 1 }),
    ).toEqual({ type: "selection.flip", axis: "h" });
  });

  it("maps navigation and mode controls", () => {
    expect(resolveKeyboardIntent(stroke("Tab", { shiftKey: true }), state)).toEqual({
      type: "selection.cycle",
      reverse: true,
    });
    expect(resolveKeyboardIntent(stroke("ArrowDown", { altKey: true }), state)).toEqual({
      type: "selection.nudge",
      direction: "down",
      multiplier: 4,
    });
    expect(resolveKeyboardIntent(stroke("ArrowUp", { shiftKey: true }), state)).toEqual({
      type: "selection.nudge",
      direction: "up",
      multiplier: 10,
    });
    expect(resolveKeyboardIntent(stroke("?"), state)).toEqual({ type: "keyboard.help" });
    expect(resolveKeyboardIntent(stroke("p"), state)).toEqual({ type: "palette.search" });
    expect(resolveKeyboardIntent(stroke("Enter"), { ...state, tool: "wire" })).toEqual({
      type: "wire.keyboard",
    });
    expect(
      resolveKeyboardIntent(stroke("Enter"), { ...state, tool: "select", selectionCount: 1 }),
    ).toEqual({ type: "selection.edit" });
    expect(
      resolveKeyboardIntent(stroke("Enter"), {
        ...state,
        target: "control",
        selectionCount: 1,
      }),
    ).toEqual({ type: "none" });
    expect(
      resolveKeyboardIntent(stroke("z", { metaKey: true }), {
        ...state,
        target: "control",
        selectionCount: 1,
      }),
    ).toEqual({ type: "history", redo: false });
  });

  it.each(["Tab", "ArrowRight", "ArrowUp", "Delete", "Backspace", "Home", "End", "PageDown"])(
    "leaves %s to a focused native control",
    (key) => {
      expect(
        resolveKeyboardIntent(stroke(key), { ...state, target: "control", selectionCount: 1 }),
      ).toEqual({ type: "none" });
    },
  );

  it("does not repeat Escape mode changes while the key is held", () => {
    expect(resolveKeyboardIntent(stroke("Escape", { repeat: true }), state)).toEqual({
      type: "none",
    });
    expect(
      resolveKeyboardIntent(stroke("Escape", { repeat: true }), { ...state, paused: true }),
    ).toEqual({ type: "none" });
  });
});
