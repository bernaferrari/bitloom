
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCircXml, sanitizeCircXml } from "@signal-foundry/logisim-compat";

const here = dirname(fileURLToPath(import.meta.url));

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <circuit name="main">
    <wire from="(10,10)" to="(80,10)"/>
    <comp lib="0" loc="(10,10)" name="Pin"/>
    <comp lib="0" loc="(80,10)" name="NOT Gate"/>
    <comp lib="0" loc="(40,40)" name="AND Gate"/>
    <custom-foo bar="1"/>
  </circuit>
</project>`;

describe("Logisim import stranger surface", () => {

  it("parse maps placeables and rejects XXE", () => {
    expect(() =>
      sanitizeCircXml(`<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><project/>`),
    ).toThrow();
    const report = parseCircXml(SAMPLE);
    expect(report.ok).toBe(true);
    expect(report.placeables).toBeDefined();
    if (typeof DOMParser !== "undefined") {
      expect(report.placeables.some((p) => p.typeId === "C-NOT")).toBe(true);
      expect(report.placeables.some((p) => p.typeId === "C-AND")).toBe(true);
      expect(report.placeables.some((p) => p.kind === "wire")).toBe(true);
      expect(report.items.some((i) => i.classification === "unsupported" || i.classification === "opaque_preserved")).toBe(true);
    }
  });
});
