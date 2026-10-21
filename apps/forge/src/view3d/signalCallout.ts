export interface CalloutPoint { x: number; y: number }
export interface CalloutBox extends CalloutPoint { w: number; h: number }

/** The nearest edge keeps a displaced value visibly attached to its own port. */
export function signalCalloutEdge(anchor: CalloutPoint, box: CalloutBox): CalloutPoint {
  return {
    x: Math.max(box.x, Math.min(anchor.x, box.x + box.w)),
    y: Math.max(box.y, Math.min(anchor.y, box.y + box.h)),
  };
}

export function signalCalloutDistance(anchor: CalloutPoint, box: CalloutBox) {
  return Math.hypot(
    Math.max(box.x - anchor.x, 0, anchor.x - box.x - box.w),
    Math.max(box.y - anchor.y, 0, anchor.y - box.y - box.h),
  );
}

/** Short adjacent labels need no extra mark; distant labels need an explicit association. */
export function signalCalloutPath(anchor: CalloutPoint, box: CalloutBox) {
  const edge = signalCalloutEdge(anchor, box);
  if (Math.hypot(edge.x - anchor.x, edge.y - anchor.y) <= 10) return "";
  return `M${anchor.x.toFixed(1)},${anchor.y.toFixed(1)} L${edge.x.toFixed(1)},${edge.y.toFixed(1)}`;
}
