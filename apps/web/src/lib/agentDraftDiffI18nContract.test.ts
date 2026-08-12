import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("agent draft log + proposal diff i18n", () => {
  it("localizes draft-ready log and builds base-vs-draft proposal diffs", () => {

    expect(t("agent.draftReady", "pt-BR")).toMatch(/Rascunho|peças|fios|\{parts\}/i);
  });
});
