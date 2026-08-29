import type { Camera, RenderComponent, Scene } from "./types";
import { createCamera } from "./camera";

export type Guide = {
  id?: string;
  kind?: "x" | "y" | "line" | string;
  value?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
};

export function formatZoom(camera: Camera | number): string {
  const z = typeof camera === "number" ? camera : (camera.zoom ?? 1);
  return `${Math.round(z * 100)}%`;
}

export function zoomAt(camera: Camera, factor: number, sx: number, sy: number): Camera {
  const oldZ = camera.zoom || 1;
  const z = Math.min(8, Math.max(0.1, oldZ * factor));
  const worldX = sx / oldZ + camera.x;
  const worldY = sy / oldZ + camera.y;
  return {
    ...camera,
    zoom: z,
    x: worldX - sx / z,
    y: worldY - sy / z,
  };
}

export function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  const u = Math.max(0, Math.min(1, t));
  const e = 1 - Math.pow(1 - u, 3);
  return {
    ...a,
    x: (a.x || 0) + ((b.x || 0) - (a.x || 0)) * e,
    y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * e,
    zoom: (a.zoom || 1) + ((b.zoom || 1) - (a.zoom || 1)) * e,
  };
}

type Bounds =
  | { minX: number; minY: number; maxX: number; maxY: number }
  | { x: number; y: number; w: number; h: number };

type Viewport = { width: number; height: number } | { w: number; h: number };

function normalizeBounds(b: Bounds) {
  if ("minX" in b) return { minX: b.minX, minY: b.minY, maxX: b.maxX, maxY: b.maxY };
  return { minX: b.x, minY: b.y, maxX: b.x + b.w, maxY: b.y + b.h };
}

function normalizeViewport(v: Viewport) {
  if ("width" in v) return { width: v.width, height: v.height };
  return { width: v.w, height: v.h };
}

export function cameraForBounds(
  bounds: Bounds | null | undefined,
  viewport: Viewport,
  padding = 48,
  minZoom = 0.2,
  maxZoom = 2.5,
): Camera {
  const vp = normalizeViewport(viewport);
  if (!bounds) return createCamera();
  const b = normalizeBounds(bounds);
  const w = Math.max(1, b.maxX - b.minX);
  const h = Math.max(1, b.maxY - b.minY);
  const zw = (vp.width - padding * 2) / w;
  const zh = (vp.height - padding * 2) / h;
  const zoom = Math.min(maxZoom, Math.max(minZoom, Math.min(zw, zh)));
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return {
    ...createCamera(),
    zoom,
    x: cx - vp.width / (2 * zoom),
    y: cy - vp.height / (2 * zoom),
  };
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function compSvg(c: RenderComponent): string {
  const label = esc(c.label || c.typeId.replace(/^C-/, ""));
  const x = c.x;
  const y = c.y;
  const w = c.width;
  const h = c.height;
  const stroke = c.selected ? "#a78bfa" : "#8aa0c8";
  const fill = "#121826";
  if (c.typeId === "C-NOT") {
    const tip = x + w - 8;
    return [
      '<path d="M ' +
        (x + 2) +
        " " +
        (y + 2) +
        " L " +
        (tip - 8) +
        " " +
        (y + h / 2) +
        " L " +
        (x + 2) +
        " " +
        (y + h - 2) +
        ' Z" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="1.8" stroke-linejoin="round"/>',
      '<circle cx="' +
        (tip - 3.6) +
        '" cy="' +
        (y + h / 2) +
        '" r="3.6" fill="' +
        fill +
        '" stroke="' +
        stroke +
        '" stroke-width="1.8"/>',
    ].join("");
  }
  if (c.typeId === "C-AND") {
    return (
      '<path d="M ' +
      (x + 2) +
      " " +
      (y + 2) +
      " H " +
      (x + w * 0.45) +
      " C " +
      (x + w - 2) +
      " " +
      (y + 2) +
      ", " +
      (x + w - 2) +
      " " +
      (y + h - 2) +
      ", " +
      (x + w * 0.45) +
      " " +
      (y + h - 2) +
      " H " +
      (x + 2) +
      ' Z" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.8"/>' +
      '<text x="' +
      (x + w * 0.42) +
      '" y="' +
      (y + h / 2) +
      '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Sans,sans-serif" font-weight="650">' +
      label +
      "</text>"
    );
  }
  if (c.typeId === "C-NAND" || c.typeId === "C-NOR") {
    const body =
      c.typeId === "C-NAND"
        ? '<path d="M ' +
          (x + 2) +
          " " +
          (y + 2) +
          " H " +
          (x + w * 0.45) +
          " C " +
          (x + w - 2) +
          " " +
          (y + 2) +
          ", " +
          (x + w - 2) +
          " " +
          (y + h - 2) +
          ", " +
          (x + w * 0.45) +
          " " +
          (y + h - 2) +
          " H " +
          (x + 2) +
          ' Z" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="1.8"/>'
        : '<path d="M ' +
          (x + 8) +
          " " +
          (y + 2) +
          " Q " +
          (x + w * 0.58) +
          " " +
          (y + 2) +
          " " +
          (x + w - 2) +
          " " +
          (y + h / 2) +
          " Q " +
          (x + w * 0.58) +
          " " +
          (y + h - 2) +
          " " +
          (x + 8) +
          " " +
          (y + h - 2) +
          " Q " +
          (x + w * 0.32) +
          " " +
          (y + h / 2) +
          " " +
          (x + 8) +
          " " +
          (y + 2) +
          ' Z" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="1.8"/>';
    return (
      body +
      '<circle cx="' +
      (x + w - 3) +
      '" cy="' +
      (y + h / 2) +
      '" r="3.2" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.4"/>' +
      '<text x="' +
      (x + w * 0.42) +
      '" y="' +
      (y + h / 2) +
      '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Sans,sans-serif" font-weight="650">' +
      label +
      "</text>"
    );
  }
  if (c.typeId === "C-OR" || c.typeId === "C-XOR" || c.typeId === "C-XNOR") {
    const extra =
      c.typeId === "C-XOR" || c.typeId === "C-XNOR"
        ? '<path d="M ' +
          (x + 1) +
          " " +
          (y + 3) +
          " Q " +
          (x + w * 0.22) +
          " " +
          (y + h / 2) +
          " " +
          (x + 1) +
          " " +
          (y + h - 3) +
          '" fill="none" stroke="' +
          stroke +
          '" stroke-width="1.6"/>'
        : "";
    return (
      extra +
      '<path d="M ' +
      (x + 8) +
      " " +
      (y + 2) +
      " Q " +
      (x + w * 0.58) +
      " " +
      (y + 2) +
      " " +
      (x + w - 2) +
      " " +
      (y + h / 2) +
      " Q " +
      (x + w * 0.58) +
      " " +
      (y + h - 2) +
      " " +
      (x + 8) +
      " " +
      (y + h - 2) +
      " Q " +
      (x + w * 0.32) +
      " " +
      (y + h / 2) +
      " " +
      (x + 8) +
      " " +
      (y + 2) +
      ' Z" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.8"/>' +
      '<text x="' +
      (x + w * 0.48) +
      '" y="' +
      (y + h / 2) +
      '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Sans,sans-serif" font-weight="650">' +
      label +
      "</text>"
    );
  }
  if (c.typeId === "C-LED") {
    const on = c.value === "1";
    const ledFill = on ? "#2dd4bf" : "#1a2230";
    return (
      '<circle cx="' +
      (x + w / 2) +
      '" cy="' +
      (y + h / 2) +
      '" r="' +
      Math.min(w, h) * 0.38 +
      '" fill="' +
      ledFill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.7"/>'
    );
  }
  if (
    c.typeId === "C-DFF" ||
    c.typeId === "C-TFF" ||
    c.typeId === "C-JKFF" ||
    c.typeId === "C-LATCH"
  ) {
    const latch = c.typeId === "C-LATCH";
    const kind = latch ? "D" : c.typeId === "C-TFF" ? "T" : c.typeId === "C-JKFF" ? "JK" : "D";
    const wedgeY = y + h * (c.typeId === "C-JKFF" ? 0.75 : 0.7);
    const half = h * 0.1;
    return (
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="6" fill="' +
      fill +
      '" stroke="' +
      stroke +
      '" stroke-width="1.8"' +
      (latch ? ' stroke-dasharray="5 3"' : "") +
      "/>" +
      (latch
        ? ""
        : '<path d="M ' +
          (x + 1) +
          " " +
          (wedgeY - half) +
          " L " +
          (x + 8) +
          " " +
          wedgeY +
          " L " +
          (x + 1) +
          " " +
          (wedgeY + half) +
          '" fill="none" stroke="' +
          stroke +
          '" stroke-width="1.5"/>') +
      '<text x="' +
      (x + w / 2) +
      '" y="' +
      (y + h / 2) +
      '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Sans,sans-serif" font-weight="650">' +
      (c.label ? esc(c.label) : kind) +
      "</text>"
    );
  }
  if (c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT") {
    const r = 8;
    const body =
      c.typeId === "C-INPUT"
        ? '<path d="M ' +
          (x + w) +
          " " +
          y +
          " L " +
          (x + r) +
          " " +
          y +
          " Q " +
          x +
          " " +
          y +
          " " +
          x +
          " " +
          (y + r) +
          " L " +
          x +
          " " +
          (y + h - r) +
          " Q " +
          x +
          " " +
          (y + h) +
          " " +
          (x + r) +
          " " +
          (y + h) +
          " L " +
          (x + w) +
          " " +
          (y + h) +
          ' Z" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="1.8"/>'
        : '<path d="M ' +
          (x + 2) +
          " " +
          (y + 2) +
          " L " +
          (x + w - 9) +
          " " +
          (y + 2) +
          " L " +
          (x + w - 2) +
          " " +
          (y + h / 2) +
          " L " +
          (x + w - 9) +
          " " +
          (y + h - 2) +
          " L " +
          (x + 2) +
          " " +
          (y + h - 2) +
          ' Z" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="1.8"/>';
    return (
      body +
      '<text x="' +
      (x + w * 0.42) +
      '" y="' +
      (y + h / 2) +
      '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Mono,monospace" font-weight="750">' +
      esc(String(c.value ?? label)) +
      "</text>"
    );
  }
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="8" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="1.8"/>' +
    '<text x="' +
    (x + w / 2) +
    '" y="' +
    (y + h / 2) +
    '" text-anchor="middle" dominant-baseline="middle" fill="#e8ecf4" font-size="11" font-family="IBM Plex Sans,sans-serif" font-weight="650">' +
    label +
    "</text>"
  );
}

export function sceneToSvg(scene: Scene, _opts?: unknown): string {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const c of scene.components) {
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x + c.width);
    maxY = Math.max(maxY, c.y + c.height);
  }
  for (const w of scene.wires) {
    for (const p of w.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }
  for (const junction of scene.junctions ?? []) {
    minX = Math.min(minX, junction.x);
    minY = Math.min(minY, junction.y);
    maxX = Math.max(maxX, junction.x);
    maxY = Math.max(maxY, junction.y);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 400;
    maxY = 300;
  }
  const pad = 24;
  minX -= pad;
  minY -= pad;
  maxX += pad;
  maxY += pad;
  const width = Math.max(120, maxX - minX);
  const height = Math.max(120, maxY - minY);

  const wires = scene.wires
    .map((w) => {
      const d = w.points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      const col = w.value === "1" ? "#3dd68c" : w.value === "0" ? "#5b6478" : "#7b8fb5";
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    })
    .join("");

  const comps = scene.components.map(compSvg).join("");
  const junctions = (scene.junctions ?? [])
    .map(
      (junction) =>
        `<circle cx="${junction.x}" cy="${junction.y}" r="4" fill="#3dd68c" stroke="#0b0e14" stroke-width="1.25"/>`,
    )
    .join("");
  const pins = scene.components
    .flatMap((c) => c.pins ?? [])
    .map((p) => {
      const col = p.value === "1" ? "#3dd68c" : p.value === "0" ? "#64708a" : "#3dd68c";
      return `<circle cx="${p.x}" cy="${p.y}" r="3.1" fill="${col}"/>`;
    })
    .join("");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}" fill="none">`,
    `<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="#0b0e14"/>`,
    wires,
    junctions,
    comps,
    pins,
    `</svg>`,
    "",
  ].join("\n");
}
