export type EventBindingTarget = Pick<Window, "addEventListener" | "removeEventListener">;

export type StudioEventHandlers = Readonly<Record<string, EventListener>>;

/** Register a named event set and return one idempotent cleanup boundary. */
export function bindStudioEvents(
  target: EventBindingTarget,
  handlers: StudioEventHandlers,
): () => void {
  const entries = Object.entries(handlers);
  for (const [type, handler] of entries) target.addEventListener(type, handler);
  let disposed = false;
  return () => {
    if (disposed) return;
    disposed = true;
    for (const [type, handler] of entries) target.removeEventListener(type, handler);
  };
}
