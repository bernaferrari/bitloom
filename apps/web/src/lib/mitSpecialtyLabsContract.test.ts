import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { pathQuizItemByBankId } from "./quiz2Bank";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.static-0-hazard",
  "sf.dynamic-hazard",
  "sf.noise-fanout",
  "sf.mealy-moore",
  "sf.priority-encoder",
  "sf.mag-compare",
  "sf.johnson-ring",
  "sf.schmitt-pull",
  "sf.async-fifo",
  "sf.timing-diagram",
  "sf.endian-align",
  "sf.booth-float",
  "sf.debounce-sync",
  "sf.uart-pwm",
  "sf.spi-i2c",
  "sf.lfsr-crc",
  "sf.onehot-encode",
  "sf.barrel-shifter",
  "sf.mmio-trap",
  "sf.cache-write-tlb",
  "sf.microcode-stack",
  "sf.vga-ps2",
  "sf.reset-cdc",
  "sf.sync-fifo-arb",
  "sf.ecc-hamming",
  "sf.hazard-forward",
  "sf.dma-bus",
  "sf.pll-adc",
  "sf.scoreboard-csr",
  "sf.jtag-scan",
  "sf.clock-power-gate",
  "sf.atomics-lrsc",
  "sf.mesi-coherence",
  "sf.noc-router",
  "sf.timer-irq",
  "sf.page-table-walk",
  "sf.muldiv-unit",
  "sf.i2s-audio",
  "sf.axi-lite",
  "sf.qspi-flash",
  "sf.can-ctrl",
  "sf.delay-slot",
  "sf.split-cache",
  "sf.watchdog-por",
  "sf.mipi-csi",
  "sf.usb-device",
  "sf.pcie-link",
  "sf.secure-boot",
  "sf.crypto-aes",
  "sf.iommu-map",
  "sf.fpu-pipe",
  "sf.sd-emmc",
  "sf.hdmi-link",
  "sf.virtio-queue",
  "sf.sha-trng",
  "sf.gpio-pinmux",
  "sf.sg-dma",
  "sf.cxl-link",
  "sf.hbm-stack",
  "sf.ucie-die",
  "sf.i3c-bus",
  "sf.ethernet-mac",
  "sf.dram-ctrl",
  "sf.serdes-cdr",
  "sf.tpm-puf",
  "sf.nvme-queue",
  "sf.linker-elf",
  "sf.hypervisor-vm",
  "sf.frac-pll",
  "sf.formal-bmc",
  "sf.openroad-flow",
  "sf.dvfs-island",
  "sf.sar-dac",
  "sf.rtos-task",
  "sf.yosys-fpga",
  "sf.canfd-lin",
  "sf.gpio-irq",
  "sf.equiv-lec",
  "sf.sta-signoff",
  "sf.k-induction",
  "sf.em-ir-drop",
  "sf.devicetree-zephyr",
  "sf.rust-embedded-rt",
  "sf.atpg-patterns",
  "sf.advanced-packaging",
  "sf.riscv-pmp",
  "sf.sv39-walk",
  "sf.rvv-vector",
  "sf.debug-module",
  "sf.chisel-hdl",
  "sf.raid-levels",
  "sf.sbom-supply",
  "sf.wifi-ble-mac",
  "sf.spectre-fence",
  "sf.rowhammer-trr",
  "sf.btb-ras",
  "sf.cdc-reconverge",
  "sf.mbist-patterns",
  "sf.boundary-scan",
  "sf.ic3-pdr",
  "sf.cxl-mem",
  "sf.tlb-shootdown",
  "sf.lsq-store-fwd",
  "sf.iommu-translate",
  "sf.tee-enclave",
  "sf.amba-chi",
  "sf.microcode-seq",
  "sf.chipkill-ecc",
  "sf.retention-ff",
  "sf.mesi-protocol",
  "sf.directory-coher",
  "sf.noc-qos",
  "sf.tilelink-uh",
  "sf.serdes-eq",
  "sf.link-retry",
  "sf.axi-stream",
  "sf.dll-deskew",
  "sf.apb-bridge",
  "sf.wishbone-classic",
  "sf.flash-ftl",
  "sf.rpmb-auth",
  "sf.store-buffer",
  "sf.fault-inject",
  "sf.ddr5-train",
  "sf.ucie-retimer",
  "sf.branch-predict",
] as const;

describe("MIT specialty labs on Living Device (hazards, buses, Mealy/Moore, predict)", () => {
  it("registers specialty static_cert capsules with Law goals and elective stage unlocks", () => {
    for (const id of SPECIALTY) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold).toBe("blueprint");
      expect(cap!.goal).toMatch(/^Law:/);
      expect(cap!.blurb).toMatch(/^Law:/);
      expect(cap!.goal + cap!.blurb).toMatch(/Living Device/);
      expect(cap!.blueprint?.prompt || "").toMatch(/Living Device|closed-tool/i);
      expect((cap!.blueprint?.keyPhrases || []).length).toBeGreaterThanOrEqual(3);
      expect(cap!.relatedIds?.length ?? 0, id).toBeGreaterThanOrEqual(2);
    }
    expect(SIGNAL_FOUNDRY.find((c) => c.id === "sf.branch-predict")!.goal).toMatch(
      /branch|predict|control-hazard|CPI/i,
    );

    const unlocked = new Set(CURRICULUM_STAGES.flatMap((s) => s.capsuleIds));
    for (const id of SPECIALTY) {
      expect(unlocked.has(id), `stage unlock ${id}`).toBe(true);
    }
    for (const s of CURRICULUM_STAGES) {
      for (const id of SPECIALTY) {
        expect(s.requiredIds.includes(id), `${s.id} required ${id}`).toBe(false);
      }
    }

    const electives = new Set(
      [
        "boolean_algebra",
        "fsm",
        "digital_abstraction",
        "interconnect",
        "sequential_timing",
        "computer_org",
        "microarchitecture",
        "memory_systems",
        "cmos",
        "combinational_hdl",
      ].flatMap((d) => specialtyElectiveIdsForDomain(d)),
    );
    expect(SPECIALTY.filter((id) => electives.has(id)).length).toBeGreaterThan(40);
  });

  it("quiz bank names clk-to-q, hazards, Mealy/Moore", () => {
    const clk = pathQuizItemByBankId("path.tmin");
    expect(clk).toBeTruthy();
    expect(clk!.prompt).toMatch(/clk-to-q|t_clk-q/i);
    expect(pathQuizItemByBankId("path.dynamic_hazard")?.prompt).toMatch(/dynamic hazard/i);
    expect(pathQuizItemByBankId("path.static0_hazard")?.prompt).toMatch(/static-0|static 0/i);
    expect(pathQuizItemByBankId("path.mealy_moore")?.prompt).toMatch(/mealy|moore/i);
    expect(
      pathQuizItemByBankId("path.tri_state_bus") ||
        pathQuizItemByBankId("path.open_drain_pullup") ||
        pathQuizItemByBankId("path.branch_predict") ||
        pathQuizItemByBankId("path.amat_miss"),
    ).toBeTruthy();
  });
});
