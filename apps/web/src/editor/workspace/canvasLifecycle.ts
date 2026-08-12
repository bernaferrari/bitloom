import {
  CanvasRenderer,
  type Camera,
  type Scene,
} from "@signal-foundry/renderer";
import { bindStudioEvents, type StudioEventHandlers } from "./eventBindings";

export type CanvasLifecycleOptions = Readonly<{
  canvas: HTMLCanvasElement;
  camera: Camera;
  scene: Scene;
  gridSize: number;
  theme: () => string;
  events: StudioEventHandlers;
  onResize: () => void;
  onThemeChanged: () => void;
}>;

export type CanvasLifecycle = Readonly<{
  renderer: CanvasRenderer;
  dispose: () => void;
}>;

/** Own renderer/listener lifetime as one explicit mount boundary. */
export function mountCanvasLifecycle(options: CanvasLifecycleOptions): CanvasLifecycle {
  const renderer = new CanvasRenderer(options.canvas, options.camera, {
    components: [],
    wires: [],
    gridSize: options.gridSize,
  });
  renderer.setTheme(options.theme());
  renderer.start();

  const onTheme = () => {
    renderer.setTheme(options.theme());
    options.onThemeChanged();
  };
  window.addEventListener("cs:theme-changed", onTheme);

  const onResize = () => {
    renderer.resize();
    options.onResize();
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(options.canvas);
  const disposeEvents = bindStudioEvents(window, options.events);
  let disposed = false;
  return {
    renderer,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      disposeEvents();
      resizeObserver.disconnect();
      window.removeEventListener("cs:theme-changed", onTheme);
      renderer.stop();
    },
  };
}
