export function createUndoReset(createUndo: (binding: unknown) => { destroy(): void } | undefined) {
  let undo: { destroy(): void } | undefined;
  return {
    get undo() {
      return undo;
    },
    reset(binding: unknown | null | undefined) {
      undo?.destroy();
      undo = binding ? createUndo(binding) : undefined;
    },
  };
}

export function createDocumentRefreshScheduler(
  refresh: () => void,
  raf: (cb: () => void) => number = requestAnimationFrame,
) {
  let id = 0;
  return {
    schedule() {
      if (id) return;
      id = raf(() => {
        id = 0;
        refresh();
      });
    },
    cancel() {
      if (!id) return;
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}

/** Composition of undo + raf refresh + canvas mount. App uses the primitives; tests own this factory. */
export function createStudioDocumentRuntime(ports: {
  createUndo: (binding: unknown) => { destroy(): void };
  refresh: () => void;
  raf?: (cb: () => void) => number;
  runOnMount: (canvas: HTMLCanvasElement) => () => void;
}) {
  const undo = createUndoReset(ports.createUndo);
  const refresh = createDocumentRefreshScheduler(ports.refresh, ports.raf);
  let canvasEl: HTMLCanvasElement | undefined;
  let dispose: (() => void) | undefined;
  return {
    undo,
    refresh,
    setCanvasEl(el: HTMLCanvasElement | undefined) {
      canvasEl = el;
    },
    get canvasEl() {
      return canvasEl;
    },
    mount() {
      if (!canvasEl) return;
      dispose = ports.runOnMount(canvasEl);
    },
    dispose() {
      dispose?.();
    },
  };
}
