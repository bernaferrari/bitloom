import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { markStageForPathDelay, pathDelayedReady, markPathDelayedComplete } from "./delayedRetrieval";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home path delayed CTA", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.delayed.path.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });

  it("wires path delayed open on Home and localizes labels", () => {
    expect(home).toMatch(/data-home-path-delayed/);
    expect(home).toMatch(/pathDelayedReady/);
    expect(home).toMatch(/markPathDelayedComplete/);
    expect(home).toMatch(/\/quiz\?mode=path/);
    expect(home).toMatch(/home\.pathDelayed/);
    expect(t("home.pathDelayed", "pt-BR")).toMatch(/path|Transfer|atrasad/i);
    markStageForPathDelay("boolean");
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(pathDelayedReady()).toBe(true);
    markPathDelayedComplete();
    expect(pathDelayedReady()).toBe(false);
  });
});
