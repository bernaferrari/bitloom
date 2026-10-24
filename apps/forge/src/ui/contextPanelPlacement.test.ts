import { describe, expect, it } from "vitest";
import { contextPanelPlacement, type ContextPanelPlacement } from "./contextPanelPlacement";
import type { ScreenBox } from "../canvas/signalLayout";

function overlap(a: ScreenBox, b: ScreenBox) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
const base = { width: 800, height: 1180, contentHeight: 580 };

describe("contextual panel placement", () => {
  it("fits content and moves to a free corner instead of covering a selected touch gate", () => {
    const selection = { x: 398, y: 520, w: 160, h: 140 };
    const card = contextPanelPlacement({ ...base, selection });
    expect(card).toEqual({ x: 12, y: 12, w: 320, h: 580, corner: "top-left" });
    expect(overlap(card, selection)).toBe(false);
    expect(card.x + card.w + 48).toBeLessThanOrEqual(selection.x);
  });

  it("keeps a full-content corner stable through small projected movement", () => {
    const selection = { x: 398, y: 520, w: 160, h: 140 };
    const previous = contextPanelPlacement({ ...base, selection });
    const next = contextPanelPlacement({ ...base, selection: { ...selection, x: 390 }, previous });
    expect(next.corner).toBe(previous.corner);
    expect(next.x).toBe(previous.x);
    expect(next.h).toBe(previous.h);
  });

  it("retains its current clear side even when the default side becomes available", () => {
    const previous: ContextPanelPlacement = { x: 12, y: 12, w: 320, h: 200, corner: "top-left" };
    const next = contextPanelPlacement({ ...base, contentHeight: 200, selection: { x: 400, y: 600, w: 60, h: 60 }, previous });
    expect(next.corner).toBe("top-left");
  });

  it("uses a scrollable shorter card above a selected wire that spans both sides", () => {
    const selection = { x: 0, y: 470, w: 800, h: 180 };
    const card = contextPanelPlacement({ ...base, selection });
    expect(card.h).toBe(410);
    expect(card.y).toBe(12);
    expect(overlap(card, selection)).toBe(false);
    expect(card.y + card.h + 48).toBe(selection.y);
  });

  it("accounts for the unified touch dock and tiny viewports without overflowing", () => {
    const card = contextPanelPlacement({ width: 320, height: 480, contentHeight: 800, bottomInset: 128 });
    expect(card).toEqual({ x: 12, y: 12, w: 296, h: 340, corner: "top-right" });
    expect(card.y + card.h).toBe(352);
  });

  it("keeps an oversized selection's fallback bounded and preserves an equally good prior corner", () => {
    const previous: ContextPanelPlacement = { x: 12, y: 12, w: 320, h: 580, corner: "top-left" };
    const card = contextPanelPlacement({ ...base, selection: { x: 0, y: 0, w: 800, h: 1180 }, previous });
    expect(card.corner).toBe("top-left");
    expect(card.y).toBeGreaterThanOrEqual(12);
    expect(card.x + card.w).toBeLessThanOrEqual(base.width - 12);
    expect(card.y + card.h).toBeLessThanOrEqual(base.height - 96);
  });

  it("keeps lesson actions clear when the selected object pushes inspection toward the same corner", () => {
    const reserved = [{ x: 12, y: 12, w: 420, h: 430 }];
    const selection = { x: 510, y: 510, w: 120, h: 80 };
    const card = contextPanelPlacement({ ...base, selection, reserved });
    expect(overlap(card, reserved[0]!)).toBe(false);
    expect(overlap(card, selection)).toBe(false);
    expect(card.h).toBeGreaterThanOrEqual(180);
    const enlarged = [{ ...reserved[0]!, h: 560 }];
    const next = contextPanelPlacement({ ...base, selection, reserved: enlarged, previous: card });
    expect(overlap(next, enlarged[0]!)).toBe(false);
  });

  it("prioritizes a usable lesson card if no corner can also clear a viewport-filling selection", () => {
    const reserved = [{ x: 12, y: 12, w: 420, h: 430 }];
    const card = contextPanelPlacement({ ...base, reserved, selection: { x: 0, y: 0, w: 800, h: 1180 } });
    expect(overlap(card, reserved[0]!)).toBe(false);
    expect(card.x).toBe(468);
  });

  it("uses a short scrollable card before covering lesson actions on a narrow viewport", () => {
    const reserved = [{ x: 12, y: 12, w: 296, h: 330 }];
    const card = contextPanelPlacement({ width: 320, height: 600, contentHeight: 580, reserved, selection: { x: 0, y: 0, w: 320, h: 600 } });
    expect(overlap(card, reserved[0]!)).toBe(false);
    expect(card.h).toBe(154);
    expect(card.y + card.h).toBe(504);
    expect(overlap(contextPanelPlacement({ width: 320, height: 600, contentHeight: 580, reserved }), reserved[0]!)).toBe(false);
  });
});

describe("phone inspector", () => {
  it("keeps the card under half a phone screen so the selected part stays in view", () => {
    const card = contextPanelPlacement({ width: 390, height: 700, contentHeight: 640, bottomInset: 140, selection: { x: 160, y: 380, w: 80, h: 40 } });
    expect(card.h).toBeLessThanOrEqual(Math.round(700 * 0.42));
    expect(card.y + card.h).toBeLessThanOrEqual(380 - 8);
  });
});
