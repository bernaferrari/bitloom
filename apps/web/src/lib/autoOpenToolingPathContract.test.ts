import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.computer_org).toBeGreaterThanOrEqual(96);
    expect(counts.interconnect).toBeGreaterThanOrEqual(76);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(51);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(54);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(55);
    expect(counts.cmos).toBeGreaterThanOrEqual(64);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(64);
    expect(counts.fsm).toBeGreaterThanOrEqual(54);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(85);
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/ISO 26262|FMEDA|QSPI|OSPI|I3C|CAN-FD|FlexRay|LIN|JESD204|CPRI|TSN|PTP|SyncE|MACsec|IPsec|TLS|DMA|mailbox|k-induction|IC3|ABC|Yosys|OpenROAD|OpenLane|SKY130|GF180|LEF\/DEF|PrimeTime|Tempus|Voltus|RedHawk/i);
    expect(cat.toLowerCase()).toMatch(/cover propert/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/ISO 26262|OpenROAD|Yosys|SKY130|FMEDA|TSN|QSPI/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 20, 40, 60, 80, 120, 160, 200, 240, 300, 360, 420, 480, 540, 600]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.openroad_openlane");
      if (sample) break;
    }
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
