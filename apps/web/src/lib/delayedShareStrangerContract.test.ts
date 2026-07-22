
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  delayedReadyOrDebug,
  delayedStatus,
  markCertFinishedForDelay,
} from "./delayedRetrieval";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("delayed retrieval + share stranger path", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("home delayed link and debug-ready path", () => {
    expect(home).toMatch(/data-home-delayed/);
    expect(home).toMatch(/data-home-delayed-status/);
    expect(home).toMatch(/quiz\?mode=delayed/);
    markCertFinishedForDelay();
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(delayedReadyOrDebug()).toBe(true);
    expect(["cooldown", "ready"]).toContain(delayedStatus());
    expect(assess).toMatch(/mode.*delayed|delayed/);
  });

  it("share tab exports are local-first and wired", () => {
    expect(share).toMatch(/data-share-card/);
    expect(share).toMatch(/data-share-export-png/);
    expect(share).toMatch(/data-share-export-svg/);
    expect(share).toMatch(/data-share-export-git/);
    expect(share).toMatch(/data-share-export-vhdl/);
    expect(share).toMatch(/data-share-copy-card/);
    expect(share).toMatch(/Local-first|share\.localFirst/);
    expect(app).toMatch(/inspectorTab\(\) === "share"/);
    expect(app).toMatch(/<ShareCard/);
    expect(app).toMatch(/\["share", "tab\.share"\]/);
  });
});
