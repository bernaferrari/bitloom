import { describe, expect, it, vi } from "vitest";
import { handleWirePointerDown, type WirePointerPin } from "./wirePointer";

const pin: WirePointerPin = { x: 10, y: 20, compId: "a", pinId: "out", dir: "out", width: 1 };

function ports(overrides: Partial<Parameters<typeof handleWirePointerDown>[0]> = {}) {
  return {
    origin: null,
    snap: pin,
    setMagnet: vi.fn(),
    setOrigin: vi.fn(),
    setGestureTime: vi.fn(),
    setActive: vi.fn(),
    setDraft: vi.fn(),
    setPreview: vi.fn(),
    setStatus: vi.fn(),
    finish: vi.fn(),
    messages: {
      noPin: "no pin",
      fromPickTarget: () => "pick target",
      pickDifferentPort: "different",
    },
    now: () => 123,
    ...overrides,
  };
}

describe("handleWirePointerDown", () => {
  it("rejects empty space and clears the magnet", () => {
    const value = ports({ snap: null });
    expect(handleWirePointerDown(value)).toBe("no-pin");
    expect(value.setMagnet).toHaveBeenCalledWith(null);
    expect(value.setStatus).toHaveBeenCalledWith("no pin");
  });

  it("starts a draft with a stable source pin", () => {
    const value = ports();
    expect(handleWirePointerDown(value)).toBe("started");
    expect(value.setOrigin).toHaveBeenCalledWith(pin);
    expect(value.setGestureTime).toHaveBeenCalledWith(123);
    expect(value.setDraft).toHaveBeenCalledWith([{ x: 10, y: 20 }]);
    expect(value.setPreview).toHaveBeenCalledWith([
      { x: 10, y: 20 },
      { x: 10, y: 20 },
    ]);
  });

  it("rejects the same pin and finishes a distinct target", () => {
    const same = ports({ origin: pin });
    expect(handleWirePointerDown(same)).toBe("same-pin");
    const target = { ...pin, x: 50, compId: "b", pinId: "in", dir: "in" as const };
    const finished = ports({ origin: pin, snap: target });
    expect(handleWirePointerDown(finished)).toBe("finished");
    expect(finished.finish).toHaveBeenCalledWith(target);
  });
});
