import { useEffect, useRef, useState } from "react";

/** Decorative WebGL starts after Home paints and exists only while its hero is visible. */
export function useHomeShowcase(enabled: boolean) {
  const heroRef = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    if (!enabled || !hero) {
      setReady(false);
      return;
    }

    let disposed = false;
    let inView = false;
    let active = false;
    let generation = 0;
    let firstFrame = 0;
    let secondFrame = 0;
    let idle: number | null = null;
    let fallback: number | null = null;

    const cancel = () => {
      generation++;
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      if (idle !== null) window.cancelIdleCallback?.(idle);
      if (fallback !== null) window.clearTimeout(fallback);
      idle = null;
      fallback = null;
    };
    const update = () => {
      const next = inView && document.visibilityState !== "hidden";
      if (next === active) return;
      active = next;
      cancel();
      setReady(false);
      if (!active) return;
      const pendingGeneration = generation;
      const current = () => !disposed && active && pendingGeneration === generation;
      const mount = () => {
        if (!current()) return;
        idle = null;
        fallback = null;
        setReady(true);
      };

      // Two animation frames leave a paint opportunity for the menu before cached WebGL setup.
      firstFrame = requestAnimationFrame(() => {
        if (!current()) return;
        secondFrame = requestAnimationFrame(() => {
          if (!current()) return;
          if (typeof window.requestIdleCallback === "function") {
            idle = window.requestIdleCallback(mount, { timeout: 1500 });
          } else {
            fallback = window.setTimeout(mount, 0);
          }
        });
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = !!entry?.isIntersecting && entry.intersectionRatio > 0;
      update();
    });
    observer.observe(hero);
    document.addEventListener("visibilitychange", update);

    return () => {
      disposed = true;
      active = false;
      cancel();
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [enabled]);

  return { heroRef, ready: enabled && ready };
}
