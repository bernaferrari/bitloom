import type { Camera } from "@signal-foundry/renderer";
import { mountCanvasLifecycle, type CanvasLifecycleOptions } from "./canvasLifecycle";
import {
  mountStudioPlatform,
  type StudioPlatform,
  type StudioPlatformOptions,
} from "./studioPlatform";
import {
  createStudioRuntime,
  type StudioRuntime,
  type StudioRuntimeOptions,
} from "./studioRuntime";
import type { StudioEventHandlers } from "./eventBindings";

export type StudioEditorMountOptions = Readonly<{
  canvas: HTMLCanvasElement;
  focusOnMount: boolean;
  platform: StudioPlatform | StudioPlatformOptions;
  runtime: StudioRuntime | StudioRuntimeOptions;
  camera: Camera;
  gridSize: number;
  theme: CanvasLifecycleOptions["theme"];
  events: StudioEventHandlers;
  onPointerMove: CanvasLifecycleOptions["onPointerMove"];
  onResize: () => void;
  onThemeChanged: () => void;
  ownerDispose?: () => void;
}>;

export type StudioEditorMount = Readonly<{
  runtime: StudioRuntime;
  platform: StudioPlatform;
  renderer: ReturnType<typeof mountCanvasLifecycle>["renderer"];
  dispose: () => void;
}>;

/** Own the platform, document, canvas, and teardown lifetimes as one boundary. */
export function mountStudioEditor(options: StudioEditorMountOptions): StudioEditorMount {
  if (options.focusOnMount) options.canvas.focus({ preventScroll: true });
  const platform =
    "dispose" in options.platform ? options.platform : mountStudioPlatform(options.platform);
  const runtime =
    "dispose" in options.runtime ? options.runtime : createStudioRuntime(options.runtime);
  let canvas: ReturnType<typeof mountCanvasLifecycle>;
  try {
    canvas = mountCanvasLifecycle({
      canvas: options.canvas,
      camera: options.camera,
      gridSize: options.gridSize,
      theme: options.theme,
      events: options.events,
      onPointerMove: options.onPointerMove,
      onResize: options.onResize,
      onThemeChanged: options.onThemeChanged,
    });
  } catch (error) {
    (
      options.ownerDispose ??
      (() => {
        runtime.dispose();
        platform.dispose();
      })
    )();
    throw error;
  }
  let disposed = false;
  return {
    runtime,
    platform,
    renderer: canvas.renderer,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      canvas.dispose();
      (
        options.ownerDispose ??
        (() => {
          runtime.dispose();
          platform.dispose();
        })
      )();
    },
  };
}
