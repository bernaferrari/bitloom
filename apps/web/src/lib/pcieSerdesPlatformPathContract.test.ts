import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.pcie_tlp_dllp",
  "path.axis_stream_backpressure",
  "path.voq_cut_through",
  "path.ffe_dfe_ctle",
  "path.rs_fec_ethernet",
  "path.rdma_roce_tso",
  "path.nvme_sq_cq",
  "path.virtio_sr_iov",
  "path.smmu_gic_msix",
  "path.release_acquire_seqcst",
  "path.uop_cache_lsd",
  "path.branch_fusion_stack_engine",
  "path.write_combining_lfb",
  "path.flit_credit_state",
  "path.crc32_fcs_poly",
  "path.checksum_offload_fold",
] as const;

describe("PCIe/SerDes/platform path depth + catalog tokens", () => {
  it("items grade; shared catalog names PCIe/EQ/NVMe/virtio; thin domains rise", () => {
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
    expect(counts.interconnect).toBeGreaterThanOrEqual(64);
    expect(counts.computer_org).toBeGreaterThanOrEqual(83);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(80);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(66);
    expect(counts.fsm).toBeGreaterThanOrEqual(46);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(46);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(48);
    // keep micro from totally dominating boolean forever
    expect(counts.microarchitecture / counts.boolean_algebra).toBeLessThan(2.0);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/PCIe TLP|AXIS|VOQ|FFE\/DFE\/CTLE|PAM4|RS-FEC|RDMA\/RoCE|NVMe|virtio|SR-IOV|SMMU|GIC|MSI-X|release\/acquire|uop cache|branch fusion|write-combining/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/PCIe|AXIS|VOQ|FFE|PAM4|RS-FEC|RDMA|NVMe|virtio|SR-IOV|SMMU|GIC|MSI-X|release\/acquire|uop cache|branch fusion/i);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/PCIe TLP|AXIS|VOQ|FFE\/DFE|RS-FEC|RDMA|NVMe|virtio|SMMU|uop cache/i);

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/import \{[^}]*\bShow\b[^}]*\} from "solid-js"/);
    expect(home).toMatch(/data-home-support-gate2-catalog/);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 15, 30, 45, 60, 90, 120, 150, 180, 225, 270, 315, 360, 405, 450]) {
      sample = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.axis_stream_backpressure");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "AXIS tValid/tReady handshake applies backpressure without dropping beats; tLast marks the final beat",
      ).ok,
    ).toBe(true);
  });
});
