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
