import { describe, expect, it } from "vitest";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.iso26262_fmeda",
  "path.qspi_ospi_flash",
  "path.i3c_can_fd",
  "path.jesd204_cpri",
  "path.tsn_ptp_synce",
  "path.macsec_ipsec_tls",
  "path.dma_mailbox_ipc",
  "path.k_induction_ic3",
  "path.abc_aig_yosys",
  "path.openroad_openlane",
  "path.sky130_gf180_pdk",
  "path.lef_def_gds",
  "path.primetime_tempus_sta",
  "path.voltus_redhawk_power",
  "path.flexray_lin_bus",
  "path.sgx_tdx_cca",
] as const;

describe("automotive/open-tooling path depth", () => {
  it("items grade; catalog names ISO26262/OpenROAD/Yosys; domains rise", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    expect(new Set(draw.map((i) => i.domainId)).size).toBeGreaterThanOrEqual(4);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /ISO 26262|FMEDA|QSPI|OSPI|I3C|CAN-FD|FlexRay|LIN|JESD204|CPRI|TSN|PTP|SyncE|MACsec|IPsec|TLS|DMA|mailbox|k-induction|IC3|ABC|Yosys|OpenROAD|OpenLane|SKY130|GF180|LEF\/DEF|PrimeTime|Tempus|Voltus|RedHawk/i,
    );
    expect(cat.toLowerCase()).toMatch(/cover propert/);

    const sample = pathQuizItemByBankId("path.openroad_openlane");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "OpenROAD/OpenLane cover RTL-to-GDS stages; the PDK must still provide liberty and LEF views",
      ).ok,
    ).toBe(true);
  });
});
