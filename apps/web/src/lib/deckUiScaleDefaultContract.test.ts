import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readUiScale, UI_SCALE_KEY } from "./uiScale";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const root = readFileSync(join(here, "../App.tsx"), "utf8");
const scaleSrc = readFileSync(join(here, "./uiScale.ts"), "utf8");

describe("deck UI scale first-run default", () => {
  it("defaults uiScale to 130 on Deck when unset", () => {
    expect(app).toMatch(/defaultDeckMode\(\)/);
    expect(app).toMatch(/readUiScale/);
    expect(app).toMatch(/applyUiScale/);
    expect(scaleSrc).toMatch(/circuit-studio\.uiScale/);
    expect(root).toMatch(/readUiScale|applyUiScale/);
    expect(UI_SCALE_KEY).toBe("circuit-studio.uiScale");
    expect(readUiScale(() => null, true)).toBe("130");
    expect(readUiScale(() => null, false)).toBe("100");
  });
});
