import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import {
  markStageForPathDelay,
  pathDelayedReady,
  markPathDelayedComplete,
  loadPathDelayed,
} from "./delayedRetrieval";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("path delayed retrieval i18n + wiring", () => {
  it("studio CTA localizes and path delay unlocks after stage mark + debug", () => {
    expect(app).toMatch(/data-path-delayed/);
    expect(app).toMatch(/rail\.pathDelayedReady/);
    expect(app).toMatch(/markStageForPathDelay/);
    expect(app).toMatch(/pathDelayedReady\(/);
    expect(app).toMatch(/\/quiz\?mode=path/);
    expect(app).not.toMatch(/Path transfer ready —/);
    expect(t("rail.pathDelayedReady", "pt-BR")).toMatch(/path|Transfer|MIT|estágio/i);

    localStorage.removeItem("circuit-studio.delayed.path.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
    expect(pathDelayedReady()).toBe(false);
    markStageForPathDelay("boolean");
    expect(loadPathDelayed().stageId).toBe("boolean");
    expect(pathDelayedReady()).toBe(false);
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(pathDelayedReady()).toBe(true);
    markPathDelayedComplete();
    expect(pathDelayedReady()).toBe(false);
  });
});
