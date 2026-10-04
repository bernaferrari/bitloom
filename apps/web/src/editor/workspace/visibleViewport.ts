export type CanvasViewport = { x: number; y: number; width: number; height: number };

/** Frame in the working area, not behind floating inspectors and clock controls. */
export function visibleCanvasViewport(canvas: HTMLElement): CanvasViewport {
  const rect = canvas.getBoundingClientRect();
  const root = canvas.closest(".cs-studio");
  let left = 16;
  let right = rect.width - 16;
  const top = Math.min(72, rect.height * 0.15);
  const bottom = Math.min(144, rect.height * 0.25);
  let usableBottom = rect.height - bottom;
  root
    ?.querySelectorAll<HTMLElement>(".cs-studio-left, .cs-studio-right, [data-seq-coach]")
    .forEach((panel) => {
      const box = panel.getBoundingClientRect();
      if (!box.width || !box.height || box.right <= rect.left || box.left >= rect.right) return;
      // Compact and portrait layouts frame above the clock dock. Wide
      // workspaces use the taller area beside it so small parts stay readable.
      if (box.top > rect.top + rect.height / 2 && rect.width < 1000) {
        usableBottom = Math.min(usableBottom, box.top - rect.top - 16);
        return;
      }
      if (box.left <= rect.left + 32) left = Math.max(left, box.right - rect.left + 16);
      else if (box.right >= rect.right - 32) right = Math.min(right, box.left - rect.left - 16);
    });
  // On very small canvases, panels can be dismissed; never produce a negative fit.
  if (right - left < 160) {
    left = 16;
    right = rect.width - 16;
  }
  return {
    x: left,
    y: top,
    width: Math.max(1, right - left),
    height: Math.max(1, usableBottom - top),
  };
}
