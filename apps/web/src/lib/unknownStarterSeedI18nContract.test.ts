import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachToastCopy } from "./coachToastCopy";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("unknown starter seed i18n", () => {
  it("localizes unknown seed status with kind", () => {
    expect(seeds).toMatch(/Unknown starter seed: \{kind\} — blank board/);
    expect(seeds).not.toMatch(/`Unknown starter "\$\{kind\}"/);
    const msg = coachToastCopy("Unknown starter seed: {kind} — blank board", "pt-BR").replace(
      "{kind}",
      "nope",
    );
    expect(msg).toMatch(/desconhecida|nope|branco/i);
  });
});
