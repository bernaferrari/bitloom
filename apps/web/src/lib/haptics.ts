/**
 * Light haptic feedback for Steam Deck / controller clears.
 * Best-effort: Gamepad HapticActuator, then navigator.vibrate.
 */
export type HapticKind = "clear" | "fail" | "tick";

const PATTERNS: Record<
  HapticKind,
  { duration: number; weakMagnitude: number; strongMagnitude: number; vibrate: number | number[] }
> = {
  clear: { duration: 40, weakMagnitude: 0.4, strongMagnitude: 0.7, vibrate: [12, 30, 18] },
  fail: { duration: 24, weakMagnitude: 0.25, strongMagnitude: 0.35, vibrate: 18 },
  tick: { duration: 12, weakMagnitude: 0.15, strongMagnitude: 0.2, vibrate: 8 },
};

export function pulseHaptic(
  kind: HapticKind = "clear",
  opts?: {
    getGamepads?: () => (Gamepad | null)[];
    vibrate?: (pattern: number | number[]) => boolean;
  },
): boolean {
  const pat = PATTERNS[kind] ?? PATTERNS.tick;
  let acted = false;

  try {
    const pads = opts?.getGamepads
      ? opts.getGamepads()
      : typeof navigator !== "undefined" && navigator.getGamepads
        ? Array.from(navigator.getGamepads())
        : [];
    for (const pad of pads) {
      if (!pad) continue;
      const actuator =
        (pad as Gamepad & { vibrationActuator?: GamepadHapticActuator }).vibrationActuator ??
        (pad as Gamepad & { hapticActuators?: GamepadHapticActuator[] }).hapticActuators?.[0];
      if (actuator && typeof (actuator as GamepadHapticActuator).playEffect === "function") {
        void (actuator as GamepadHapticActuator).playEffect("dual-rumble", {
          startDelay: 0,
          duration: pat.duration,
          weakMagnitude: pat.weakMagnitude,
          strongMagnitude: pat.strongMagnitude,
        });
        acted = true;
      }
    }
  } catch {
    /* no gamepad haptics */
  }

  if (acted) return true;

  try {
    const vibrate =
      opts?.vibrate ??
      (typeof navigator !== "undefined" && typeof navigator.vibrate === "function"
        ? (p: number | number[]) => navigator.vibrate(p)
        : undefined);
    if (vibrate) {
      const ok = vibrate(pat.vibrate);
      if (ok) acted = true;
    }
  } catch {
    /* */
  }
  return acted;
}
