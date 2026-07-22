import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const scale = readFileSync(join(here, "scaleCopy.ts"), "utf8");

describe("offline/hold/CMOS + scale throughput PT", () => {
  it("glosses remaining identity chrome", () => {
    expect(t("banner.offlineAria", "pt-BR")).toMatch(/offline|conexão|conexao/i);
    expect(t("banner.offlineAria", "pt-BR")).not.toBe("Offline");
    expect(t("coach.hold00", "pt-BR")).toMatch(/hold|segurar/i);
    expect(t("coach.hold00", "pt-BR")).not.toBe("Hold 00");
    expect(t("volt.specCmos5", "pt-BR")).toMatch(/CMOS 5V/);
    expect(t("volt.specCmos5", "pt-BR")).not.toBe("CMOS 5V");
    expect(scale).toMatch(/Throughput \(vazão\)|vazão|vazao/);
    expect(scale).not.toMatch(/"Throughput · ocupação"/);
    expect(scale).toMatch(/interconnect \(interconexão\)|interconexão/);
    expect(scale).toMatch(/Bandwidth \(largura de banda\)|largura de banda/);
  });
});
