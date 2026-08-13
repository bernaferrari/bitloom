import { describe, expect, it, vi } from "vitest";
import type { Camera } from "@signal-foundry/renderer";
import type { StudioEventHandlers } from "./eventBindings";
import type { StudioPlatform, StudioPlatformOptions } from "./studioPlatform";
import type { StudioRuntime, StudioRuntimeOptions } from "./studioRuntime";

const mocks = vi.hoisted(() => ({
  mountCanvasLifecycle: vi.fn(),
  mountStudioPlatform: vi.fn(),
  createStudioRuntime: vi.fn(),
}));

vi.mock("./canvasLifecycle", () => ({ mountCanvasLifecycle: mocks.mountCanvasLifecycle }));
vi.mock("./studioPlatform", () => ({ mountStudioPlatform: mocks.mountStudioPlatform }));
vi.mock("./studioRuntime", () => ({ createStudioRuntime: mocks.createStudioRuntime }));

import { mountStudioEditor } from "./studioEditorMount";

function existingPlatform(dispose: () => void): StudioPlatform {
  return { bridge: null, dispose };
}

function existingRuntime(dispose: () => void): StudioRuntime {
  return {
    binding: {} as never,
    documentSession: {} as never,
    awareness: {} as never,
    collaborationController: {} as never,
    dispose,
  };
}

const events: StudioEventHandlers = {};

describe("studio editor mount boundary", () => {
  it("reuses existing runtime/platform and disposes each owner exactly once", () => {
    const canvasDispose = vi.fn();
    const runtimeDispose = vi.fn();
    const platformDispose = vi.fn();
    const renderer = { id: "renderer" };
    mocks.mountCanvasLifecycle.mockReturnValueOnce({ renderer, dispose: canvasDispose });
    const focus = vi.fn();
    const mount = mountStudioEditor({
      canvas: { focus } as unknown as HTMLCanvasElement,
      focusOnMount: true,
      platform: existingPlatform(platformDispose),
      runtime: existingRuntime(runtimeDispose),
      camera: {} as Camera,
      gridSize: 12,
      theme: () => "dark",
      events,
      onResize: vi.fn(),
      onThemeChanged: vi.fn(),
    });

    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(mocks.mountStudioPlatform).not.toHaveBeenCalled();
    expect(mocks.createStudioRuntime).not.toHaveBeenCalled();
    expect(mount.renderer).toBe(renderer);
    mount.dispose();
    mount.dispose();
    expect(canvasDispose).toHaveBeenCalledOnce();
    expect(runtimeDispose).toHaveBeenCalledOnce();
    expect(platformDispose).toHaveBeenCalledOnce();
  });

  it("constructs option-backed owners and still tears down the constructed handles", () => {
    const canvasDispose = vi.fn();
    const runtimeDispose = vi.fn();
    const platformDispose = vi.fn();
    const renderer = { id: "constructed-renderer" };
    const platform = existingPlatform(platformDispose);
    const runtime = existingRuntime(runtimeDispose);
    mocks.mountCanvasLifecycle.mockReturnValueOnce({ renderer, dispose: canvasDispose });
    mocks.mountStudioPlatform.mockReturnValueOnce(platform);
    mocks.createStudioRuntime.mockReturnValueOnce(runtime);

    const mount = mountStudioEditor({
      canvas: { focus: vi.fn() } as unknown as HTMLCanvasElement,
      focusOnMount: false,
      platform: {} as StudioPlatformOptions,
      runtime: {} as StudioRuntimeOptions,
      camera: {} as Camera,
      gridSize: 0,
      theme: () => "light",
      events,
      onResize: vi.fn(),
      onThemeChanged: vi.fn(),
    });

    expect(mocks.mountStudioPlatform).toHaveBeenCalledOnce();
    expect(mocks.createStudioRuntime).toHaveBeenCalledOnce();
    mount.dispose();
    expect(canvasDispose).toHaveBeenCalledOnce();
    expect(runtimeDispose).toHaveBeenCalledOnce();
    expect(platformDispose).toHaveBeenCalledOnce();
  });

  it("uses a shared owner disposer when bootstrap owns both platform and runtime", () => {
    const canvasDispose = vi.fn();
    const ownerDispose = vi.fn();
    const runtimeDispose = vi.fn();
    const platformDispose = vi.fn();
    const renderer = { id: "shared-owner-renderer" };
    mocks.mountCanvasLifecycle.mockReturnValueOnce({ renderer, dispose: canvasDispose });

    const mount = mountStudioEditor({
      canvas: { focus: vi.fn() } as unknown as HTMLCanvasElement,
      focusOnMount: false,
      platform: existingPlatform(platformDispose),
      runtime: existingRuntime(runtimeDispose),
      camera: {} as Camera,
      gridSize: 0,
      theme: () => "dark",
      events,
      onResize: vi.fn(),
      onThemeChanged: vi.fn(),
      ownerDispose,
    });

    mount.dispose();
    expect(ownerDispose).toHaveBeenCalledOnce();
    expect(runtimeDispose).not.toHaveBeenCalled();
    expect(platformDispose).not.toHaveBeenCalled();
  });
});
