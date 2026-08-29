import {
  bindBroadcastSync,
  bindIdbPersistence,
  createCircuitDoc,
  createUndoStack,
  defaultAwarenessState,
  listComponents,
  listRemoteCursors,
  loadDocFromIdb,
  LocalAwareness,
  type CircuitBinding,
  type UndoStack,
} from "@signal-foundry/collab";
import { CanvasRenderer, createCamera } from "@signal-foundry/renderer";
import type { CircuitId } from "@signal-foundry/core";
import { CANVAS_GRID, canvasRoomId } from "./circuitCanvasModel";
import { applyDemoCanvasSeed } from "./circuitCanvasSeed";
import { createCollabCommandPorts } from "./document/collabCommandPorts";

export function mountCircuitCanvas(opts: {
  canvas: HTMLCanvasElement;
  circuitId: string;
  circuitName: string;
  onRefresh: () => void;
  onPeers: (
    peers: { clientID: number; name: string; color: string; x: number; y: number }[],
  ) => void;
}): {
  binding: CircuitBinding;
  awareness: LocalAwareness;
  undo: UndoStack;
  renderer: CanvasRenderer;
  dispose: () => void;
} {
  const room = canvasRoomId(opts.circuitId);
  const binding = createCircuitDoc(opts.circuitId as CircuitId, opts.circuitName);
  const awareness = new LocalAwareness();
  const me = defaultAwarenessState();
  awareness.setLocalStateField("user", me.user);
  awareness.setLocalStateField("cursor", null);
  const undo = createUndoStack(binding, "local");
  void (async () => {
    const loaded = await loadDocFromIdb(room, binding.doc);
    applyDemoCanvasSeed({
      loaded,
      componentCount: listComponents(binding).length,
      ports: createCollabCommandPorts(binding),
      history: { stopCapturing: () => undo.undoManager.stopCapturing() },
    });
    opts.onRefresh();
  })();

  const unbindPersist = bindIdbPersistence(room, binding.doc);
  const unbindBroadcast = bindBroadcastSync(room, binding.doc, awareness);
  awareness.on("change", () => opts.onPeers(listRemoteCursors(awareness)));
  binding.doc.on("update", () => opts.onRefresh());

  const renderer = new CanvasRenderer(opts.canvas, createCamera({ x: 0, y: 0, zoom: 1.25 }), {
    components: [],
    wires: [],
    gridSize: CANVAS_GRID,
  });
  renderer.start();
  opts.onRefresh();

  const onResize = () => {
    renderer.resize();
    opts.onRefresh();
  };
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(() => {
    renderer.resize();
    opts.onRefresh();
  });
  ro.observe(opts.canvas);

  return {
    binding,
    awareness,
    undo,
    renderer,
    dispose() {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      renderer.stop();
      unbindPersist?.();
      unbindBroadcast?.();
      undo.destroy();
      binding.doc.destroy();
    },
  };
}
