import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CMD_KEYS = [
  "cmd.home",
  "cmd.new",
  "cmd.analytics",
  "cmd.toolMove",
  "cmd.toolPlace",
  "cmd.toolWire",
  "cmd.runSim",
  "cmd.debug",
  "cmd.share",
  "cmd.noResults",
] as const;

describe("command palette i18n", () => {
  it("App uses t(cmd.*) labels and shell chrome keys; catalogs define EN+pt-BR", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

  });
});
