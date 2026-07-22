import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("status mission titles localized", () => {
  it("uses missionCopy for status {title} slots", () => {
    expect(app).toMatch(/from "\.\.\/lib\/missionCopy"/);
    expect(app).toMatch(/missionCopy\(m\.id, localeId\(\), m\)\.title \|\| m\.title/);
    // raw m.title in status.replace title should be gone
    const raw = [...app.matchAll(/setStatus\([^;]{0,200}\.replace\("\{title\}", m\.title\)/g)];
    expect(raw.length).toBe(0);
  });
});
