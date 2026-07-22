import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("wire name prompt i18n", () => {
  it("uses prompt.wireName instead of bare English", () => {
    expect(app).toMatch(/prompt\.wireName/);
    expect(app).not.toMatch(/window\.prompt\(\s*"Wire \/ net name"/);
    expect(t("prompt.wireName", "en")).toMatch(/Wire|net/i);
    expect(t("prompt.wireName", "pt-BR")).toMatch(/fio|net|Nome/i);
    expect(t("prompt.wireName", "pt-BR")).not.toBe(t("prompt.wireName", "en"));
  });
});
