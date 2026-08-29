import { describe, expect, it, vi } from "vitest";
import type { StudioPlatform, StudioPlatformOptions } from "./studioPlatform";
import type { StudioRuntime, StudioRuntimeOptions } from "./studioRuntime";

const mocks = vi.hoisted(() => ({
  mountStudioPlatform: vi.fn(),
  createStudioRuntime: vi.fn(),
}));

vi.mock("./studioPlatform", () => ({ mountStudioPlatform: mocks.mountStudioPlatform }));
vi.mock("./studioRuntime", () => ({ createStudioRuntime: mocks.createStudioRuntime }));

import { bootstrapStudioRuntime } from "./studioRuntimeBootstrap";

function platform(dispose: () => void): StudioPlatform {
  return { bridge: null, dispose };
}

function runtime(dispose: () => void): StudioRuntime {
  return {
    binding: {} as never,
    documentSession: {} as never,
    awareness: {} as never,
    collaborationController: {} as never,
    dispose,
  };
}

describe("studio runtime bootstrap", () => {
  it("owns platform and runtime teardown exactly once", () => {
    const platformDispose = vi.fn();
    const runtimeDispose = vi.fn();
    const currentPlatform = platform(platformDispose);
    const currentRuntime = runtime(runtimeDispose);
    mocks.mountStudioPlatform.mockReturnValueOnce(currentPlatform);
    mocks.createStudioRuntime.mockReturnValueOnce(currentRuntime);

    const boot = bootstrapStudioRuntime({
      platform: {} as StudioPlatformOptions,
      runtime: {} as StudioRuntimeOptions,
    });
    expect(boot.platform).toBe(currentPlatform);
    expect(boot.runtime).toBe(currentRuntime);
    boot.dispose();
    boot.dispose();
    expect(runtimeDispose).toHaveBeenCalledOnce();
    expect(platformDispose).toHaveBeenCalledOnce();
  });

  it("cleans the platform if runtime construction fails", () => {
    const platformDispose = vi.fn();
    mocks.mountStudioPlatform.mockReturnValueOnce(platform(platformDispose));
    mocks.createStudioRuntime.mockImplementationOnce(() => {
      throw new Error("runtime failed");
    });

    expect(() =>
      bootstrapStudioRuntime({
        platform: {} as StudioPlatformOptions,
        runtime: {} as StudioRuntimeOptions,
      }),
    ).toThrow("runtime failed");
    expect(platformDispose).toHaveBeenCalledOnce();
  });
});
