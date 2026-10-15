// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useHomeShowcase } from "./homeShowcase";

function Hero({ enabled = true }: { enabled?: boolean }) {
  const { heroRef, ready } = useHomeShowcase(enabled);
  return <section ref={heroRef} data-testid="hero" data-ready={ready} />;
}

const mounted: { unmount: () => void }[] = [];
function render(element: ReactNode) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  let live = true;
  const view = {
    unmount: () => {
      if (!live) return;
      live = false;
      act(() => root.unmount());
      host.remove();
    },
  };
  mounted.push(view);
  act(() => root.render(element));
  return view;
}
const screen = {
  getByTestId: (id: string) => {
    const node = document.querySelector(`[data-testid="${id}"]`);
    if (!node) throw new Error(`Missing ${id}`);
    return node;
  },
};

describe("Home showcase lifecycle", () => {
  let intersection: IntersectionObserverCallback;
  let observer: IntersectionObserver;
  let visible: DocumentVisibilityState;
  let frames: Map<number, FrameRequestCallback>;
  let idles: Map<number, IdleRequestCallback>;
  let nextId: number;
  const disconnect = vi.fn();
  const cancelIdle = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    visible = "visible";
    frames = new Map();
    idles = new Map();
    nextId = 1;
    disconnect.mockClear();
    cancelIdle.mockClear();
    vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visible);
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          intersection = callback;
          observer = this as unknown as IntersectionObserver;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      const id = nextId++;
      frames.set(id, callback);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    vi.stubGlobal("requestIdleCallback", (callback: IdleRequestCallback) => {
      const id = nextId++;
      idles.set(id, callback);
      return id;
    });
    vi.stubGlobal("cancelIdleCallback", (id: number) => {
      cancelIdle(id);
      idles.delete(id);
    });
  });

  afterEach(() => {
    mounted.splice(0).forEach((view) => view.unmount());
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const intersect = (isIntersecting: boolean) =>
    act(() => {
      intersection(
        [
          {
            isIntersecting,
            intersectionRatio: isIntersecting ? 1 : 0,
          } as IntersectionObserverEntry,
        ],
        observer,
      );
    });
  const frame = () =>
    act(() => {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((callback) => callback(performance.now()));
    });
  const idle = () =>
    act(() => {
      const pending = [...idles.values()];
      idles.clear();
      pending.forEach((callback) => callback({ didTimeout: false, timeRemaining: () => 30 }));
    });

  it("leaves actionable Home content ready before deferring visible WebGL until idle", () => {
    render(<Hero />);
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    intersect(true);
    frame();
    expect(idles.size).toBe(0);
    frame();
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    idle();
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("true");
  });

  it("cancels pending setup when hidden, stops offscreen rendering, and rejects stale callbacks", () => {
    render(<Hero />);
    intersect(true);
    frame();
    frame();
    const stale = [...idles.values()][0]!;
    act(() => {
      visible = "hidden";
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(cancelIdle).toHaveBeenCalledOnce();
    act(() => stale({ didTimeout: false, timeRemaining: () => 30 }));
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    act(() => {
      visible = "visible";
      document.dispatchEvent(new Event("visibilitychange"));
    });
    act(() => stale({ didTimeout: false, timeRemaining: () => 30 }));
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    frame();
    frame();
    idle();
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("true");
    intersect(false);
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
  });

  it("uses a cancellable timer after paint when idle callbacks are unavailable", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("requestIdleCallback", undefined);
    render(<Hero />);
    intersect(true);
    frame();
    frame();
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    act(() => vi.runOnlyPendingTimers());
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("true");
  });

  it("releases queued work and observation on unmount and keeps lite mode static", () => {
    const view = render(<Hero />);
    intersect(true);
    frame();
    frame();
    view.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(idles.size).toBe(0);
    render(<Hero enabled={false} />);
    expect(screen.getByTestId("hero").getAttribute("data-ready")).toBe("false");
    expect(frames.size).toBe(0);
  });
});
