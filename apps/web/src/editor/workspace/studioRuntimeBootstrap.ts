import {
  createStudioRuntime,
  type StudioRuntime,
  type StudioRuntimeOptions,
} from "./studioRuntime";
import {
  mountStudioPlatform,
  type StudioPlatform,
  type StudioPlatformOptions,
} from "./studioPlatform";

export type StudioRuntimeBootstrapOptions = Readonly<{
  platform: StudioPlatformOptions;
  runtime: StudioRuntimeOptions;
}>;

export type StudioRuntimeBootstrap = Readonly<{
  platform: StudioPlatform;
  runtime: StudioRuntime;
  dispose: () => void;
}>;

/** Construct the document and platform owners before canvas/event composition. */
export function bootstrapStudioRuntime(
  options: StudioRuntimeBootstrapOptions,
): StudioRuntimeBootstrap {
  const platform = mountStudioPlatform(options.platform);
  try {
    const runtime = createStudioRuntime(options.runtime);
    let disposed = false;
    return {
      platform,
      runtime,
      dispose: () => {
        if (disposed) return;
        disposed = true;
        runtime.dispose();
        platform.dispose();
      },
    };
  } catch (error) {
    platform.dispose();
    throw error;
  }
}
