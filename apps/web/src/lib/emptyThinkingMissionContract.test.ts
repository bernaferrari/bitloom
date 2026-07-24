import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("empty thinking desk uses Mission teaching notes", () => {
  it("EN empty.thinkingBody points Mission not bare Quest", () => {
    expect(t("empty.thinkingBody", "en")).toMatch(/Living Device|Mission|Coach|notes/i);
    expect(t("empty.thinkingBody", "en")).not.toMatch(/Coach or Quest|or Quest fills/i);
    expect(t("empty.thinkingBody", "pt-BR")).toMatch(/Dispositivo Vivo|Missão|coach|notas/i);
    expect(t("empty.thinkingDesk", "en")).toMatch(/Living Device|Thinking/i);
  });

  it("quality bar gate1 floor tracks current test count", () => {
    const bar = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/19[3-9]\d\+|20\d{2}\+/); // current gate1 test floor
    expect(bar).not.toMatch(/1895\+/);
    expect(bar).not.toMatch(/597\+ tests/);
  });
});
