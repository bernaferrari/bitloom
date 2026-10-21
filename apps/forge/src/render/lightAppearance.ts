export interface LightAppearance {
  state: "low" | "high" | "unknown";
  text: "0" | "1" | "X";
  lens: string;
  ink: string;
}

const GRAPHITE = "#1b2130";
const MUTED_INK = "#a3abbe";
const DARK_INK = "#05060a";
const LIGHT_INK = "#ffffff";
const UNKNOWN = "#f5a524";

function luminance(color: string): number | undefined {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color);
  if (!match) return;
  const hex = match[1]!.length === 3 ? match[1]!.split("").map((digit) => digit + digit).join("") : match[1]!;
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return channel(0) * 0.2126 + channel(2) * 0.7152 + channel(4) * 0.0722;
}

const DARK_LUMINANCE = luminance(DARK_INK)!;
const LIGHT_LUMINANCE = luminance(LIGHT_INK)!;

/** One logical indicator state, shared by the schematic and spatial instruments. */
export function lightAppearance(signal: { v: number; u: number } | undefined, color = "#34f5a0"): LightAppearance {
  if (signal?.u) return { state: "unknown", text: "X", lens: UNKNOWN, ink: DARK_INK };
  if (signal?.v !== 1) return { state: "low", text: "0", lens: GRAPHITE, ink: MUTED_INK };
  const light = luminance(color);
  // The colour control stores hex. Keep imported CSS colours intact, too.
  const darkContrast = light === undefined ? Infinity : (light + 0.05) / (DARK_LUMINANCE + 0.05);
  const lightContrast = light === undefined ? 0 : (LIGHT_LUMINANCE + 0.05) / (light + 0.05);
  const ink = darkContrast >= lightContrast ? DARK_INK : LIGHT_INK;
  return { state: "high", text: "1", lens: color, ink };
}
