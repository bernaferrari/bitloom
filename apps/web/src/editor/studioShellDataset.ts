/**
 * DOM data attributes are a convenient black-box QA seam, but mirroring an
 * entire large circuit into strings creates a second, short-lived document
 * during hydration. Keep the seam representative without making it a scale
 * cost paid by the product.
 */
export const STUDIO_QA_COLLECTION_LIMIT = 512;

function qaItems<T>(items: readonly T[]): readonly T[] {
  return items.length > STUDIO_QA_COLLECTION_LIMIT
    ? items.slice(0, STUDIO_QA_COLLECTION_LIMIT)
    : items;
}

export function studioQaCollectionTruncated(items: readonly unknown[]): "true" | "false" {
  return items.length > STUDIO_QA_COLLECTION_LIMIT ? "true" : "false";
}

export function studioQaCamera(
  renderer: () => { getCamera(): { x: number; y: number; zoom: number } } | undefined,
  revision?: () => unknown,
): { x: number; y: number; zoom: number } {
  revision?.();
  return renderer()?.getCamera() ?? { x: 0, y: 0, zoom: 1 };
}

export function studioQaIds(ids: readonly { id: string | number }[]): string {
  return JSON.stringify(qaItems(ids).map(({ id }) => String(id)));
}

export function studioQaPositions(
  items: readonly { id: string | number; x: number; y: number }[],
): string {
  return JSON.stringify(qaItems(items).map(({ id, x, y }) => ({ id: String(id), x, y })));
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
    qaItems(items).map(({ id, x, y }) => ({
      id: String(id),
      ...worldToScreen(camera, { x, y }),
    })),
  );
}

export function studioQaPinScreenPositions<T>(
  items: readonly T[],
  pinsFor: (item: T) => readonly {
    id: string | number;
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
  }[],
  itemId: (item: T) => string | number,
  worldToScreen: (
    camera: { x: number; y: number; zoom: number },
    point: { x: number; y: number },
  ) => { x: number; y: number },
  camera: { x: number; y: number; zoom: number },
): string {
  return JSON.stringify(
    qaItems(items).flatMap((item) =>
      pinsFor(item).map((pin) => {
        const screen = worldToScreen(camera, pin);
        return {
          componentId: String(itemId(item)),
          pinId: String(pin.id),
          dir: pin.dir,
          worldX: pin.x,
          worldY: pin.y,
          x: screen.x,
          y: screen.y,
        };
      }),
    ),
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
