import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("settings tips cross-link Support FAQ", () => {
  it("softlock/backup blurbs and crash FAQ stay EN+pt-BR", () => {
    for (const key of ["settings.softlockTipBlurb", "settings.backupTipBlurb"] as const) {
      expect(t(key, "en")).toMatch(/Support FAQ/i);
      expect(t(key, "pt-BR")).toMatch(/Suporte/i);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
    }
    const crash = supportFaqItems("en").find((x) => x.id === "crash");
    const crashPt = supportFaqItems("pt-BR").find((x) => x.id === "crash");
    expect(crash?.a).toMatch(/crashes\.jsonl|Retry|backup/i);
    expect(crashPt?.q).not.toBe(crash?.q);
    expect(supportFaqItems("en").map((x) => x.id)).toContain("crash");
  });
});
