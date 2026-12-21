import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// Build the playtest icon with macOS tools, keeping the web SVG as the source of truth.
export function machineIcon() {
  const output = resolve(import.meta.dirname, "../out/machine-icons");
  const iconset = resolve(output, "Logigood.iconset");
  const icon = resolve(output, "Logigood.icns");
  mkdirSync(iconset, { recursive: true });

  const mark = readFileSync(resolve(import.meta.dirname, "../../forge/public/icon.svg"), "utf8");
  const source = resolve(output, "Logigood.svg");
  // Leave the transparent margin used by macOS Dock icons.
  writeFileSync(
    source,
    mark.replace('viewBox="0 0 32 32"', 'viewBox="-4 -4 40 40" width="1024" height="1024"'),
  );
  for (const points of [16, 32, 128, 256, 512]) {
    for (const scale of [1, 2]) {
      const pixels = String(points * scale);
      const name = "icon_" + points + "x" + points + (scale === 2 ? "@2x" : "") + ".png";
      execFileSync("/usr/bin/sips", [
        "-s",
        "format",
        "png",
        "-z",
        pixels,
        pixels,
        source,
        "--out",
        resolve(iconset, name),
      ]);
    }
  }
  execFileSync("/usr/bin/iconutil", ["-c", "icns", iconset, "-o", icon]);
  return icon;
}
