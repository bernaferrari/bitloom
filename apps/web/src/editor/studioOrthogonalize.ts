export type StudioPoint = { x: number; y: number };

export function orthogonalizePoints(
  a: StudioPoint,
  b: StudioPoint,
  components: readonly { typeId: string; x: number; y: number }[],
  sizeOf: (typeId: string) => { width: number; height: number },
  grid: number,
): StudioPoint[] {
  // Obstacle-aware Manhattan: pick HV/VH/dogleg that crosses fewest parts
  if (a.x === b.x || a.y === b.y) return [a, b];

  const obstacles = components.map((c) => {
    const size = sizeOf(c.typeId);
    const pad = 6;
    return {
      x0: c.x - pad,
      y0: c.y - pad,
      x1: c.x + size.width + pad,
      y1: c.y + size.height + pad,
    };
  });

  const segHits = (p1: StudioPoint, p2: StudioPoint) => {
    let hits = 0;
    const minX = Math.min(p1.x, p2.x),
      maxX = Math.max(p1.x, p2.x);
    const minY = Math.min(p1.y, p2.y),
      maxY = Math.max(p1.y, p2.y);
    for (const o of obstacles) {
      const containsA = a.x >= o.x0 && a.x <= o.x1 && a.y >= o.y0 && a.y <= o.y1;
      const containsB = b.x >= o.x0 && b.x <= o.x1 && b.y >= o.y0 && b.y <= o.y1;
      if (containsA || containsB) continue;
      if (p1.y === p2.y) {
        if (p1.y > o.y0 && p1.y < o.y1 && maxX > o.x0 && minX < o.x1) hits++;
      } else if (p1.x === p2.x) {
        if (p1.x > o.x0 && p1.x < o.x1 && maxY > o.y0 && minY < o.y1) hits++;
      }
    }
    return hits;
  };

  const scorePath = (pts: StudioPoint[]) => {
    let s = 0;
    for (let i = 0; i + 1 < pts.length; i++) s += segHits(pts[i]!, pts[i + 1]!);
    s += (pts.length - 2) * 0.15;
    return s;
  };

  const midX = Math.round((a.x + b.x) / 2 / grid) * grid;
  const midY = Math.round((a.y + b.y) / 2 / grid) * grid;
  const candidates = [
    [a, { x: b.x, y: a.y }, b],
    [a, { x: a.x, y: b.y }, b],
    [a, { x: midX, y: a.y }, { x: midX, y: b.y }, b],
    [a, { x: a.x, y: midY }, { x: b.x, y: midY }, b],
  ];
  candidates.sort((p, q) => scorePath(p) - scorePath(q));
  return candidates[0]!;
}

export function circuitToStarlarkSource(
  comps: readonly { typeId: string; x: number; y: number; label?: string }[],
  wires: readonly { points: number[] }[],
): string {
  const lines: string[] = ['comment("exported from Signal Foundry")'];
  for (const c of comps) {
    const name = c.label ? `, name = ${JSON.stringify(c.label)}` : "";
    lines.push(`place(${JSON.stringify(c.typeId)}, ${c.x}, ${c.y}${name})`);
  }
  for (const w of wires) {
    if (w.points.length >= 4) {
      lines.push(`wire(${JSON.stringify(w.points)})`);
    }
  }
  return lines.join("\n") + "\n";
}

export function minispecKindFromTypeId(
  typeId: string,
): "not" | "or" | "xor" | "nand" | "nor" | "and" {
  if (typeId === "C-NOT") return "not";
  if (typeId === "C-OR") return "or";
  if (typeId === "C-XOR") return "xor";
  if (typeId === "C-NAND") return "nand";
  if (typeId === "C-NOR") return "nor";
  return "and";
}

export function resolveMinispecPlacement<TNet, TPlace>(input: {
  width: number;
  slices: readonly { gates: readonly { typeId?: string }[] }[] | undefined;
  net: TNet;
  firstGateTypeId: string | undefined;
  elaborateExpr: (
    expr: { kind: "not"; a: "A" } | { kind: "and" | "or" | "xor" | "nand" | "nor"; a: "A"; b: "B" },
  ) => TNet;
  placementFromNetwork: (net: TNet, origin: StudioPoint) => TPlace;
  placementFromVectorNetwork: (net: TNet, width: number, origin: StudioPoint) => TPlace;
}): TPlace {
  const w = Math.max(1, input.width);
  const place =
    w > 1
      ? input.placementFromVectorNetwork(
          input.slices?.[0]
            ? input.elaborateExpr(
                input.firstGateTypeId === "C-NOT"
                  ? { kind: "not", a: "A" }
                  : { kind: "and", a: "A", b: "B" },
              )
            : input.net,
          w,
          { x: 200, y: 160 },
        )
      : input.placementFromNetwork(input.net, { x: 220, y: 200 });
  // Prefer full multi-bit net placement when slices exist
  if (w > 1 && input.slices?.length) {
    // rebuild via vector helper from scalar pattern of first slice op
    const kind = minispecKindFromTypeId(input.slices[0]!.gates[0]?.typeId ?? "");
    const scalar = input.elaborateExpr(
      kind === "not"
        ? { kind: "not", a: "A" }
        : { kind: kind as "and" | "or" | "xor" | "nand" | "nor", a: "A", b: "B" },
    );
    return input.placementFromVectorNetwork(scalar, w, { x: 200, y: 160 });
  }
  return place;
}
