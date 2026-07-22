import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("Support FAQ depot + home tips stay linked", () => {
  it("EN/pt-BR FAQ markdown and home tips point at in-app Support", () => {
    const en = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
    const pt = readFileSync(join(root, "apps/desktop/steam/SUPPORT_FAQ.pt-BR.md"), "utf8");
    expect(en).toMatch(/Also in-app|in-app/i);
    expect(en).toMatch(/Settings → Support|Support/i);
    expect(pt).toMatch(/Início/);
    expect(pt).toMatch(/Ajustes|Suporte/);
    expect(t("home.crashTip", "en")).toMatch(/Support FAQ/i);
    expect(t("home.loopTipBlurb", "en")).toMatch(/Support FAQ/i);
    expect(t("home.crashTip", "pt-BR")).toMatch(/Suporte/i);
    expect(t("home.loopTipBlurb", "pt-BR")).toMatch(/Suporte/i);
  });
});
