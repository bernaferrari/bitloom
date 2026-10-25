/** Trailing throttle: continuous pointer/camera movement publishes the latest state at a bounded rate. */
export function batchPresence(publish: () => void, milliseconds = 100) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => { if (timer !== undefined) clearTimeout(timer); timer = undefined; };
  const flush = () => { cancel(); publish(); };
  return {
    schedule() { timer ??= setTimeout(flush, Math.max(0, milliseconds)); },
    flush,
    cancel,
  };
}
