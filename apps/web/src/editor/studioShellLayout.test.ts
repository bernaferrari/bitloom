import { describe, expect, it, vi } from "vitest";
import { installStudioShellLayout } from "./studioShellLayout";

describe("studio shell layout", () => {
  it("closes both rails when the workspace becomes compact", () => {
    const listeners = new Set<() => void>();
    const query = {
      matches: false,
      addEventListener: vi.fn((_type: string, listener: () => void) => listeners.add(listener)),
      removeEventListener: vi.fn((_type: string, listener: () => void) =>
        listeners.delete(listener),
      ),
    };
    const setCompactShell = vi.fn();
    const setLeftPanelOpen = vi.fn();
    const setRightPanelOpen = vi.fn();

    const dispose = installStudioShellLayout(
      {
        setCompactShell,
        setLeftPanelOpen,
        setRightPanelOpen,
      },
      () => query as unknown as MediaQueryList,
    );
    expect(setCompactShell).toHaveBeenLastCalledWith(false);
    expect(setLeftPanelOpen).not.toHaveBeenCalled();

    query.matches = true;
    listeners.forEach((listener) => listener());
    expect(setCompactShell).toHaveBeenLastCalledWith(true);
    expect(setLeftPanelOpen).toHaveBeenLastCalledWith(false);
    expect(setRightPanelOpen).toHaveBeenLastCalledWith(false);

    dispose();
    expect(listeners.size).toBe(0);
  });
});
