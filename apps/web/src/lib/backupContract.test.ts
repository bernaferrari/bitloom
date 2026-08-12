
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BACKUP_KEYS } from "./localBackup";

const here = dirname(fileURLToPath(import.meta.url));

const modSrc = readFileSync(join(here, "localBackup.ts"), "utf8");

describe("local backup Steam progress safety", () => {
  it("export/import wired through localBackup module", () => {

    expect(BACKUP_KEYS).toEqual(
      expect.arrayContaining([
        "circuit-studio.missions.v1",
        "circuit-studio.playtime.v1",
        "circuit-studio.exam.v1",
      ]),
    );
    expect(modSrc).toMatch(/version: 2/);
  });

  it("import restore path exists for machine switch", () => {

    expect(modSrc).toMatch(/session:circuit-studio\.coreLab/);
  });
});
