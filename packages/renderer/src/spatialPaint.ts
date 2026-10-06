import {
  canvasThemeColors,
  componentFillColor,
  portColor,
  signalColor,
  type CanvasThemeName,
} from "./canvasTheme";
import { fitCanvasText, packedWireValueLabel } from "./canvasText";
import { drawLogicGlyph } from "./logicGlyph";
import { segmentWithoutCrossings } from "./wireCrossings";
import { createSpatialProjector, spatialCameraBasis } from "./spatialCamera";
import type { SpatialFloor, SpatialGeometry, SpatialPart } from "./spatialGeometry";
import type {
  ProjectedSpatialPoint,
  SpatialCamera,
  SpatialPoint,
  SpatialScene,
  SpatialViewport,
  SpatialWire,
} from "./spatialTypes";

type Project = ReturnType<typeof createSpatialProjector>;
type Colors = ReturnType<typeof canvasThemeColors>;
const GATES = new Set(["C-NOT", "C-AND", "C-NAND", "C-OR", "C-NOR", "C-XOR", "C-XNOR"]);
const FONT = "IBM Plex Sans, Inter, system-ui, sans-serif";

function polygon(ctx: CanvasRenderingContext2D, points: readonly ProjectedSpatialPoint[]): boolean {
  if (points.some((point) => !point.visible)) return false;
  ctx.beginPath();
  ctx.moveTo(points[0]!.x, points[0]!.y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  return true;
}

function quad(x: number, y: number, width: number, height: number, z: number): SpatialPoint[] {
  return [
    { x, y, z },
    { x: x + width, y, z },
    { x: x + width, y: y + height, z },
    { x, y: y + height, z },
  ];
}

function inViewport(points: readonly ProjectedSpatialPoint[], viewport: SpatialViewport): boolean {
  return (
    points.some((point) => point.visible) &&
    Math.max(...points.map((point) => point.x)) >= -40 &&
    Math.min(...points.map((point) => point.x)) <= viewport.width + 40 &&
    Math.max(...points.map((point) => point.y)) >= -40 &&
    Math.min(...points.map((point) => point.y)) <= viewport.height + 40
  );
}

function line(
  ctx: CanvasRenderingContext2D,
  from: ProjectedSpatialPoint,
  to: ProjectedSpatialPoint,
) {
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
}

function paintFloor(
  ctx: CanvasRenderingContext2D,
  floor: SpatialFloor,
  scene: SpatialScene,
  project: Project,
  colors: Colors,
) {
  const { min, max } = floor.bounds;
  const corners = quad(min.x, min.y, max.x - min.x, max.y - min.y, min.z).map(project);
  if (!polygon(ctx, corners)) return;
  const active = floor.layer.id === (scene.activeLayerId ?? scene.layers[0]?.id);
  ctx.save();
  ctx.fillStyle = colors.logicFill;
  ctx.globalAlpha = active ? 0.3 : 0.12;
  ctx.fill();
  ctx.globalAlpha = active ? 0.5 : 0.3;
  ctx.strokeStyle = active ? colors.componentSel : colors.bodyStroke;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = colors.gridMajor;
  ctx.globalAlpha = 0.45;
  const scale = Math.min(...corners.map((point) => point.scale));
  const unit = Math.max(8, scene.gridSize ?? 20);
  const grid = Math.max(
    unit,
    Math.ceil(22 / Math.max(0.01, scale) / unit) * unit,
    Math.ceil(Math.max(max.x - min.x, max.y - min.y) / 48 / unit) * unit,
  );
  for (let x = Math.ceil(min.x / grid) * grid; active && x <= max.x; x += grid) {
    const a = project({ x, y: min.y, z: min.z }),
      b = project({ x, y: max.y, z: min.z });
    if (a.visible && b.visible) line(ctx, a, b);
  }
  for (let y = Math.ceil(min.y / grid) * grid; active && y <= max.y; y += grid) {
    const a = project({ x: min.x, y, z: min.z }),
      b = project({ x: max.x, y, z: min.z });
    if (a.visible && b.visible) line(ctx, a, b);
  }
  const label = project({ x: min.x + 12, y: min.y + 12, z: min.z });
  if (scene.showLabels !== false && label.visible) {
    ctx.globalAlpha = active ? 1 : 0.7;
    ctx.fillStyle = active ? colors.text : colors.textMuted;
    ctx.font = `500 12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(floor.layer.name, label.x, label.y - 8);
  }
  ctx.restore();
}

function paintWire(
  ctx: CanvasRenderingContext2D,
  wire: SpatialWire,
  a: ProjectedSpatialPoint,
  b: ProjectedSpatialPoint,
  colors: Colors,
) {
  if (!a.visible || !b.visible) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const color = signalColor(colors, wire.value);
  if (wire.selected || wire.value === "1") {
    ctx.globalAlpha = wire.selected ? 0.32 : 0.08;
    ctx.strokeStyle = wire.selected ? colors.wireSel : color;
    ctx.lineWidth = wire.selected ? 8 : 5;
    line(ctx, a, b);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = (wire.bitWidth ?? 1) > 1 ? 3 : 2.2;
  if (wire.value?.includes("X")) ctx.setLineDash([4, 3]);
  else if (wire.value?.includes("Z")) ctx.setLineDash([1, 4]);
  line(ctx, a, b);
  ctx.restore();
}

function paintPart(
  ctx: CanvasRenderingContext2D,
  part: SpatialPart,
  scene: SpatialScene,
  camera: SpatialCamera,
  project: Project,
  colors: Colors,
  theme: CanvasThemeName,
) {
  const c = part.component,
    { min, max } = part.bounds;
  const io = c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT" || c.typeId === "C-LED";
  const value =
    c.value ?? (io ? part.pins.find((pin) => pin.value !== undefined)?.value : undefined);
  const base = quad(min.x, min.y, c.width, c.height, min.z).map(project);
  const top = quad(min.x, min.y, c.width, c.height, max.z).map(project);
  if (top.some((point) => !point.visible)) return;
  const eye = spatialCameraBasis(camera).eye;
  const stroke = c.selected
    ? colors.componentSel
    : c.hovered
      ? colors.textMuted
      : colors.bodyStroke;
  ctx.save();
  ctx.globalAlpha = 1;
  const shadow = quad(min.x + 7, min.y + 10, c.width, c.height, min.z - 1).map(project);
  if (polygon(ctx, shadow)) {
    ctx.fillStyle = theme === "dark" ? colors.bg : colors.bodyStroke;
    ctx.globalAlpha = theme === "dark" ? 0.45 : 0.12;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const sideIndices = [eye.y < 0 ? [0, 1] : [2, 3], eye.x < 0 ? [3, 0] : [1, 2]];
  for (const [a, b] of sideIndices) {
    if (!polygon(ctx, [base[a!]!, base[b!]!, top[b!]!, top[a!]!])) continue;
    ctx.fillStyle = colors.bg;
    ctx.fill();
    ctx.globalAlpha = theme === "dark" ? 0.1 : 0.27;
    ctx.fillStyle = colors.bodyStroke;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = c.selected ? 1.6 : 0.9;
    ctx.stroke();
  }
  if (polygon(ctx, top)) {
    ctx.fillStyle =
      io && value === "1" ? colors.ioActiveFill : componentFillColor(colors, c.typeId);
    ctx.fill();
    if (c.selected || c.hovered) {
      ctx.fillStyle = c.selected ? colors.componentSel : colors.text;
      ctx.globalAlpha = c.selected ? 0.1 : 0.04;
      ctx.fill();
      if (c.selected) {
        ctx.strokeStyle = colors.componentSel;
        ctx.lineWidth = 7;
        ctx.globalAlpha = 0.18;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = c.selected ? 2.2 : c.hovered ? 1.5 : 1;
    ctx.stroke();
  }
  // Workplanes identify the floor; parts and readings keep their full contrast.
  ctx.globalAlpha = 1;
  const center = project({ x: min.x + c.width / 2, y: min.y + c.height / 2, z: max.z + 0.2 });
  const screenWidth = Math.max(
    Math.hypot(top[1]!.x - top[0]!.x, top[1]!.y - top[0]!.y),
    Math.hypot(top[2]!.x - top[1]!.x, top[2]!.y - top[1]!.y),
  );
  const minY = Math.min(...top.map((point) => point.y));
  const maxY = Math.max(...top.map((point) => point.y));
  const billboard = screenWidth < 80 || maxY - minY < 54;
  const emphasized = c.selected || c.hovered;
  if (center.visible && GATES.has(c.typeId) && screenWidth >= 22) {
    ctx.strokeStyle = colors.textMuted;
    const size = Math.max(13, Math.min(24, screenWidth * 0.5));
    drawLogicGlyph(
      ctx,
      c.typeId,
      center.x - size / 2,
      center.y - size * 0.35 - (billboard ? 0 : 14),
      size,
    );
  }
  if (
    center.visible &&
    scene.showLabels !== false &&
    (emphasized || screenWidth >= (io ? 16 : 22))
  ) {
    ctx.font = `600 12px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colors.text;
    const label = fitCanvasText(
      c.label || c.typeId.replace(/^C-/, ""),
      billboard ? Math.max(90, Math.min(160, screenWidth * 3)) : Math.max(28, screenWidth - 8),
      (text) => ctx.measureText(text).width,
    );
    const y = billboard ? minY - 12 : center.y + (GATES.has(c.typeId) ? 5 : -8);
    ctx.fillText(label, center.x, y);
  }
  if (
    (io || scene.showValues !== false) &&
    value !== undefined &&
    center.visible &&
    (emphasized || screenWidth >= (io ? 16 : 28))
  ) {
    ctx.fillStyle = colors.text;
    ctx.font = `600 12px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      value.length > 1 ? packedWireValueLabel(value) : value,
      center.x,
      billboard ? (io ? center.y : maxY + 12) : center.y + (GATES.has(c.typeId) ? 21 : 12),
    );
  }
  for (const pin of part.pins) {
    const p = project(pin);
    if (!p.visible) continue;
    const floating = pin.value?.includes("Z") && !pin.value.includes("X");
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = floating ? colors.bg : portColor(colors, pin.value);
    ctx.fill();
    ctx.strokeStyle = floating ? colors.wireZ : colors.bg;
    ctx.lineWidth = floating ? 1.6 : 1.2;
    ctx.stroke();
    if (pin.magnet) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (scene.connectionOrigin?.componentId === c.id && scene.connectionOrigin.pinId === pin.id) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = colors.componentSel;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (
      scene.showPinNames &&
      pin.name &&
      (pin.magnet || ((c.selected || c.hovered) && screenWidth >= 48))
    ) {
      ctx.font = `500 12px ${FONT}`;
      ctx.fillStyle = colors.textMuted;
      ctx.textAlign = "center";
      ctx.fillText(pin.name, p.x, p.y - 10);
    }
  }
  ctx.restore();
}

/** Quiet workplanes stay behind the circuit; signal routes and solid parts sort by depth. */
export function paintSpatialScene(
  ctx: CanvasRenderingContext2D,
  geometry: SpatialGeometry,
  scene: SpatialScene,
  camera: SpatialCamera,
  viewport: SpatialViewport,
  theme: CanvasThemeName,
): void {
  const colors = canvasThemeColors(theme),
    project = createSpatialProjector(camera, viewport);
  ctx.clearRect(0, 0, viewport.width, viewport.height);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, viewport.width, viewport.height);
  const planes: { depth: number; paint: () => void }[] = [];
  for (const floor of geometry.floors) {
    const corners = quad(
      floor.bounds.min.x,
      floor.bounds.min.y,
      floor.bounds.max.x - floor.bounds.min.x,
      floor.bounds.max.y - floor.bounds.min.y,
      floor.bounds.min.z,
    ).map(project);
    if (!inViewport(corners, viewport)) continue;
    planes.push({
      depth: corners.reduce((sum, p) => sum + p.depth, 0) / 4,
      paint: () => paintFloor(ctx, floor, scene, project, colors),
    });
  }
  planes.sort((a, b) => b.depth - a.depth);
  for (const plane of planes) plane.paint();
  const draw: { depth: number; paint: () => void }[] = [];
  for (const part of geometry.parts) {
    const corners = [part.bounds.min, part.bounds.max].map(project);
    const all = quad(
      part.bounds.min.x,
      part.bounds.min.y,
      part.component.width,
      part.component.height,
      part.bounds.max.z,
    ).map(project);
    if (!inViewport(all, viewport)) continue;
    draw.push({
      depth: (corners[0]!.depth + corners[1]!.depth) / 2,
      paint: () => paintPart(ctx, part, scene, camera, project, colors, theme),
    });
  }
  for (const route of geometry.routes) {
    for (let i = 0; i + 1 < route.points.length; i++) {
      const first = route.points[i]!,
        last = route.points[i + 1]!;
      const a0 = project(first),
        b0 = project(last);
      const scale =
        Math.hypot(b0.x - a0.x, b0.y - a0.y) /
        Math.max(1e-7, Math.hypot(last.x - first.x, last.y - first.y));
      for (const [start, end] of segmentWithoutCrossings(
        first,
        last,
        geometry.crossings.gaps.get(route.wire.id) ?? [],
        4.5 / Math.max(0.001, scale),
      )) {
        const a = project(start),
          b = project(end);
        if (!inViewport([a, b], viewport)) continue;
        draw.push({
          depth: (a.depth + b.depth) / 2,
          paint: () => paintWire(ctx, route.wire, a, b, colors),
        });
      }
    }
  }
  for (const junction of geometry.junctions) {
    const point = project(junction);
    if (!inViewport([point], viewport)) continue;
    draw.push({
      depth: point.depth - 0.01,
      paint: () => {
        ctx.save();
        ctx.fillStyle = junction.selected
          ? colors.componentSel
          : signalColor(colors, junction.value, colors.wire);
        ctx.beginPath();
        ctx.arc(point.x, point.y, junction.selected ? 4 : 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    });
  }
  draw.sort((a, b) => b.depth - a.depth);
  for (const item of draw) item.paint();
}
