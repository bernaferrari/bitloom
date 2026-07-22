
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("share/export stranger surface", () => {
  it("exposes PNG SVG Git VHDL and local-first honesty", () => {
    expect(share).toMatch(/data-share-card/);
    expect(share).toMatch(/data-share-export-png/);
    expect(share).toMatch(/data-share-export-svg/);
    expect(share).toMatch(/data-share-export-git/);
    expect(share).toMatch(/data-share-export-vhdl/);
    expect(share).toMatch(/data-share-copy-card/);
    expect(share).toMatch(/data-share-offline-hint/);
    expect(share).toMatch(/No cloud gallery yet|Local-first|share\.localFirst/);
    expect(app).toMatch(/onExportSvg=\{exportSvg\}/);
    expect(app).toMatch(/function exportSvg/);
    expect(app).toMatch(/data-offline-studio/);
  });
});
