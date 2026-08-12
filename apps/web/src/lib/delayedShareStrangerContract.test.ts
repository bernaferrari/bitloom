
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

describe("delayed retrieval + share stranger path", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("home delayed link and debug-ready path", () => {

    markCertFinishedForDelay();
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(delayedReadyOrDebug()).toBe(true);
    expect(["cooldown", "ready"]).toContain(delayedStatus());

  });

});
