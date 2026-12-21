import { mixHex } from "../render/PartBody";
import { MACHINE_FINISH, MACHINE_SIGNAL, PAL, resetDecals } from "./tokens3d";

/*
 * 3D follows the app theme (DESIGN-SYSTEM.md, Direction: Precision). Every colour comes from the
 * src/theme.css tokens on <html>; a few surfaces that have no 2D counterpart (the desk under the
 * slab, the slab's edge, part sides) are derived from those tokens so one token edit moves 2D and 3D
 * together. Reading happens once per theme change, never per frame.
 */

export type ThemeName = "light" | "dark";

/** Lighting and finish numbers that differ between the light bench and the night bench. */
export interface Stage3D {
  name: ThemeName;
  /** Sky / ground of the hemisphere light, and its intensity. */
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  /** The key light (casts the contact shadows) and a cool fill from the opposite side. */
  sunColor: string;
  sun: number;
  rimColor: string;
  rim: number;
  environment: number;
  /** Contact shadow strength and tint on the desk / slab. */
  shadow: number;
  shadowColor: string;
  /** How strongly a 1 lights its own cable (0 = paint only). */
  signalGlow: number;
  /** A lit LED's emissive strength. */
  ledGlow: number;
}

const LIGHT_STAGE: Stage3D = {
  name: "light",
  hemiSky: "#ffffff",
  hemiGround: "#bdc9ef",
  hemi: 1.15,
  sunColor: "#f6f9ff",
  sun: 2.25,
  rimColor: "#eef3ff",
  rim: 0.58,
  environment: 0.3,
  shadow: 0.16,
  shadowColor: "#243056",
  signalGlow: 0,
  ledGlow: 0.9,
};

/** Night bench: calm, cool and low, one soft key light, parts edge-lit like Shapez 2 at night. */
const DARK_STAGE: Stage3D = {
  name: "dark",
  hemiSky: "#b9c6e4",
  hemiGround: "#0a0d14",
  hemi: 0.62,
  sunColor: "#e9eeff",
  sun: 1.05,
  rimColor: "#8fa6ff",
  rim: 0.55,
  environment: 0.22,
  shadow: 0.42,
  shadowColor: "#000000",
  signalGlow: 0.85,
  ledGlow: 1.6,
};

export const STAGE: Stage3D = { ...LIGHT_STAGE };

/** Shared uniform: conductor shaders read it, so a theme switch never recompiles a program. */
export const SIGNAL_GLOW = { value: 0 };

let probe: CanvasRenderingContext2D | null | undefined;
/** Any CSS colour (hex, rgb(), color-mix…) as #rrggbb, or null when it cannot be resolved. */
function toHex(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) return `#${v.slice(1).split("").map((c) => c + c).join("")}`.toLowerCase();
  if (probe === undefined) {
    try {
      probe = document.createElement("canvas").getContext("2d");
    } catch {
      probe = null;
    }
  }
  if (!probe) return null;
  probe.fillStyle = "#000000";
  probe.fillStyle = v;
  const out = String(probe.fillStyle);
  if (/^#[0-9a-f]{6}$/i.test(out)) return out;
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(out);
  if (!m) return null;
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

/** The light palette as shipped in tokens3d (used when a token is missing, e.g. in tests). */
const LIGHT_DEFAULTS = { pal: { ...PAL }, finish: { ...MACHINE_FINISH }, signal: { ...MACHINE_SIGNAL } };

let current: ThemeName = "light";
let key = "";
/** Bumped whenever the resolved palette changes, so every live scene can catch up once. */
let version = 0;
export const themeVersion = () => version;

export const themeName = () => current;

/**
 * Read the tokens and update PAL / MACHINE_FINISH / MACHINE_SIGNAL / STAGE in place.
 * Returns true when anything changed (the caller then rebuilds once).
 */
export function readTheme3D(root: HTMLElement | null = typeof document === "undefined" ? null : document.documentElement): boolean {
  const style = root && typeof getComputedStyle === "function" ? getComputedStyle(root) : null;
  const css = (name: string, fallback: string) => (style ? toHex(style.getPropertyValue(name)) : null) ?? fallback;
  const d = LIGHT_DEFAULTS;
  const canvas = css("--canvas", d.pal.canvas);
  const dark = root?.dataset.theme === "dark" || luminance(canvas) < 0.35;
  const bg = css("--bg", dark ? "#12151c" : "#f4f2ec");
  const panel = css("--panel", dark ? "#1a1e28" : "#ffffff");
  const panel3 = css("--panel-3", dark ? "#272c38" : "#ebe8df");
  const partBg = css("--part-bg", d.pal.partBg);
  const stroke = css("--part-stroke", d.pal.partStroke);
  const gateInk = css("--gate-ink", d.finish.ink);
  const text2 = css("--text-2", d.pal.text2);
  const text3 = css("--text-3", d.pal.text3);
  const lcdBg = css("--lcd-bg", d.pal.lcdBg);

  // Surfaces that exist only in 3D, derived from the page tokens (optional overrides: --board3d-*).
  const slab = css("--board3d-slab", dark ? mixHex(canvas, "#71808c", 0.23) : mixHex(canvas, "#ffffff", 0.6));
  const desk = css("--board3d-desk", dark ? mixHex(bg, "#000000", 0.32) : mixHex(bg, "#5a5241", 0.07));
  // Lit geometry needs more separation than flat UI panels: preserve the shell silhouette
  // against both the inset mechanism and the work surface, even with every signal off.
  const top = css("--board3d-part", dark ? mixHex(panel3, "#c1ccd3", 0.38) : partBg);

  Object.assign(PAL, {
    canvas,
    canvasMid: canvas,
    // Lit from above, the slab reads a touch darker than the flat 2D page: lift the night dots a little.
    gridDot: dark ? mixHex(css("--grid-dot", "#262b37"), text3, 0.18) : css("--grid-dot", d.pal.gridDot),
    partBg,
    partStroke: stroke,
    knob: css("--knob", d.pal.knob),
    btnCap: css("--btn-cap", d.pal.btnCap),
    switchOnBg: css("--switch-on-bg", d.pal.switchOnBg),
    switchOffBg: css("--switch-off-bg", d.pal.switchOffBg),
    ledOff: css("--led-off", d.pal.ledOff),
    bulbOn: css("--bulb-on", d.pal.bulbOn),
    bulbRim: css("--bulb-rim-off", css("--bulb-rim", d.pal.bulbRim)),
    lcdBg,
    lcdInk: css("--lcd-ink", d.pal.lcdInk),
    lcdBus: css("--lcd-bus", d.pal.lcdBus),
    field: css("--board-field", dark ? mixHex(panel3, panel, 0.35) : mixHex(canvas, panel3, 0.45)),
    segOff: css("--seg-off", d.pal.segOff),
    high: css("--sig-high", d.pal.high),
    low: css("--sig-low", d.pal.low),
    bus: css("--sig-bus", d.pal.bus),
    x: css("--sig-x", d.pal.x),
    err: css("--sig-err", d.pal.err),
    highText: css("--sig-high-text", d.pal.highText),
    xText: css("--sig-x-text", d.pal.xText),
    marker: css("--marker-bg", d.pal.marker),
    heat: css("--board-heat", d.pal.heat),
    none: css("--sig-none", d.pal.none),
    text: gateInk,
    text2,
    text3,
    caption: css("--gate-caption", d.pal.caption),
    accent: css("--accent", d.pal.accent),
    accent2: css("--accent", d.pal.accent2),
    pinIn: css("--pin-in", d.pal.pinIn),
    pinOut: css("--pin-out", d.pal.pinOut),
    desk,
    slab,
    slabSide: dark ? mixHex(slab, "#000000", 0.38) : mixHex(canvas, "#50639c", 0.35),
    floorGap: dark ? mixHex(desk, "#000000", 0.2) : d.pal.floorGap,
    floorPlate: dark ? mixHex(slab, "#000000", 0.08) : d.pal.floorPlate,
    floorRivet: dark ? mixHex(slab, "#ffffff", 0.06) : d.pal.floorRivet,
    bed: dark ? mixHex(slab, "#000000", 0.28) : mixHex(slab, "#3a3328", 0.07),
  });
  Object.assign(MACHINE_FINISH, {
    ceramic: top,
    base: dark ? mixHex(top, "#000000", 0.42) : d.finish.base,
    ink: gateInk,
    secondary: dark ? text2 : d.finish.secondary,
    edge: stroke,
    recess: lcdBg,
    package: dark ? mixHex(lcdBg, panel, 0.35) : d.finish.package,
    packageTop: dark ? mixHex(lcdBg, panel, 0.6) : d.finish.packageTop,
    packageInk: dark ? css("--text", "#e7eaf2") : d.finish.packageInk,
    packageSecondary: dark ? text3 : d.finish.packageSecondary,
    packageEdge: dark ? mixHex(text3, lcdBg, 0.35) : "",
  });
  Object.assign(MACHINE_SIGNAL, { high: PAL.high, low: PAL.low, bus: PAL.bus, x: PAL.x });
  Object.assign(STAGE, dark ? DARK_STAGE : LIGHT_STAGE);
  SIGNAL_GLOW.value = STAGE.signalGlow;
  current = dark ? "dark" : "light";
  const next = JSON.stringify([PAL, MACHINE_FINISH]);
  if (next === key) return false;
  key = next;
  version++;
  resetDecals();
  return true;
}

/**
 * Call `onChange` after html[data-theme] (or its class / style) changes and the tokens moved.
 * One observer per caller; returns the disconnect function.
 */
export function watchTheme3D(onChange: () => void, root?: HTMLElement): () => void {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") return () => {};
  let seen = version;
  const observer = new MutationObserver(() => {
    readTheme3D(root);
    if (seen === version) return;
    seen = version;
    onChange();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}
