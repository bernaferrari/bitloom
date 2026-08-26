import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { scaleRungCopy } from "./scaleCopy";

describe("offline/hold/CMOS + scale throughput PT", () => {
  it("glosses remaining identity chrome", () => {
    expect(t("banner.offlineAria", "pt-BR")).toMatch(/offline|conexão|conexao/i);
    expect(t("banner.offlineAria", "pt-BR")).not.toBe("Offline");
    expect(t("coach.hold00", "pt-BR")).toMatch(/hold|segurar/i);
    expect(t("coach.hold00", "pt-BR")).not.toBe("Hold 00");
    expect(t("volt.specCmos5", "pt-BR")).toMatch(/CMOS 5V/);
    expect(t("volt.specCmos5", "pt-BR")).not.toBe("CMOS 5V");
    const accelerator = scaleRungCopy("accelerator", "pt-BR", {
      title: "Accelerator",
      fantasy: "x",
      efficiencyLabel: "Throughput · occupancy",
    });
    const machine = scaleRungCopy("machine", "pt-BR", {
      title: "Machine",
      fantasy: "x",
      efficiencyLabel: "Miss · interconnect",
    });
    const soc = scaleRungCopy("soc", "pt-BR", {
      title: "SoC",
      fantasy: "x",
      efficiencyLabel: "Bandwidth · latency",
    });
    expect(accelerator.efficiencyLabel).toMatch(/Throughput \(vazão\)|vazão|vazao/);
    expect(accelerator.efficiencyLabel).not.toBe("Throughput · occupancy");
    expect(machine.efficiencyLabel).toMatch(/interconnect \(interconexão\)|interconexão/);
    expect(soc.efficiencyLabel).toMatch(/Bandwidth \(largura de banda\)|largura de banda/);
  });
});
