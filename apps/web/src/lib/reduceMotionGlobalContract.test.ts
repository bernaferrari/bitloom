import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyReduceMotion,
  persistReduceMotion,
  readReduceMotion,
  REDUCE_MOTION_KEY,
} from "./reduceMotion";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const root = readFileSync(join(here, "../App.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");
const rm = readFileSync(join(here, "./reduceMotion.ts"), "utf8");

describe("reduce-motion master switch is global", () => {
  it("applies on documentElement for Home + Studio; CSS kills large transitions", () => {
    expect(REDUCE_MOTION_KEY).toBe("circuit-studio.reduceMotion");
    expect(rm).toMatch(/dataset\.reduceMotion/);
    expect(app).toMatch(/readReduceMotion|persistReduceMotion|applyReduceMotion/);
    expect(app).toMatch(/data-settings-reduce-motion|data-reduce-motion/);
    expect(root).toMatch(/applyReduceMotion|readReduceMotion/);
    expect(css).toMatch(/html\[data-reduce-motion="true"\]/);
    expect(css).toMatch(/transition-duration:\s*0\.01ms/);
    expect(t("settings.reduceMotion", "en")).toMatch(/Reduce motion|Living Device|transition/i);
    expect(t("settings.reduceMotion", "pt-BR")).toMatch(/movimento|Dispositivo Vivo|transiç/i);
    expect(readReduceMotion(() => "1")).toBe(true);
    expect(readReduceMotion(() => "0")).toBe(false);
    expect(() => applyReduceMotion(true)).not.toThrow();
    expect(() => persistReduceMotion(false)).not.toThrow();
  });
});
