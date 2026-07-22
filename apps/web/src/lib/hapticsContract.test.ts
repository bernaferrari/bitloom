import { describe, expect, it, vi } from "vitest";
import { pulseHaptic } from "./haptics";

describe("pulseHaptic", () => {
  it("plays dual-rumble on gamepad actuator when present", () => {
    const playEffect = vi.fn(async () => "complete" as const);
    const pad = {
      vibrationActuator: { playEffect },
    } as unknown as Gamepad;
    expect(pulseHaptic("clear", { getGamepads: () => [pad], vibrate: () => false })).toBe(true);
    expect(playEffect).toHaveBeenCalledWith(
      "dual-rumble",
      expect.objectContaining({ duration: 40, strongMagnitude: 0.7 }),
    );
  });

  it("falls back to navigator.vibrate", () => {
    const vibrate = vi.fn(() => true);
    expect(pulseHaptic("fail", { getGamepads: () => [], vibrate })).toBe(true);
    expect(vibrate).toHaveBeenCalled();
  });

  it("returns false when no actuators", () => {
    expect(pulseHaptic("tick", { getGamepads: () => [], vibrate: () => false })).toBe(false);
  });
});
