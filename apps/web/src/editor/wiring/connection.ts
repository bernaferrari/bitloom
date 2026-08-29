import type { EditorPoint } from "../selection/geometry";

export type ConnectionPin = Readonly<{
  componentId: string;
  pinId: string;
  direction: "in" | "out" | "inout";
  width: number;
}>;

export type ConnectionIssueCode = "same-pin" | "no-driver" | "multiple-drivers" | "width-mismatch";

export type ConnectionVerdict =
  | Readonly<{
      valid: true;
      code: "valid";
      width: number;
      driver: ConnectionPin;
      receiver: ConnectionPin;
    }>
  | Readonly<{
      valid: false;
      code: ConnectionIssueCode;
      width: number;
      params?: Readonly<{ sourceWidth: number; targetWidth: number }>;
    }>;

export function validateConnection(
  source: ConnectionPin,
  target: ConnectionPin,
): ConnectionVerdict {
  const width = Math.max(1, source.width);
  if (source.componentId === target.componentId && source.pinId === target.pinId)
    return { valid: false, code: "same-pin", width };
  const sourceCanDrive = source.direction === "out" || source.direction === "inout";
  const sourceCanReceive = source.direction === "in" || source.direction === "inout";
  const targetCanDrive = target.direction === "out" || target.direction === "inout";
  const targetCanReceive = target.direction === "in" || target.direction === "inout";
  let driver: ConnectionPin;
  let receiver: ConnectionPin;
  if (sourceCanDrive && targetCanReceive && !(sourceCanReceive && targetCanDrive)) {
    driver = source;
    receiver = target;
  } else if (targetCanDrive && sourceCanReceive && !(targetCanReceive && sourceCanDrive)) {
    driver = target;
    receiver = source;
  } else if (!sourceCanDrive && !targetCanDrive) {
    return { valid: false, code: "no-driver", width };
  } else {
    return { valid: false, code: "multiple-drivers", width };
  }
  if (driver.width !== receiver.width) {
    return {
      valid: false,
      code: "width-mismatch",
      width: Math.max(1, driver.width),
      params: { sourceWidth: driver.width, targetWidth: receiver.width },
    };
  }
  return { valid: true, code: "valid", width: Math.max(1, driver.width), driver, receiver };
}

export function rerouteOrthogonalSegment(
  points: readonly EditorPoint[],
  segmentIndex: number,
  target: EditorPoint,
): EditorPoint[] {
  if (segmentIndex < 0 || segmentIndex >= points.length - 1) return [...points];
  const start = points[segmentIndex]!;
  const end = points[segmentIndex + 1]!;
  const replacement =
    Math.abs(end.x - start.x) >= Math.abs(end.y - start.y)
      ? [start, { x: start.x, y: target.y }, { x: end.x, y: target.y }, end]
      : [start, { x: target.x, y: start.y }, { x: target.x, y: end.y }, end];
  return simplifyOrthogonalPoints([
    ...points.slice(0, segmentIndex),
    ...replacement,
    ...points.slice(segmentIndex + 2),
  ]);
}

export function simplifyOrthogonalPoints(points: readonly EditorPoint[]): EditorPoint[] {
  const deduped = points.filter(
    (point, index) =>
      index === 0 || point.x !== points[index - 1]!.x || point.y !== points[index - 1]!.y,
  );
  return deduped.filter((point, index) => {
    if (index === 0 || index === deduped.length - 1) return true;
    const previous = deduped[index - 1]!;
    const next = deduped[index + 1]!;
    return !(
      (previous.x === point.x && point.x === next.x) ||
      (previous.y === point.y && point.y === next.y)
    );
  });
}

export function wireSegmentHandles(
  points: readonly EditorPoint[],
): Array<EditorPoint & { segmentIndex: number }> {
  return points.slice(0, -1).map((point, segmentIndex) => {
    const next = points[segmentIndex + 1]!;
    return { x: (point.x + next.x) / 2, y: (point.y + next.y) / 2, segmentIndex };
  });
}
