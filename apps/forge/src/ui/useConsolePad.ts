import { useEffect, useEffectEvent } from "react";

type Direction = "up" | "down" | "left" | "right";
type Key = Direction | "a" | "b";

const compass = ["up", "down", "left", "right"] as const;

/** Keep the stick latched until it returns near centre. A noisy diagonal
 * should produce one slide, not alternating horizontal and vertical moves. */
function stick(pad: Gamepad, last?: Direction): Direction | undefined {
  const dx = pad.axes[0] ?? 0,
    dy = pad.axes[1] ?? 0;
  const horizontal = dx < 0 ? "left" : "right",
    vertical = dy < 0 ? "up" : "down";
  if (last === horizontal && Math.abs(dx) > 0.35) return last;
  if (last === vertical && Math.abs(dy) > 0.35) return last;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.6) return;
  return Math.abs(dx) > Math.abs(dy) ? horizontal : vertical;
}

function sample(pad: Gamepad, previous: readonly Key[]): Key[] {
  const keys: Key[] = [];
  if (pad.buttons[0]?.pressed) keys.push("a");
  if (pad.buttons[1]?.pressed) keys.push("b");
  const last = compass.find((d) => previous.includes(d));
  const direction = compass.find((_, i) => pad.buttons[12 + i]?.pressed) ?? stick(pad, last);
  if (direction) keys.push(direction);
  return keys;
}

/** Standard mapping only. Sleep until a controller connects, and always
 * re-sample on focus so a button held in another window cannot trigger a move. */
export function useConsolePad(press: (key: string) => void, enabled: boolean) {
  const emit = useEffectEvent(press);
  useEffect(() => {
    if (!enabled || typeof navigator.getGamepads !== "function") return;
    let frame: number | undefined;
    let previous: Key[] = [];
    let index: number | undefined;
    function stop() {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      previous = [];
      index = undefined;
    }
    function poll(sync = false) {
      frame = undefined;
      if (document.hidden || !document.hasFocus()) return;
      let pad: Gamepad | null | undefined;
      try {
        pad = Array.from(navigator.getGamepads()).find(
          (p) => p?.connected && p.mapping === "standard",
        );
      } catch {
        // Some embedded pages disable gamepad access through Permissions Policy.
        return;
      }
      if (!pad) {
        stop();
        return;
      }
      const changed = index !== undefined && index !== pad.index;
      const next = sample(pad, changed ? [] : previous);
      const key = next.find((k) => !previous.includes(k));
      previous = next;
      index = pad.index;
      frame = requestAnimationFrame(() => poll());
      if (
        !sync &&
        !changed &&
        key &&
        !document.activeElement?.closest(
          "input,select,textarea,[contenteditable=true],[data-cartridge-editor], [role=dialog]",
        )
      )
        emit(key);
    }
    function focus() {
      stop();
      poll(true);
    }
    function connect() {
      if (frame === undefined) poll();
    }
    window.addEventListener("gamepadconnected", connect);
    window.addEventListener("blur", stop);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", focus);
    focus();
    return () => {
      stop();
      window.removeEventListener("gamepadconnected", connect);
      window.removeEventListener("blur", stop);
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", focus);
    };
  }, [enabled]);
}
