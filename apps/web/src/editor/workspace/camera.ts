export type CameraState = Readonly<{ x: number; y: number; zoom: number }>;
export type ViewportSize = Readonly<{ width: number; height: number }>;
export type WorldBounds = Readonly<{ x: number; y: number; w: number; h: number }>;

export function fitCameraToBounds(
  bounds: WorldBounds,
  viewport: ViewportSize,
  options: Readonly<{ padding: number; minimumSpan: number; minZoom: number; maxZoom: number }>,
): CameraState {
  const width = Math.max(bounds.w, options.minimumSpan);
  const height = Math.max(bounds.h, options.minimumSpan);
  const availableWidth = Math.max(1, viewport.width - options.padding * 2);
  const availableHeight = Math.max(1, viewport.height - options.padding * 2);
  const zoom = Math.min(
    options.maxZoom,
    Math.max(options.minZoom, Math.min(availableWidth / width, availableHeight / height)),
  );
  return centerCameraOnBounds(bounds, viewport, zoom);
}

export function centerCameraOnBounds(
  bounds: WorldBounds,
  viewport: ViewportSize,
  zoom: number,
): CameraState {
  const centerX = bounds.x + bounds.w / 2;
  const centerY = bounds.y + bounds.h / 2;
  return {
    x: centerX - viewport.width / (2 * zoom),
    y: centerY - viewport.height / (2 * zoom),
    zoom,
  };
}

/** Reveal an inspected part with the smallest pan, keeping the user's scale. */
export function revealCameraBounds(
  bounds: WorldBounds,
  viewport: ViewportSize & Readonly<{ x: number; y: number }>,
  camera: CameraState,
  padding = 16,
): CameraState {
  const revealAxis = (position: number, size: number, origin: number, span: number, current: number) => {
    const available = Math.max(1, span - padding * 2);
    const start = (position - current) * camera.zoom;
    const end = start + size * camera.zoom;
    const minimum = origin + padding;
    const maximum = minimum + available;
    if (size * camera.zoom > available)
      return position + size / 2 - (minimum + available / 2) / camera.zoom;
    if (start < minimum) return current + (start - minimum) / camera.zoom;
    if (end > maximum) return current + (end - maximum) / camera.zoom;
    return current;
  };
  return {
    x: revealAxis(bounds.x, bounds.w, viewport.x, viewport.width, camera.x),
    y: revealAxis(bounds.y, bounds.h, viewport.y, viewport.height, camera.y),
    zoom: camera.zoom,
  };
}
