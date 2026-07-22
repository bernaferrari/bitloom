import { describe, expect, it } from "vitest";
import { pathTopicCopy, pathTopicCoverage } from "./pathCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const picker = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");

describe("path topic chip i18n", () => {
  it("localizes path/ISA topic chips under pt-BR and wires PathPicker", () => {
    expect(pathTopicCopy("code blocks", "pt-BR")).toMatch(/c[oó]digo|bloco/i);
    expect(pathTopicCopy("code blocks", "pt-BR")).not.toBe("code blocks");
    expect(pathTopicCopy("pipeline hazards", "pt-BR")).toMatch(/risco|pipeline/i);
    expect(pathTopicCopy("register file", "pt-BR")).toMatch(/banco|reg/i);
    expect(pathTopicCopy("static transfer", "en")).toBe("static transfer");
    expect(pathTopicCoverage().length).toBeGreaterThan(15);
    expect(picker).toMatch(/pathTopicCopy\(/);
    expect(picker).toMatch(/pathTopicCopy\(topic,\s*localeId\(\)\)/);
    // no bare topic variable render without copy
    expect(picker).not.toMatch(/\{t\}\s*<\/span>/);
  });
});
