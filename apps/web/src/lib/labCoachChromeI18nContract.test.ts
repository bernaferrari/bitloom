import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach chrome i18n", () => {
  it("titles and takeaways go through localizeCoachFace", () => {

    expect(localizeCoachFace("Majority", "pt-BR")).toMatch(/Maioria/i);
    expect(localizeCoachFace("Levels", "pt-BR")).toMatch(/Níveis|Niveis/i);

  });
});
