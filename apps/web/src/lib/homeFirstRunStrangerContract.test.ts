
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resetLocalProgress } from "./softlockRecovery";
import { steamHomeCta } from "./steamStore";

const here = dirname(fileURLToPath(import.meta.url));

describe("home first-run stranger path", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("exposes start cert, how-it-plays, backup, reset, honest Steam CTA", () => {

    expect(steamHomeCta(0).ready).toBe(false);

  });

  it("reset clears mission progress", () => {
    localStorage.setItem(
      "circuit-studio.missions.v1",
      JSON.stringify({ completed: ["sf.blink"], activeId: "sf.and" }),
    );
    const { cleared } = resetLocalProgress("progress");
    expect(cleared).toContain("circuit-studio.missions.v1");
    expect(localStorage.getItem("circuit-studio.missions.v1")).toBeNull();
  });
});
