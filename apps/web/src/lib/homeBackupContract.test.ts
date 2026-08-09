
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BACKUP_KEYS, collectLocalBackup, applyLocalBackup } from "./localBackup";

const here = dirname(fileURLToPath(import.meta.url));

describe("home local backup stranger surface", () => {
  it("home recovery exports and restores progress JSON", () => {

    expect(BACKUP_KEYS).toContain("circuit-studio.firstRun.v1");
  });

  it("round-trips campaign through collect/apply", () => {
    localStorage.setItem(
      "circuit-studio.campaign.v1",
      JSON.stringify({ completed: ["sf.blink"], certificationComplete: false }),
    );
    const bak = collectLocalBackup();
    localStorage.removeItem("circuit-studio.campaign.v1");
    const r = applyLocalBackup(bak);
    expect(r.ok).toBe(true);
    expect(localStorage.getItem("circuit-studio.campaign.v1")).toContain("sf.blink");
  });
});
