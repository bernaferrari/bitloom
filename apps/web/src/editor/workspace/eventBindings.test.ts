import { describe, expect, it, vi } from "vitest";
import { bindStudioEvents } from "./eventBindings";

describe("bindStudioEvents", () => {
  it("registers each handler and cleans up exactly once", () => {
    const target = {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const onTool = vi.fn() as EventListener;
    const onRun = vi.fn() as EventListener;
    const dispose = bindStudioEvents(target, { "cs:tool": onTool, "cs:run-sim": onRun });

    expect(target.addEventListener).toHaveBeenCalledWith("cs:tool", onTool);
    expect(target.addEventListener).toHaveBeenCalledWith("cs:run-sim", onRun);
    dispose();
    dispose();
    expect(target.removeEventListener).toHaveBeenCalledTimes(2);
    expect(target.removeEventListener).toHaveBeenCalledWith("cs:tool", onTool);
    expect(target.removeEventListener).toHaveBeenCalledWith("cs:run-sim", onRun);
  });
});
