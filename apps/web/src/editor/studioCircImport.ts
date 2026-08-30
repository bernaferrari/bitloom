type Placeable = {
  kind?: string;
  typeId?: string;
  x?: number;
  y?: number;
  label?: string;
  points?: number[];
};

/** A partial placement would silently discard the unsupported part of a file. */
export function canSafelyPlaceImport(items: readonly { classification: string }[]): boolean {
  return !items.some((item) =>
    ["unsupported", "opaque_preserved", "approximated"].includes(item.classification),
  );
}

export type GeneratedPlacement = {
  components: { typeId: string; x: number; y: number; label?: string }[];
  wires: { points: { x: number; y: number }[] }[];
};

export function placeablesToGenerated(placeables: readonly Placeable[]): GeneratedPlacement {
  const generated: GeneratedPlacement = { components: [], wires: [] };
  for (const it of placeables) {
    if (
      it.kind === "component" &&
      it.typeId &&
      typeof it.x === "number" &&
      typeof it.y === "number"
    ) {
      generated.components.push({
        typeId: it.typeId,
        x: it.x,
        y: it.y,
        ...(it.label ? { label: it.label } : {}),
      });
    } else if (it.kind === "wire" && it.points && it.points.length >= 4) {
      const pts = it.points;
      generated.wires.push({
        points: [
          { x: pts[0]!, y: pts[1]! },
          { x: pts[2]!, y: pts[3]! },
        ],
      });
    }
  }
  return generated;
}

export function importClassificationSummary(items: readonly { classification: string }[]): string {
  const counts = items.reduce(
    (acc, it) => {
      acc[it.classification] = (acc[it.classification] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  return Object.entries(counts)
    .map(([k, v]) => `${v} ${k}`)
    .join(" · ");
}

export function scaledPlaceablesToGenerated(placeables: readonly Placeable[]): GeneratedPlacement {
  // Scale Logisim coords (often grid-10) into our board with a mild fit
  let minX = Infinity,
    minY = Infinity;
  for (const p of placeables) {
    if (typeof p.x === "number") minX = Math.min(minX, p.x);
    if (typeof p.y === "number") minY = Math.min(minY, p.y);
  }
  const ox = 120 - (Number.isFinite(minX) ? minX : 0);
  const oy = 160 - (Number.isFinite(minY) ? minY : 0);
  const generated: GeneratedPlacement = { components: [], wires: [] };
  for (const p of placeables) {
    if (p.kind === "component" && p.typeId && typeof p.x === "number" && typeof p.y === "number") {
      generated.components.push({
        typeId: p.typeId,
        x: Math.round((p.x + ox) / 10) * 10,
        y: Math.round((p.y + oy) / 10) * 10,
        ...(p.label ? { label: p.label } : {}),
      });
    } else if (p.kind === "wire" && p.points && p.points.length >= 4) {
      generated.wires.push({
        points: [
          {
            x: Math.round((p.points[0]! + ox) / 10) * 10,
            y: Math.round((p.points[1]! + oy) / 10) * 10,
          },
          {
            x: Math.round((p.points[2]! + ox) / 10) * 10,
            y: Math.round((p.points[3]! + oy) / 10) * 10,
          },
        ],
      });
    }
  }
  return generated;
}

export function gitCircuitDoc(
  circuitId: string,
  circuitName: string,
  comps: readonly {
    id: string;
    typeId: string;
    x: number;
    y: number;
    rotation?: number;
    label?: string;
  }[],
  wires: readonly { id: string; points: number[] }[],
): {
  id: string;
  name: string;
  components: {
    id: string;
    typeId: string;
    position: { x: number; y: number };
    rotation?: number;
    properties: { label?: string };
  }[];
  wires: { id: string; points: { x: number; y: number }[] }[];
} {
  return {
    id: circuitId,
    name: circuitName,
    components: comps.map((c) => ({
      id: c.id,
      typeId: c.typeId,
      position: { x: c.x, y: c.y },
      ...(c.rotation !== undefined ? { rotation: c.rotation } : {}),
      properties: c.label ? { label: c.label } : {},
    })),
    wires: wires.map((w) => {
      const points: { x: number; y: number }[] = [];
      for (let i = 0; i + 1 < w.points.length; i += 2) {
        points.push({ x: w.points[i]!, y: w.points[i + 1]! });
      }
      return { id: w.id, points };
    }),
  };
}

export function gitFolderFilename(projectName: string): string {
  return `${projectName.replace(/\s+/g, "-").toLowerCase()}-git-folder.txt`;
}
