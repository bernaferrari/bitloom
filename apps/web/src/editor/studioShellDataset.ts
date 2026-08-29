export function studioQaIds(ids: readonly { id: string | number }[]): string {
  return JSON.stringify(ids.map(({ id }) => String(id)));
}

export function studioQaPositions(
  items: readonly { id: string | number; x: number; y: number }[],
): string {
  return JSON.stringify(items.map(({ id, x, y }) => ({ id: String(id), x, y })));
}

export function studioQaScreenPositions(
  items: readonly { id: string | number; x: number; y: number }[],
  worldToScreen: (
    camera: { x: number; y: number; zoom: number },
    point: { x: number; y: number },
  ) => { x: number; y: number },
  camera: { x: number; y: number; zoom: number },
): string {
  return JSON.stringify(
    items.map(({ id, x, y }) => ({ id: String(id), ...worldToScreen(camera, { x, y }) })),
  );
}

export function ercSeverityCounts(issues: readonly { severity: string }[]): {
  errors: number;
  warnings: number;
} {
  return {
    errors: issues.filter((issue) => issue.severity === "error").length,
    warnings: issues.filter((issue) => issue.severity === "warning").length,
  };
}

export function flag01(value: boolean): "0" | "1" {
  return value ? "1" : "0";
}

export function flagTrueFalse(value: boolean): "true" | "false" {
  return value ? "true" : "false";
}
