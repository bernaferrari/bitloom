import { useCallback, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";

/**
 * A text field that took the keyboard on its own (a new chip's name, right after ⌘G) has not been
 * typed in yet. A key that is a command rather than text — ⌘/Ctrl combos, Esc, F-keys, ? and / —
 * belongs to the board instead, so the field lets go and the board gets the key.
 */
export function isCommandKey(e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "isComposing">): boolean {
  if (e.isComposing) return false;
  if (e.metaKey || e.ctrlKey) return !["Meta", "Control", "Shift", "Alt"].includes(e.key);
  return e.key === "Escape" || e.key === "?" || e.key === "/" || /^F\d{1,2}$/.test(e.key);
}

/** Replay a key on the board, after the field it was typed into has let go of the keyboard. */
export function forwardEditorKey(e: KeyboardEvent) {
  const { key, code, metaKey, ctrlKey, shiftKey, altKey, repeat } = e;
  document.body.dispatchEvent(new KeyboardEvent("keydown", { key, code, metaKey, ctrlKey, shiftKey, altKey, repeat, bubbles: true, cancelable: true }));
}

/**
 * Keyboard contract of a name field: Enter keeps the name and lets go, Esc puts the old name back and
 * lets go; while the field is still untouched after taking focus by itself, a command key or a press
 * anywhere else also lets go, and the command runs on the board as if the field was never there.
 */
export function useNameField(original: string, onCommit: (name: string) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const fresh = useRef(false);
  const commit = useRef(onCommit);
  commit.current = onCommit;

  // Any press outside the field lets go of it, even where the board keeps the browser from moving focus.
  useEffect(() => {
    const down = (event: PointerEvent) => {
      const field = ref.current;
      if (field && document.activeElement === field && !field.contains(event.target as Node)) field.blur();
    };
    document.addEventListener("pointerdown", down, { capture: true });
    return () => document.removeEventListener("pointerdown", down, { capture: true });
  }, []);

  /** Take the keyboard without being asked: typing renames, a command passes through to the board. */
  const grab = useCallback(() => {
    const field = ref.current;
    if (!field) return;
    field.focus({ preventScroll: true });
    field.select();
    fresh.current = true;
  }, []);

  return {
    ref,
    grab,
    props: {
      onInput: () => {
        fresh.current = false;
      },
      onKeyDown: (event: ReactKeyboardEvent<HTMLInputElement>) => {
        event.stopPropagation();
        const native = event.nativeEvent;
        if (native.isComposing || native.keyCode === 229) return;
        const field = event.currentTarget;
        if (event.key === "Escape") {
          event.preventDefault();
          field.value = original;
          fresh.current = false;
          field.blur();
          return;
        }
        if (event.key === "Enter") {
          event.preventDefault();
          fresh.current = false;
          field.blur();
          return;
        }
        if (fresh.current && isCommandKey(native)) {
          event.preventDefault();
          fresh.current = false;
          field.blur();
          forwardEditorKey(native);
        }
      },
      onBlur: (event: { currentTarget: HTMLInputElement }) => {
        fresh.current = false;
        const name = event.currentTarget.value.trim();
        if (!name) event.currentTarget.value = original;
        else if (name !== original) commit.current(name);
      },
    },
  };
}
