/**
 * Lightweight Steam-like achievements (local). Wire to Steamworks later.
 */
export type AchievementId =
  | "first_light"
  | "predict_prove"
  | "both_agree"
  | "half_adder"
  | "code_is_structure"
  | "cmos_opened"
  | "gate1_clear"
  | "factory_floor"
  | "debug_kit"
  | "layer_walker"
  | "core_runner"
  | "mux_master"
  | "fsm_pulse"
  | "exam_cleared"
  | "ring_master"
  | "path_walker"
  | "gate2_transfer"
  | "adder_chain"
  | "counter_nibble"
  | "alu_muxer"
  | "cache_sense"
  | "datapath_cartographer"
  | "branch_steerer"
  | "regfile_wright"
  | "mutex_guard"
  | "uart_shifter"
  | "float_sense"
  | "kmap_folder"
  | "meta_mind"
  | "gray_walker"
  | "pla_cover"
  | "shift_muxer"
  | "handshake_pro"
  | "width_nibble"
  | "width_byte"
  | "rv_builder"
  | "rv_explain"
  | "cpi_sense"
  | "hazard_sense"
  | "bus_discipline"
  | "predict_ctrl"
  | "mealy_timing";

export type Achievement = {
  id: AchievementId;
  title: string;
  blurb: string;
  icon: string;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_light",
    title: "First light",
    blurb: "Clear the inverter commission on Living Device.",
    icon: "💡",
  },
  {
    id: "predict_prove",
    title: "Commit then verify",
    blurb: "Lock a prediction before a clear on Living Device.",
    icon: "🎯",
  },
  {
    id: "both_agree",
    title: "Both must agree",
    blurb: "Clear the AND commission on Living Device.",
    icon: "&",
  },
  {
    id: "half_adder",
    title: "Sum and carry",
    blurb: "Clear the half adder on Living Device.",
    icon: "+",
  },
  {
    id: "code_is_structure",
    title: "Code is structure",
    blurb: "Elaborate code onto the board on Living Device.",
    icon: "{}",
  },
  {
    id: "cmos_opened",
    title: "Open the atom",
    blurb: "View CMOS guts of a gate on Living Device.",
    icon: "⚛",
  },
  {
    id: "gate1_clear",
    title: "Gate 1 foundry",
    blurb: "Clear the Gate 1 boss on Living Device.",
    icon: "🏛",
  },
  {
    id: "factory_floor",
    title: "Factory floor",
    blurb: "Place an RV32I teaching factory on Living Device.",
    icon: "🏭",
  },
  {
    id: "debug_kit",
    title: "Instrument board",
    blurb: "Place a debug instrument on Living Device.",
    icon: "📟",
  },
  {
    id: "layer_walker",
    title: "Layer walker",
    blurb: "Switch spatial floors on Living Device.",
    icon: "📚",
  },
  {
    id: "core_runner",
    title: "It runs",
    blurb: "Pass an RV32I mini program on Living Device.",
    icon: "🚀",
  },
  {
    id: "mux_master",
    title: "Pick a lane",
    blurb: "Clear the 2:1 mux lab on Living Device.",
    icon: "🔀",
  },
  {
    id: "fsm_pulse",
    title: "State flips",
    blurb: "Clear the toggle FSM on Living Device.",
    icon: "🔁",
  },
  {
    id: "exam_cleared",
    title: "Exam cleared",
    blurb: "Pass the held-out Gate 1 exam on Living Device.",
    icon: "📜",
  },
  {
    id: "ring_master",
    title: "Hot potato",
    blurb: "Clear the ring counter on Living Device.",
    icon: "💍",
  },
  {
    id: "path_walker",
    title: "Choose your fighter",
    blurb: "Pick an architecture path on Living Device.",
    icon: "🗺",
  },
  {
    id: "gate2_transfer",
    title: "Transfer complete",
    blurb: "Pass the Gate-2 path transfer quiz on Living Device.",
    icon: "📡",
  },
  {
    id: "adder_chain",
    title: "Carry the one",
    blurb: "Clear two-bit ripple add on Living Device.",
    icon: "➕",
  },
  {
    id: "counter_nibble",
    title: "Nibble clock",
    blurb: "Clear the 4-bit counter on Living Device.",
    icon: "⏱",
  },
  {
    id: "alu_muxer",
    title: "Function select",
    blurb: "Clear ALU XOR/OR mux on Living Device.",
    icon: "🎛",
  },
  {
    id: "cache_sense",
    title: "Tag match",
    blurb: "Explain cache hit vs miss on Living Device.",
    icon: "📦",
  },
  {
    id: "datapath_cartographer",
    title: "Map the cycle",
    blurb: "Explain single-cycle stages on Living Device.",
    icon: "🗺",
  },
  {
    id: "branch_steerer",
    title: "Steer the PC",
    blurb: "Clear next-PC mux on Living Device.",
    icon: "⤵",
  },
  {
    id: "regfile_wright",
    title: "File clerk",
    blurb: "Clear two-slot regfile on Living Device.",
    icon: "🗄",
  },
  {
    id: "mutex_guard",
    title: "One hot only",
    blurb: "Clear one-hot SAFE monitor on Living Device.",
    icon: "🚦",
  },
  {
    id: "uart_shifter",
    title: "Bit walker",
    blurb: "Clear UART sample shift on Living Device.",
    icon: "📡",
  },
  {
    id: "float_sense",
    title: "Not just bits",
    blurb: "Explain float compare pitfalls on Living Device.",
    icon: "∑",
  },
  {
    id: "kmap_folder",
    title: "Group the ones",
    blurb: "Clear K-map simplification on Living Device.",
    icon: "▦",
  },
  {
    id: "meta_mind",
    title: "Two-flop habit",
    blurb: "Explain metastability sync on Living Device.",
    icon: "⏱",
  },
  {
    id: "gray_walker",
    title: "One bit at a time",
    blurb: "Clear Gray counter on Living Device.",
    icon: "〰",
  },
  {
    id: "pla_cover",
    title: "Cover the ones",
    blurb: "Clear majority PLA on Living Device.",
    icon: "▦",
  },
  {
    id: "shift_muxer",
    title: "Slide left",
    blurb: "Clear 2-bit mux shift on Living Device.",
    icon: "⇉",
  },
  {
    id: "handshake_pro",
    title: "Ready∧valid",
    blurb: "Explain ready/valid on Living Device.",
    icon: "🤝",
  },
  {
    id: "width_nibble",
    title: "Nibble time",
    blurb: "Clear 4-bit ALU + add + reg on Living Device.",
    icon: "4️⃣",
  },
  {
    id: "width_byte",
    title: "Byte the dust",
    blurb: "Clear 8-bit ALU on Living Device.",
    icon: "8️⃣",
  },
  {
    id: "rv_builder",
    title: "Core wright",
    blurb: "Assemble RV datapath scaffold on Living Device.",
    icon: "⚒",
  },
  {
    id: "rv_explain",
    title: "Defend the spine",
    blurb: "Explain RV scaffold dataflow on Living Device.",
    icon: "🗣",
  },
  {
    id: "cpi_sense",
    title: "Count the bubbles",
    blurb: "Relate stalls to CPI on Living Device.",
    icon: "📉",
  },
  {
    id: "hazard_sense",
    title: "Glitch sense",
    blurb: "Finish a static/dynamic hazard elective on Living Device.",
    icon: "⚡",
  },
  {
    id: "bus_discipline",
    title: "Bus discipline",
    blurb: "Finish a tri-state or open-drain bus elective on Living Device.",
    icon: "🚌",
  },
  {
    id: "predict_ctrl",
    title: "Control hazard sense",
    blurb: "Finish the branch-predict elective on Living Device.",
    icon: "🔀",
  },
  {
    id: "mealy_timing",
    title: "Output timing",
    blurb: "Finish the Mealy vs Moore elective on Living Device.",
    icon: "⏱",
  },
];

export type AchievementState = {
  unlocked: AchievementId[];
  /** ISO times */
  at: Partial<Record<AchievementId, string>>;
};

const KEY = "circuit-studio.achievements.v1";

export function defaultAchievements(): AchievementState {
  return { unlocked: [], at: {} };
}

export function loadAchievements(): AchievementState {
  if (typeof localStorage === "undefined") return defaultAchievements();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultAchievements();
    const p = JSON.parse(raw) as AchievementState;
    return { unlocked: p.unlocked ?? [], at: p.at ?? {} };
  } catch {
    return defaultAchievements();
  }
}

export function saveAchievements(s: AchievementState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function unlockAchievement(
  state: AchievementState,
  id: AchievementId,
): { state: AchievementState; fresh: boolean } {
  if (state.unlocked.includes(id)) return { state, fresh: false };
  const next: AchievementState = {
    unlocked: [...state.unlocked, id],
    at: { ...state.at, [id]: new Date().toISOString() },
  };
  saveAchievements(next);
  return { state: next, fresh: true };
}

/** Unlock + Steam queue + window event so Quiz/Studio surfaces can toast outside grantAchievement. */
export function publishAchievementUnlock(id: AchievementId): boolean {
  const prev = loadAchievements();
  const { state, fresh } = unlockAchievement(prev, id);
  if (!fresh) return false;
  try {
    void import("./steamBridge").then((m) => m.queueSteamUnlock(id)).catch(() => {});
  } catch {
    /* */
  }
  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cs:achievement", { detail: { id } }));
    }
  } catch {
    /* */
  }
  return true;
}

export function achievementById(id: AchievementId): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/** Map mission clears → achievements */
export function achievementsForMission(missionId: string): AchievementId[] {
  switch (missionId) {
    case "sf.blink":
      return ["first_light", "predict_prove"];
    case "sf.and":
      return ["both_agree"];
    case "sf.half-add":
      return ["half_adder"];
    case "sf.code-and":
      return ["code_is_structure"];
    case "sf.cmos-inv":
    case "sf.cmos-nand":
      // Granted on forge open (inspect guts), not on structure clear alone
      return [];
    case "sf.gate1-boss":
      return ["gate1_clear"];
    case "sf.rv32i-sum":
      return ["core_runner"];
    case "sf.mux21":
      return ["mux_master"];
    case "sf.fsm-toggle":
      return ["fsm_pulse"];
    case "sf.ring3":
      return ["ring_master"];
    case "sf.add2":
      return ["adder_chain"];
    case "sf.counter4":
      return ["counter_nibble"];
    case "sf.alu-or":
      return ["alu_muxer"];
    case "sf.cache-hit":
      return ["cache_sense"];
    case "sf.datapath1":
      return ["datapath_cartographer"];
    case "sf.branch-pc":
      return ["branch_steerer"];
    case "sf.regfile2":
      return ["regfile_wright"];
    case "sf.mutex-light":
      return ["mutex_guard"];
    case "sf.uart-shift":
      return ["uart_shifter"];
    case "sf.fp-order":
      return ["float_sense"];
    case "sf.kmap2":
      return ["kmap_folder"];
    case "sf.meta-sync":
      return ["meta_mind"];
    case "sf.gray2":
      return ["gray_walker"];
    case "sf.pla-sop":
      return ["pla_cover"];
    case "sf.shift2":
      return ["shift_muxer"];
    case "sf.handshake":
      return ["handshake_pro"];
    case "sf.alu-w4":
    case "sf.add-w4":
    case "sf.reg-w4":
      return ["width_nibble"];
    case "sf.alu-w8":
      return ["width_byte"];
    case "sf.rv32i-build":
      return ["rv_builder"];
    case "sf.rv-explain":
      return ["rv_explain"];
    case "sf.cpi-reflect":
      return ["cpi_sense"];
    case "sf.static-hazard":
    case "sf.static-0-hazard":
    case "sf.dynamic-hazard":
      return ["hazard_sense"];
    case "sf.tri-state":
    case "sf.open-drain":
    case "sf.noise-fanout":
      return ["bus_discipline"];
    case "sf.branch-predict":
      return ["predict_ctrl"];
    case "sf.mealy-moore":
      return ["mealy_timing", "fsm_pulse"];

    case "sf.priority-encoder":
    case "sf.mag-compare":
    case "sf.barrel-shifter":
    case "sf.lfsr-crc":
      return ["pla_cover"];
    case "sf.johnson-ring":
    case "sf.onehot-encode":
    case "sf.delay-slot":
      return ["fsm_pulse"];
    case "sf.schmitt-pull":
    case "sf.debounce-sync":
    case "sf.watchdog-por":
    case "sf.gpio-pinmux":
    case "sf.pll-adc":
      return ["bus_discipline"];
    case "sf.async-fifo":
    case "sf.sync-fifo-arb":
    case "sf.noc-router":
    case "sf.axi-lite":
    case "sf.i2s-audio":
    case "sf.spi-i2c":
    case "sf.uart-pwm":
    case "sf.usb-device":
    case "sf.pcie-link":
    case "sf.can-ctrl":
    case "sf.i3c-bus":
    case "sf.qspi-flash":
    case "sf.sd-emmc":
    case "sf.hdmi-link":
    case "sf.mipi-csi":
    case "sf.ucie-die":
      return ["handshake_pro"];
    case "sf.timing-diagram":
    case "sf.reset-cdc":
    case "sf.jtag-scan":
    case "sf.vga-ps2":
      return ["meta_mind"];
    case "sf.endian-align":
    case "sf.mmio-trap":
    case "sf.dma-bus":
    case "sf.timer-irq":
    case "sf.atomics-lrsc":
    case "sf.secure-boot":
    case "sf.crypto-aes":
    case "sf.sha-trng":
    case "sf.virtio-queue":
    case "sf.sg-dma":
    case "sf.microcode-stack":
      return ["datapath_cartographer"];
    case "sf.cache-write-tlb":
    case "sf.page-table-walk":
    case "sf.split-cache":
    case "sf.ecc-hamming":
    case "sf.mesi-coherence":
    case "sf.iommu-map":
    case "sf.cxl-link":
    case "sf.hbm-stack":
      return ["cache_sense"];
    case "sf.hazard-forward":
    case "sf.booth-float":
    case "sf.muldiv-unit":
    case "sf.fpu-pipe":
    case "sf.scoreboard-csr":
      return ["alu_muxer"];
    case "sf.clock-power-gate":
      return ["cmos_opened"];

    case "sf.ethernet-mac":
    case "sf.serdes-cdr":
      return ["handshake_pro"];
    case "sf.dram-ctrl":
      return ["cache_sense"];
    case "sf.tpm-puf":
    case "sf.nvme-queue":
    case "sf.hypervisor-vm":
      return ["datapath_cartographer"];
    case "sf.linker-elf":
      return ["code_is_structure"];
    case "sf.frac-pll":
      return ["bus_discipline"];

    case "sf.factory-crossroads":
      return ["factory_floor"];

    case "sf.or-static":
    case "sf.or-cover":
      return ["both_agree"];
    case "sf.full-add":
    case "sf.cmp-eq":
    case "sf.cmp-gt":
    case "sf.cla-idea":
      return ["adder_chain"];
    case "sf.shift-reg":
    case "sf.jk-ff":
    case "sf.sr-nor":
    case "sf.reg-hold":
    case "sf.counter2":
      return ["counter_nibble"];
    case "sf.fsm-door":
    case "sf.seq-10":
    case "sf.traffic":
      return ["fsm_pulse"];
    case "sf.forward-mux":
    case "sf.load-use-stall":
    case "sf.stall-tax":
    case "sf.pipe-hazard":
    case "sf.path-synth":
    case "sf.wb-mux":
      return ["alu_muxer"];
    case "sf.ready-valid":
      return ["handshake_pro"];
    case "sf.two-ff":
    case "sf.setup-live":
    case "sf.setup-hold":
    case "sf.timing-delay":
    case "sf.edge-rise":
      return ["meta_mind"];
    case "sf.tag-hit":
    case "sf.mem-bit":
    case "sf.rom-lut":
      return ["cache_sense"];
    case "sf.voltage":
      return ["bus_discipline"];
      return ["width_nibble"];
    case "sf.rv-decode":
      return ["rv_builder"];
    case "sf.dec24":
    case "sf.pri-enc":
      return ["pla_cover"];

    case "sf.formal-bmc":
    case "sf.openroad-flow":
    case "sf.yosys-fpga":
      return ["code_is_structure"];
    case "sf.dvfs-island":
      return ["cmos_opened"];
    case "sf.sar-dac":
    case "sf.gpio-irq":
      return ["bus_discipline"];
    case "sf.rtos-task":
      return ["datapath_cartographer"];
    case "sf.canfd-lin":
      return ["handshake_pro"];

    case "sf.alu-bit":
      return ["alu_muxer"];
    case "sf.x86-micro":
      return ["rv_explain"];

    case "sf.equiv-lec":
    case "sf.k-induction":
      return ["code_is_structure"];
    case "sf.sta-signoff":
    case "sf.atpg-patterns":
      return ["meta_mind"];
    case "sf.em-ir-drop":
      return ["cmos_opened"];
    case "sf.devicetree-zephyr":
    case "sf.rust-embedded-rt":
      return ["datapath_cartographer"];
    case "sf.advanced-packaging":
      return ["handshake_pro"];

    case "sf.riscv-pmp":
    case "sf.debug-module":
    case "sf.sbom-supply":
      return ["datapath_cartographer"];
    case "sf.sv39-walk":
    case "sf.raid-levels":
      return ["cache_sense"];
    case "sf.rvv-vector":
      return ["alu_muxer"];
    case "sf.chisel-hdl":
      return ["code_is_structure"];
    case "sf.wifi-ble-mac":
      return ["handshake_pro"];

    case "sf.spectre-fence":
    case "sf.btb-ras":
      return ["predict_ctrl"];
    case "sf.rowhammer-trr":
    case "sf.mbist-patterns":
      return ["cache_sense"];
    case "sf.cdc-reconverge":
    case "sf.boundary-scan":
      return ["meta_mind"];
    case "sf.ic3-pdr":
      return ["code_is_structure"];
    case "sf.cxl-mem":
      return ["handshake_pro"];

    case "sf.tlb-shootdown":
    case "sf.chipkill-ecc":
      return ["cache_sense"];
    case "sf.lsq-store-fwd":
    case "sf.microcode-seq":
      return ["hazard_sense"];
    case "sf.iommu-translate":
    case "sf.tee-enclave":
      return ["datapath_cartographer"];
    case "sf.amba-chi":
      return ["handshake_pro"];
    case "sf.retention-ff":
      return ["cmos_opened"];

    case "sf.mesi-protocol":
    case "sf.directory-coher":
      return ["cache_sense"];
    case "sf.noc-qos":
    case "sf.tilelink-uh":
    case "sf.serdes-eq":
    case "sf.link-retry":
    case "sf.axi-stream":
      return ["handshake_pro"];
    case "sf.dll-deskew":
      return ["meta_mind"];

    case "sf.apb-bridge":
    case "sf.wishbone-classic":
    case "sf.ucie-retimer":
      return ["handshake_pro"];
    case "sf.flash-ftl":
    case "sf.ddr5-train":
      return ["cache_sense"];
    case "sf.rpmb-auth":
    case "sf.fault-inject":
      return ["datapath_cartographer"];
    case "sf.store-buffer":
      return ["hazard_sense"];

    case "sf.t-ff":
    case "sf.d-latch":
      return ["ring_master"];
    case "sf.parity3":
      return ["both_agree"];
    case "sf.majority3":
      return ["half_adder"];

    case "sf.xor2":
    case "sf.nand2":
    case "sf.nor2":
      return ["both_agree"];
    case "sf.valid-stall":
    case "sf.sel-oe-drive":
      return ["handshake_pro"];

    case "sf.sipo2":
    case "sf.piso2":
      return ["ring_master"];
    case "sf.demux12":
      return ["mux_master"];
    case "sf.arbiter2":
      return ["handshake_pro"];
    case "sf.glitch-filter":
      return ["meta_mind"];

    case "sf.pc-inc":
    case "sf.zero-detect":
    case "sf.imm-mux":
    case "sf.bin2gray":
      return ["datapath_cartographer"];
    case "sf.byte-we":
      return ["cache_sense"];

    case "sf.aoi21":
    case "sf.cmos-nor":
    case "sf.push-pull":
      return ["cmos_opened"];
    case "sf.lfsr3":
    case "sf.cdc-pulse":
    case "sf.pwm2":
      return ["ring_master"];
    case "sf.slt-bit":
      return ["alu_muxer"];

    case "sf.od-and":
      return ["both_agree"];
    case "sf.sign-ext":
      return ["datapath_cartographer"];
    case "sf.rca2":
      return ["half_adder"];
    case "sf.rr-arb":
      return ["handshake_pro"];
    case "sf.hazard-or":
      return ["hazard_sense"];
    case "sf.edge-both":
      return ["ring_master"];
    case "sf.moore-out":
      return ["fsm_pulse"];

    case "sf.xnor2":
      return ["both_agree"];
    case "sf.parity-even":
      return ["both_agree"];
    case "sf.mealy-out":
    case "sf.onehot-ok":
      return ["fsm_pulse"];
    case "sf.gray-inc":
      return ["ring_master"];
    case "sf.byp-mux":
      return ["hazard_sense"];
    case "sf.gp-bit":
      return ["half_adder"];

    case "sf.tag-valid":
    case "sf.dirty-bit":
    case "sf.wbuf-fire":
      return ["cache_sense"];
    case "sf.stack-ptr":
    case "sf.branch-eq":
      return ["datapath_cartographer"];
    case "sf.mux41":
      return ["mux_master"];
    case "sf.nand3":
      return ["both_agree"];

    case "sf.comp2":
    case "sf.pop2":
      return ["both_agree"];
    case "sf.nor3":
      return ["both_agree"];
    case "sf.skid":
    case "sf.credit":
    case "sf.prio3":
      return ["handshake_pro"];
    case "sf.gray-sync":
      return ["gray_walker"];

    case "sf.store-fwd":
    case "sf.fifo-flag":
    case "sf.mesi-m":
      return ["cache_sense"];
    case "sf.jal-link":
      return ["datapath_cartographer"];
    case "sf.rotate2":
      return ["shift_muxer"];
    case "sf.cla-cout":
      return ["adder_chain"];
    case "sf.rob-ready":
      return ["hazard_sense"];

    case "sf.tri-read":
    case "sf.wired-or":
      return ["bus_discipline"];
    case "sf.maj3":
    case "sf.debounce2":
      return ["meta_mind"];
    case "sf.jk-tog":
    case "sf.sr-hold":
      return ["fsm_pulse"];
    case "sf.uart-bit":
      return ["uart_shifter"];

    case "sf.beat-two":
      return ["handshake_pro"];
    case "sf.async-rst":
    case "sf.por-sync":
      return ["meta_mind"];
    case "sf.oai21":
    case "sf.tg-en":
      return ["cmos_opened"];
    case "sf.demux14":
      return ["mux_master"];
    case "sf.irq-mask":
      return ["datapath_cartographer"];

    case "sf.sub-bin":
      return ["adder_chain"];
    case "sf.eq-w2":
    case "sf.jalr-base":
    case "sf.lui-hi":
      return ["datapath_cartographer"];
    case "sf.load-al":
    case "sf.cache-repl":
      return ["cache_sense"];
    case "sf.fwd-ab":
      return ["hazard_sense"];

    case "sf.barrel2":
      return ["shift_muxer"];
    case "sf.auipc":
      return ["datapath_cartographer"];
    case "sf.kill-f":
    case "sf.br-flush":
      return ["branch_steerer"];
    case "sf.haz-raw":
    case "sf.haz-waw":
      return ["hazard_sense"];
    case "sf.clk-en":
      return ["meta_mind"];
    case "sf.store-sz":
      return ["cache_sense"];

    case "sf.axi-fire":
    case "sf.credit-ret":
    case "sf.skid-full":
      return ["handshake_pro"];
    case "sf.mesi-s":
    case "sf.tlb-hit":
      return ["cache_sense"];
    case "sf.mmio-sel":
      return ["datapath_cartographer"];
    case "sf.fanout2":
      return ["bus_discipline"];

    case "sf.gray-bin":
      return ["gray_walker"];
    case "sf.sll2":
    case "sf.srl2":
      return ["shift_muxer"];
    case "sf.wb-sel3":
      return ["datapath_cartographer"];
    case "sf.pred-t":
    case "sf.btb-hit":
      return ["predict_ctrl"];
    case "sf.ecc-par":
    case "sf.pte-v":
      return ["cache_sense"];

    case "sf.noc-route":
    case "sf.spi-fire":
      return ["handshake_pro"];
    case "sf.johnson3":
      return ["ring_master"];
    case "sf.series-n":
    case "sf.clk-gate":
    case "sf.retain-en":
      return ["cmos_opened"];
    case "sf.schmitt-t":
      return ["bus_discipline"];
    case "sf.csr-we":
      return ["datapath_cartographer"];

    case "sf.mret-pc":
    case "sf.mie-bit":
    case "sf.mepc-sv":
      return ["datapath_cartographer"];
    case "sf.i2c-ack":
    case "sf.apb-psel":
      return ["handshake_pro"];
    case "sf.uart-st":
      return ["uart_shifter"];
    case "sf.sra2":
      return ["shift_muxer"];
    case "sf.mesi-e":
      return ["cache_sense"];

    case "sf.ahb-rdy":
    case "sf.can-arb":
      return ["handshake_pro"];
    case "sf.dma-req":
    case "sf.tim-irq":
    case "sf.ecall":
      return ["datapath_cartographer"];
    case "sf.or-red":
      return ["both_agree"];
    case "sf.full-sub":
      return ["adder_chain"];

    case "sf.qspi-cs":
    case "sf.i2s-lr":
      return ["handshake_pro"];
    case "sf.uart-sp":
    case "sf.pwm-dy":
      return ["uart_shifter"];
    case "sf.wfi-wt":
    case "sf.cause-c":
    case "sf.mip-bit":
      return ["datapath_cartographer"];
    case "sf.and-red":
      return ["both_agree"];

    case "sf.tag-way":
    case "sf.tlb-ms":
    case "sf.pfault":
      return ["cache_sense"];
    case "sf.ras-pu":
    case "sf.ras-po":
      return ["predict_ctrl"];
    case "sf.fence-i":
      return ["datapath_cartographer"];
    case "sf.z-det":
      return ["bus_discipline"];
    case "sf.keeper":
      return ["cmos_opened"];

    case "sf.mshr-a":
    case "sf.victim":
    case "sf.snoop-h":
      return ["cache_sense"];
    case "sf.inv-ack":
      return ["bus_discipline"];
    case "sf.lr-sc":
    case "sf.sfence":
      return ["datapath_cartographer"];
    case "sf.st-buf":
      return ["hazard_sense"];
    case "sf.gfree":
      return ["ring_master"];

    case "sf.bank-cf":
    case "sf.row-hit":
    case "sf.refresh":
    case "sf.ecc-cor":
      return ["cache_sense"];
    case "sf.amo-add":
    case "sf.tlb-sh":
      return ["datapath_cartographer"];
    case "sf.ipi":
      return ["bus_discipline"];
    case "sf.wdt":
      return ["debug_kit"];

    case "sf.por":
    case "sf.sync-r":
    case "sf.pll-lk":
      return ["ring_master"];
    case "sf.bod":
    case "sf.noise-m":
    case "sf.term":
      return ["layer_walker"];
    case "sf.scan-e":
    case "sf.jtag-t":
      return ["debug_kit"];

    case "sf.nmi":
      return ["datapath_cartographer"];
    case "sf.div2":
    case "sf.skew":
      return ["ring_master"];
    case "sf.bist-g":
      return ["cache_sense"];
    case "sf.bscan-c":
      return ["debug_kit"];
    case "sf.pop-2":
      return ["adder_chain"];
    case "sf.prio-t":
    case "sf.s1-cov":
      return ["kmap_folder"];

    case "sf.aoi22":
    case "sf.oai22":
    case "sf.tg-ps":
    case "sf.weak-1":
      return ["cmos_opened"];
    case "sf.gray-n":
      return ["gray_walker"];
    case "sf.bin-oh":
      return ["fsm_pulse"];
    case "sf.bcd-cy":
      return ["adder_chain"];
    case "sf.hyst":
      return ["layer_walker"];

    case "sf.lvds":
      return ["bus_discipline"];
    case "sf.diff-rx":
      return ["layer_walker"];
    case "sf.xor-rd":
    case "sf.s0-cov":
      return ["kmap_folder"];
    case "sf.therm":
      return ["fsm_pulse"];
    case "sf.crc-n":
      return ["adder_chain"];
    case "sf.lfsr-t":
    case "sf.hold-x":
      return ["ring_master"];

    case "sf.pmp-en":
    case "sf.mtcmp":
      return ["datapath_cartographer"];
    case "sf.asid-t":
    case "sf.way-pr":
      return ["cache_sense"];
    case "sf.dir-ow":
    case "sf.msip":
    case "sf.plic-c":
      return ["bus_discipline"];
    case "sf.sat-ad":
      return ["adder_chain"];

    case "sf.ham-sy":
    case "sf.secded":
    case "sf.raid-p":
    case "sf.mirror":
      return ["cache_sense"];
    case "sf.setup-x":
      return ["ring_master"];
    case "sf.eq-fd":
      return ["adder_chain"];
    case "sf.ssip":
      return ["bus_discipline"];
    case "sf.stip":
      return ["datapath_cartographer"];

    case "sf.meip":
    case "sf.seip":
    case "sf.afifo-f":
      return ["bus_discipline"];
    case "sf.mtip":
    case "sf.mret-e":
      return ["datapath_cartographer"];
    case "sf.clz-b":
    case "sf.csa":
      return ["adder_chain"];
    case "sf.fclass":
      return ["float_sense"];

    case "sf.gray-f":
    case "sf.gray-e":
    case "sf.spi-mo":
    case "sf.i2c-st":
      return ["bus_discipline"];
    case "sf.uart-rx":
      return ["uart_shifter"];
    case "sf.ctz-b":
    case "sf.lt2":
      return ["adder_chain"];
    case "sf.sret":
      return ["datapath_cartographer"];

    case "sf.bus-h":
    case "sf.noise-l":
      return ["layer_walker"];
    case "sf.uart-tx":
      return ["uart_shifter"];
    case "sf.i2c-sp":
    case "sf.spi-mi":
      return ["bus_discipline"];
    case "sf.ge2":
      return ["adder_chain"];
    case "sf.pass-n":
    case "sf.weak-0":
      return ["cmos_opened"];

    case "sf.ld-use":
    case "sf.fwd-m":
    case "sf.iq-fl":
    case "sf.lsq-o":
      return ["hazard_sense"];
    case "sf.br-mis":
    case "sf.btb-ms":
      return ["branch_steerer"];
    case "sf.rob-rt":
      return ["core_runner"];
    case "sf.d-en":
      return ["fsm_pulse"];

    case "sf.pwm-f":
    case "sf.cdc-h":
      return ["ring_master"];
    case "sf.amo-an":
    case "sf.div0":
    case "sf.stk-pu":
      return ["datapath_cartographer"];
    case "sf.mul-s":
    case "sf.rnd-s":
      return ["adder_chain"];
    case "sf.norm-l":
      return ["float_sense"];

    case "sf.w-last":
    case "sf.b-fire":
    case "sf.ar-fire":
    case "sf.r-last":
      return ["handshake_pro"];
    case "sf.pull-u":
    case "sf.drv-ok":
    case "sf.od-w":
    case "sf.bnce":
      return ["layer_walker"];

    case "sf.aw-fire":
    case "sf.w-fire":
    case "sf.r-fire":
      return ["handshake_pro"];
    case "sf.c-wb":
    case "sf.c-inv":
    case "sf.way-l":
    case "sf.pte-r":
    case "sf.pref":
      return ["cache_sense"];

    case "sf.wstrb":
    case "sf.bid-m":
    case "sf.rid-m":
    case "sf.excl-ok":
    case "sf.resp-s":
    case "sf.resp-d":
    case "sf.apb-e":
    case "sf.ahb-t":
      return ["handshake_pro", "bus_discipline"];

    case "sf.bimod":
    case "sf.gshare":
      return ["branch_steerer", "predict_ctrl"];
    case "sf.rename":
    case "sf.flist":
    case "sf.rat-m":
    case "sf.snap":
    case "sf.nuke":
    case "sf.replay":
      return ["hazard_sense", "datapath_cartographer"];

    case "sf.vih":
    case "sf.vil":
    case "sf.voh":
    case "sf.vol":
    case "sf.fan-i":
    case "sf.cont-x":
    case "sf.wire-o":
    case "sf.pd-en":
      return ["layer_walker"];

    case "sf.mesi-i":
    case "sf.l2-h":
    case "sf.l2-m":
    case "sf.line-f":
    case "sf.crit-w":
    case "sf.pte-w":
    case "sf.pte-x":
    case "sf.i-hit":
      return ["cache_sense"];

    case "sf.awlen":
    case "sf.awbrst":
    case "sf.axsize":
    case "sf.qos":
    case "sf.narrow":
    case "sf.wb-c":
    case "sf.tl-a":
    case "sf.lock-ax":
      return ["handshake_pro", "bus_discipline"];

    case "sf.illegal":
    case "sf.ebreak":
    case "sf.mtval":
    case "sf.priv-m":
    case "sf.trap-e":
    case "sf.irq-t":
    case "sf.cause-x":
    case "sf.vect":
      return ["core_runner", "datapath_cartographer"];

    case "sf.tl-d":
    case "sf.chi-r":
    case "sf.axc":
    case "sf.axp":
    case "sf.region":
    case "sf.upsz":
    case "sf.dnsz":
    case "sf.awc":
      return ["handshake_pro", "bus_discipline"];

    case "sf.tage":
    case "sf.btb-u":
    case "sf.ras-m":
      return ["branch_steerer", "predict_ctrl"];
    case "sf.iss-p":
    case "sf.alu-i":
    case "sf.mem-i":
    case "sf.lsq-l":
    case "sf.lsq-s":
      return ["hazard_sense", "datapath_cartographer"];

    case "sf.prio":
    case "sf.uniq":
    case "sf.fullc":
    case "sf.dcx":
    case "sf.xprop":
    case "sf.cloop":
    case "sf.synth":
    case "sf.casez":
      return ["code_is_structure"];

    case "sf.ratio":
    case "sf.pseudo":
    case "sf.domino":
    case "sf.chrg":
    case "sf.leak":
    case "sf.stackp":
    case "sf.passp":
    case "sf.foot":
      return ["cmos_opened"];

    case "sf.safe-f":
    case "sf.illeg":
    case "sf.vend":
    case "sf.ufsm":
    case "sf.hamp":
    case "sf.rst-s":
    case "sf.genc":
    case "sf.ovlap":
      return ["fsm_pulse"];

    case "sf.minp":
    case "sf.jit":
    case "sf.mcyc":
    case "sf.fpath":
    case "sf.slack":
    case "sf.unc":
    case "sf.duty":
    case "sf.reconv":
      return ["path_walker"];

    case "sf.moesi-o":
    case "sf.dir-o":
    case "sf.stlb-m":
    case "sf.g-bit":
    case "sf.pte-u":
    case "sf.pte-a":
    case "sf.pte-d":
    case "sf.mshr-f":
      return ["cache_sense"];

    case "sf.priv-s":
    case "sf.priv-u":
    case "sf.pmp-r":
    case "sf.pmp-w":
    case "sf.pmp-x":
    case "sf.satp-m":
    case "sf.epc-a":
    case "sf.mtval-z":
      return ["core_runner", "datapath_cartographer"];

    case "sf.elmore":
    case "sf.miller-c":
    case "sf.trip-p":
    case "sf.fo4":
    case "sf.nbud":
    case "sf.vil-n":
    case "sf.vih-n":
    case "sf.vsat":
      return ["layer_walker", "both_agree"];

    case "sf.axi-b":
    case "sf.axi-r":
    case "sf.axi-ex":
    case "sf.tl-c":
    case "sf.chi-snp":
    case "sf.noc-vc":
    case "sf.id-cam":
    case "sf.wrap-b":
      return ["handshake_pro", "path_walker"];

    case "sf.rob-f":
    case "sf.iq-e":
    case "sf.lsq-f":
    case "sf.st-fwd":
    case "sf.ld-kill":
    case "sf.tage-a":
    case "sf.btb-f":
    case "sf.ras-f":
      return ["datapath_cartographer", "path_walker"];

    case "sf.consen":
    case "sf.shannon":
    case "sf.quine":
    case "sf.absorb":
    case "sf.distrib":
    case "sf.dmorg":
    case "sf.dual":
    case "sf.unate":
      return ["both_agree", "layer_walker"];

    case "sf.casex":
    case "sf.uif":
    case "sf.pif":
    case "sf.infl":
    case "sf.block":
    case "sf.nba":
    case "sf.alwc":
    case "sf.genv":
      return ["code_is_structure", "both_agree"];

    case "sf.axi-w":
    case "sf.axi-aw":
    case "sf.tl-b":
    case "sf.tl-e":
    case "sf.chi-dat":
    case "sf.chi-rsp":
    case "sf.wlast":
    case "sf.rlast":
      return ["handshake_pro", "path_walker"];
      return ["core_runner", "datapath_cartographer"];

    case "sf.mtvec-b":
    case "sf.medeleg":
    case "sf.mideleg":
    case "sf.stvec":
    case "sf.sepc":
    case "sf.scause":
    case "sf.sie":
    case "sf.stval":
      return ["core_runner", "datapath_cartographer"];

    case "sf.tlb-sd":
    case "sf.mesi-f":
    case "sf.dir-inv":
    case "sf.way-p":
    case "sf.nru":
    case "sf.rrpv":
    case "sf.incl2":
    case "sf.mshr-m":
      return ["cache_sense", "path_walker"];

    case "sf.rob-ret":
    case "sf.iq-w":
    case "sf.ldq-ord":
    case "sf.st-age":
    case "sf.wake-b":
    case "sf.sel-age":
    case "sf.br-free":
    case "sf.alu-p1":
      return ["datapath_cartographer", "path_walker"];

    case "sf.eye-m":
    case "sf.isi":
    case "sf.ring":
    case "sf.over":
    case "sf.ber":
    case "sf.pjit":
    case "sf.xtalk":
    case "sf.sso":
      return ["layer_walker", "both_agree"];

    case "sf.axi-ar":
    case "sf.arlen":
    case "sf.awid":
    case "sf.arid":
    case "sf.axbrst":
    case "sf.fixed-b":
    case "sf.axlock":
    case "sf.qos-n":
      return ["handshake_pro", "path_walker"];

    case "sf.spie":
    case "sf.mpie":
    case "sf.spp":
    case "sf.mpp":
    case "sf.mprv":
    case "sf.sum":
    case "sf.tvm":
    case "sf.tsr":
      return ["core_runner", "datapath_cartographer"];

    case "sf.unreach":
    case "sf.dead-st":
    case "sf.lock-in":
    case "sf.cov-arc":
    case "sf.oh-dec":
    case "sf.def-x":
    case "sf.min-h":
    case "sf.sync-rel":
      return ["fsm_pulse", "both_agree"];
      return ["layer_walker", "both_agree"];

    case "sf.vipt-a":
    case "sf.tlb-m":
    case "sf.pg-flt":
    case "sf.fshare":
    case "sf.fillb":
    case "sf.walloc":
    case "sf.pte-g":
    case "sf.excl-c":
      return ["layer_walker", "both_agree"];
      return ["path_walker", "both_agree"];

    case "sf.bht-t":
    case "sf.misp-r":
    case "sf.stlf":
    case "sf.pfwd":
    case "sf.memdep":
    case "sf.ldq-f":
    case "sf.preg":
    case "sf.fl-rec":
      return ["path_walker", "both_agree"];
      return ["handshake_pro", "both_agree"];

    case "sf.ex-ok":
    case "sf.ex-fail":
    case "sf.axuser":
    case "sf.beat-g":
    case "sf.atop":
    case "sf.rr-g":
    case "sf.wrr":
    case "sf.pri-age":
      return ["handshake_pro", "both_agree"];

    case "sf.mcause":
    case "sf.mcause-i":
    case "sf.mscratch":
    case "sf.sscratch":
    case "sf.mip-p":
    case "sf.pmp-l":
    case "sf.pmp-a":
    case "sf.vect-t":
      return ["core_runner", "both_agree"];
      return ["handshake_pro", "both_agree"];

    case "sf.tok-b":
    case "sf.bw-cap":
    case "sf.id-haz":
    case "sf.reord":
    case "sf.aw-w":
    case "sf.b-hs":
    case "sf.ar-rdy":
    case "sf.afifo":
      return ["handshake_pro", "both_agree"];

    case "sf.huge-p":
    case "sf.pref-st":
    case "sf.wcomb":
    case "sf.nc-r":
    case "sf.dir-sh":
    case "sf.dir-own":
    case "sf.tlb-f":
    case "sf.sect":
      return ["layer_walker", "both_agree"];

    case "sf.chi-rq":
    case "sf.flit":
    case "sf.hflit":
    case "sf.tflit":
    case "sf.worm":
    case "sf.vc-cr":
    case "sf.barr":
    case "sf.xy-rt":
      return ["handshake_pro", "both_agree"];

    case "sf.misa-a":
    case "sf.mhart":
    case "sf.satp-p":
    case "sf.stimec":
    case "sf.senv":
    case "sf.misa-m":
    case "sf.scause-i":
    case "sf.stvec-v":
      return ["core_runner", "both_agree"];

    case "sf.leff":
    case "sf.geff":
    case "sf.beff":
    case "sf.peff":
    case "sf.seff":
    case "sf.tau":
    case "sf.dibl":
    case "sf.np-d":
      return ["cmos_opened", "both_agree"];

    case "sf.cskew":
    case "sf.uskew":
    case "sf.borrow":
    case "sf.platch":
    case "sf.scen":
    case "sf.tck":
    case "sf.tdi":
    case "sf.mpw":
      return ["ring_master", "both_agree"];

    case "sf.mesh":
    case "sf.adapt":
    case "sf.esc-vc":
    case "sf.turn-m":
    case "sf.hotsp":
    case "sf.valiant":
    case "sf.wfirst":
    case "sf.nlast":
      return ["handshake_pro", "both_agree"];

    case "sf.iq-f":
    case "sf.stq-f":
    case "sf.poison":
    case "sf.disp-w":
    case "sf.iss-w":
    case "sf.bypass":
    case "sf.stset":
    case "sf.ras-ov":
      return ["path_walker", "both_agree"];

    case "sf.nmh":
    case "sf.nml":
    case "sf.restore":
    case "sf.regen":
    case "sf.vth-sw":
    case "sf.vtc":
    case "sf.unity":
    case "sf.low-sw":
      return ["first_light", "both_agree"];

    case "sf.sstatus":
    case "sf.sie-g":
    case "sf.sip-p":
    case "sf.sedeleg":
    case "sf.sideleg":
    case "sf.sepc-w":
    case "sf.stval-c":
    case "sf.pmpcfg":
      return ["core_runner", "both_agree"];

    case "sf.snp-f":
    case "sf.incl-l2":
    case "sf.excl-l2":
    case "sf.wna":
    case "sf.vic-c":
    case "sf.page-w":
    case "sf.tlb-w":
    case "sf.sf-m":
      return ["layer_walker", "both_agree"];

    case "sf.ks":
    case "sf.bk":
    case "sf.csa32":
    case "sf.be":
    case "sf.popc":
    case "sf.lzc":
    case "sf.satadd":
    case "sf.ohmux":
      return ["first_light", "both_agree"];

    case "sf.tori":
    case "sf.dline":
    case "sf.obliv":
    case "sf.bpres":
    case "sf.arbr":
    case "sf.arbf":
    case "sf.vchan":
    case "sf.sa-g":
      return ["path_walker", "both_agree"];

    case "sf.free-l":
    case "sf.btb-m":
    case "sf.ras-u":
    case "sf.ras-d":
    case "sf.ret-s":
    case "sf.ibr":
    case "sf.loop-t":
    case "sf.itt":
      return ["path_walker", "both_agree"];

    case "sf.mmie":
    case "sf.mieg":
    case "sf.mepcw":
    case "sf.mtvalc":
    case "sf.wfiw":
    case "sf.srete":
    case "sf.sfencv":
    case "sf.sv39v":
      return ["core_runner", "both_agree"];

    case "sf.agea":
    case "sf.marb":
    case "sf.arbl":
    case "sf.credb":
    case "sf.vcg":
    case "sf.stg":
    case "sf.rcg":
    case "sf.cutt":
      return ["path_walker", "both_agree"];

    case "sf.strp":
    case "sf.sbuf":
    case "sf.plru":
    case "sf.srrip":
    case "sf.waya":
    case "sf.fb":
    case "sf.mshrc":
    case "sf.dirf":
      return ["layer_walker", "both_agree"];

    case "sf.qosw":
    case "sf.pinv":
    case "sf.dimo":
    case "sf.xyyx":
    case "sf.looka":
    case "sf.specsa":
    case "sf.tokb":
    case "sf.mcast":
      return ["path_walker", "both_agree"];

    case "sf.mxrb":
    case "sf.twb":
    case "sf.ube":
    case "sf.menvc":
    case "sf.senvc":
    case "sf.scount":
    case "sf.mcounth":
    case "sf.minh":
      return ["core_runner", "both_agree"];

    case "sf.meta":
    case "sf.conf":
    case "sf.nlu":
    case "sf.awake":
    case "sf.selq":
    case "sf.tageu":
    case "sf.btba":
    case "sf.cmw":
      return ["path_walker", "both_agree"];

    case "sf.mill":
    case "sf.slew":
    case "sf.ctle":
    case "sf.ffe":
    case "sf.dfe":
    case "sf.cdr":
    case "sf.termz":
    case "sf.rcd":
      return ["first_light", "both_agree"];

    case "sf.esp":
    case "sf.bdd":
    case "sf.sop":
    case "sf.pos":
    case "sf.dmx":
    case "sf.oh":
    case "sf.gry":
    case "sf.ham":
      return ["first_light", "both_agree"];

    case "sf.flitq":
    case "sf.sah":
    case "sf.vah":
    case "sf.xbarg":
    case "sf.routet":
    case "sf.inj":
    case "sf.ej":
    case "sf.ordr":
      return ["path_walker", "both_agree"];

    case "sf.mesio":
    case "sf.moesif":
    case "sf.setd":
    case "sf.hitum":
    case "sf.filld":
    case "sf.dinv":
    case "sf.prefn":
    case "sf.vicw":
      return ["layer_walker", "both_agree"];

    case "sf.cyc":
    case "sf.instr":
    case "sf.timr":
    case "sf.hpme":
    case "sf.mhpme":
    case "sf.sscof":
    case "sf.stcmp":
    case "sf.mtime":
      return ["core_runner", "both_agree"];

    case "sf.wall":
    case "sf.dadd":
    case "sf.hc":
    case "sf.csa42":
    case "sf.booth4":
    case "sf.arrm":
    case "sf.rest":
    case "sf.tzc":
      return ["first_light", "both_agree"];

    case "sf.sqsh":
    case "sf.renm":
    case "sf.robc":
    case "sf.iqs":
    case "sf.alu2":
    case "sf.mulp":
    case "sf.divp":
    case "sf.agen":
      return ["first_light", "both_agree"];

    case "sf.vca":
    case "sf.swa":
    case "sf.xbac":
    case "sf.headh":
    case "sf.bodyh":
    case "sf.tailh":
    case "sf.credr":
    case "sf.vcstl":
      return ["first_light", "both_agree"];

    case "sf.snpd":
    case "sf.invk":
    case "sf.wbd":
    case "sf.filq":
    case "sf.l2h":
    case "sf.l2m":
    case "sf.msha":
    case "sf.mfull":
      return ["first_light", "both_agree"];

    case "sf.asidf":
    case "sf.tlbsf":
    case "sf.ecalu":
    case "sf.mretr":
    case "sf.sretr":
    case "sf.pmpr":
    case "sf.pmpw":
    case "sf.satpm":
      return ["first_light", "both_agree"];

    case "sf.glitchf":
    case "sf.metas":
    case "sf.drives":
    case "sf.floatz":
    case "sf.pullw":
    case "sf.zprop":
    case "sf.contn":
    case "sf.stren":
      return ["first_light", "both_agree"];

    case "sf.xyr":
    case "sf.yxr":
    case "sf.escp":
    case "sf.date":
    case "sf.ucast":
    case "sf.barack":
    case "sf.wrap":
    case "sf.pktg":
      return ["first_light", "both_agree"];

    case "sf.lsu2":
    case "sf.brp":
    case "sf.dcp":
    case "sf.icp":
    case "sf.fpup":
    case "sf.ldf":
    case "sf.pfq":
    case "sf.stl2":
      return ["first_light", "both_agree"];

    case "sf.minr":
    case "sf.holb":
    case "sf.west":
    case "sf.nrth":
    case "sf.adpt":
    case "sf.vali":
    case "sf.hopc":
    case "sf.turnc":
      return ["first_light", "both_agree"];

    case "sf.wfi":
    case "sf.vmf":
    case "sf.pmpx":
    case "sf.pmpc":
    case "sf.henvc":
    case "sf.mtimeh":
    case "sf.mstat":
    case "sf.mepcr":
      return ["first_light", "both_agree"];

    case "sf.llsc":
    case "sf.scfl":
    case "sf.amoa":
    case "sf.amos":
    case "sf.excl":
    case "sf.rawr":
    case "sf.warw":
    case "sf.waww":
      return ["first_light", "both_agree"];

    case "sf.cons":
    case "sf.prim":
    case "sf.ess":
    case "sf.petr":
    case "sf.cov2":
    case "sf.impl":
    case "sf.qexp":
    case "sf.ucov":
      return ["first_light", "both_agree"];

    case "sf.tsu":
    case "sf.thld":
    case "sf.tcq":
    case "sf.jitt":
    case "sf.cdc":
    case "sf.pw":
    case "sf.asyn":
    case "sf.retim":
      return ["first_light", "both_agree"];

    case "sf.sth":
    case "sf.est":
    case "sf.vcz":
    case "sf.vco":
    case "sf.cthru":
    case "sf.ageq":
    case "sf.priq":
    case "sf.wh":
      return ["first_light", "both_agree"];

    case "sf.ha":
    case "sf.fa2":
    case "sf.rca":
    case "sf.cla2":
    case "sf.mux4":
    case "sf.dec3":
    case "sf.enc4":
    case "sf.absv":
      return ["first_light", "both_agree"];

    case "sf.lsq":
    case "sf.stq":
    case "sf.iqf":
    case "sf.robn":
    case "sf.byp2":
    case "sf.kill2":
    case "sf.stal2":
    case "sf.flsh2":
      return ["first_light", "both_agree"];

    case "sf.bne2":
    case "sf.blt2":
    case "sf.aluctl":
    case "sf.jtar":
    case "sf.ldsext":
    case "sf.stbe":
    case "sf.pchk":
    case "sf.trapg":
      return ["first_light", "both_agree"];

    case "sf.odor":
    case "sf.wand":
    case "sf.pup":
    case "sf.pdn":
    case "sf.hiz2":
    case "sf.str0":
    case "sf.xdet":
    case "sf.keep2":
      return ["first_light", "both_agree"];

    case "sf.wbfill":
    case "sf.vicb":
    case "sf.dirinv":
    case "sf.mesi2":
    case "sf.plru2":
    case "sf.mshr2":
    case "sf.pref2":
    case "sf.tlb2":
      return ["first_light", "both_agree"];

    case "sf.skid2":
    case "sf.crd2":
    case "sf.rr2":
    case "sf.prio2":
    case "sf.beat2":
    case "sf.stallv":
    case "sf.flit2":
    case "sf.qos2":
      return ["first_light", "both_agree"];

    case "sf.wake2":
    case "sf.ren2":
    case "sf.free2":
    case "sf.iss2":
    case "sf.cmmt2":
    case "sf.sqsh2":
    case "sf.raw2":
    case "sf.btb2":
      return ["first_light", "both_agree"];

    case "sf.bge2":
    case "sf.bltu2":
    case "sf.slti2":
    case "sf.andi2":
    case "sf.ori2":
    case "sf.csrr2":
    case "sf.csrw2":
    case "sf.fence2":
      return ["first_light", "both_agree"];

    case "sf.retry2":
    case "sf.nack2":
    case "sf.ack2":
    case "sf.tail2":
    case "sf.route2":
    case "sf.hop2":
    case "sf.turn2":
    case "sf.token2":
      return ["first_light", "both_agree"];

    case "sf.waw2":
    case "sf.war2":
    case "sf.snoop2":
    case "sf.incl3":
    case "sf.owner2":
    case "sf.way2":
    case "sf.inv2":
    case "sf.clean2":
      return ["first_light", "both_agree"];

    case "sf.slack2":
    case "sf.skew2":
    case "sf.mtbf2":
    case "sf.sync2":
    case "sf.latch2":
    case "sf.recov2":
    case "sf.duty2":
    case "sf.glitch2":
      return ["first_light", "both_agree"];

    case "sf.burst2":
    case "sf.id2":
    case "sf.req2":
    case "sf.resp2":
    case "sf.lock2":
    case "sf.split2":
    case "sf.merge2":
    case "sf.fan2":
      return ["first_light", "both_agree"];

    case "sf.xori2":
    case "sf.slli2":
    case "sf.srli2":
    case "sf.lui2":
    case "sf.jalr2":
    case "sf.lb2":
    case "sf.sw2":
    case "sf.ebreak2":
      return ["first_light", "both_agree"];

    case "sf.dmorg2":
    case "sf.absorp2":
    case "sf.idem2":
    case "sf.ident2":
    case "sf.annul2":
    case "sf.dist2":
    case "sf.compl2":
    case "sf.xorid2":
      return ["first_light", "both_agree"];

    case "sf.sat2":
    case "sf.cmp2":
    case "sf.eq2":
    case "sf.neq2":
    case "sf.min2":
    case "sf.max2":
    case "sf.clz2":
    case "sf.rev2":
      return ["first_light", "both_agree"];

    case "sf.nm2":
    case "sf.vil2":
    case "sf.vih2":
    case "sf.vol2":
    case "sf.voh2":
    case "sf.fan3":
    case "sf.tau2":
    case "sf.slew2":
      return ["first_light", "both_agree"];

    case "sf.age3":
    case "sf.wake3":
    case "sf.rob3":
    case "sf.iq3":
    case "sf.fwd3":
    case "sf.stall3":
    case "sf.flush3":
    case "sf.pred3":
      return ["first_light", "both_agree"];

    case "sf.cred2":
    case "sf.vc2":
    case "sf.rtry2":
    case "sf.tmo2":
    case "sf.bpres2":
    case "sf.adec2":
    case "sf.arb2":
    case "sf.skid3":
      return ["first_light", "both_agree"];

    case "sf.tag2":
    case "sf.way3":
    case "sf.set2":
    case "sf.lru2":
    case "sf.mesi3":
    case "sf.inv3":
    case "sf.wb2":
    case "sf.fill2":
      return ["first_light", "both_agree"];

    case "sf.pc2":
    case "sf.imm2":
    case "sf.alu3":
    case "sf.beq2":
    case "sf.lw2":
    case "sf.sw3":
    case "sf.csr2":
    case "sf.trap2":
      return ["first_light", "both_agree"];

    case "sf.ras2":
    case "sf.btb3":
    case "sf.ren3":
    case "sf.free3":
    case "sf.iss3":
    case "sf.kill3":
    case "sf.cmmt3":
    case "sf.sqsh3":
      return ["first_light", "both_agree"];

    case "sf.flit3":
    case "sf.qos3":
    case "sf.token3":
    case "sf.route3":
    case "sf.hop3":
    case "sf.turn3":
    case "sf.nack3":
    case "sf.ack3":
      return ["first_light", "both_agree"];

    case "sf.hold2":
    case "sf.setup2":
    case "sf.jitter2":
    case "sf.cdc2":
    case "sf.meta2":
    case "sf.async2":
    case "sf.pulse2":
    case "sf.edge2":
      return ["first_light", "both_agree"];

    case "sf.mshr3":
    case "sf.tlb3":
    case "sf.pref3":
    case "sf.snoop3":
    case "sf.dirty2":
    case "sf.victim2":
    case "sf.line2":
    case "sf.excl2":
      return ["first_light", "both_agree"];

    case "sf.reg2":
    case "sf.dec2":
    case "sf.auipc2":
    case "sf.jal2":
    case "sf.bne3":
    case "sf.slt2":
    case "sf.mul2":
    case "sf.abi2":
      return ["first_light", "both_agree"];

    case "sf.noise2":
    case "sf.glitch3":
    case "sf.tri2":
    case "sf.od2":
    case "sf.hyst2":
    case "sf.zdet2":
    case "sf.maj2":
    case "sf.schmitt2":
      return ["first_light", "both_agree"];

    case "sf.beat3":
    case "sf.burst3":
    case "sf.id3":
    case "sf.cred3":
    case "sf.vc3":
    case "sf.lock3":
    case "sf.split3":
    case "sf.rdy3":
      return ["first_light", "both_agree"];

    case "sf.cla3":
    case "sf.rot2":
    case "sf.pop3":
    case "sf.bcd2":
    case "sf.crc2":
    case "sf.lut2":
    case "sf.cmp3":
    case "sf.shl2":
      return ["first_light", "both_agree"];

    case "sf.lsq2":
    case "sf.stq2":
    case "sf.byp3":
    case "sf.raw3":
    case "sf.fwd2":
    case "sf.rob2":
    case "sf.iq2":
    case "sf.wake4":
      return ["first_light", "both_agree"];

    case "sf.merge3":
    case "sf.wide2":
    case "sf.req3":
    case "sf.resp3":
    case "sf.arb3":
    case "sf.skid4":
    case "sf.flit4":
    case "sf.qos4":
      return ["first_light", "both_agree"];

    case "sf.div3":
    case "sf.rem2":
    case "sf.fence3":
    case "sf.ecall2":
    case "sf.mux2":
    case "sf.isa2":
    case "sf.sub2":
    case "sf.add3":
      return ["first_light", "both_agree"];

    case "sf.sop2":
    case "sf.pos2":
    case "sf.prime2":
    case "sf.cov3":
    case "sf.nand4":
    case "sf.nor4":
    case "sf.dist3":
    case "sf.compl3":
      return ["first_light", "both_agree"];

    case "sf.tag3":
    case "sf.way4":
    case "sf.set3":
    case "sf.lru3":
    case "sf.mesi4":
    case "sf.inv4":
    case "sf.wb3":
    case "sf.fill3":
      return ["first_light", "both_agree"];

    case "sf.moore2":
    case "sf.mealy2":
    case "sf.onehot2":
    case "sf.jk2":
    case "sf.sr2":
    case "sf.toggle2":
    case "sf.traffic2":
    case "sf.mutex2":
      return ["first_light", "both_agree"];

    case "sf.beat4":
    case "sf.burst4":
    case "sf.id4":
    case "sf.cred4":
    case "sf.vc4":
    case "sf.lock4":
    case "sf.split4":
    case "sf.rdy2":
      return ["first_light", "both_agree"];

    case "sf.pred2":
    case "sf.btb4":
    case "sf.flush2":
    case "sf.stall2":
    case "sf.haz2":
    case "sf.fwd4":
    case "sf.kill4":
    case "sf.wb4":
      return ["first_light", "both_agree"];

    case "sf.pc3":
    case "sf.imm3":
    case "sf.alu4":
    case "sf.beq3":
    case "sf.lw3":
    case "sf.sw4":
    case "sf.csr3":
    case "sf.trap3":
      return ["first_light", "both_agree"];

    case "sf.setup3":
    case "sf.hold3":
    case "sf.skew3":
    case "sf.meta3":
    case "sf.sync3":
    case "sf.async3":
    case "sf.edge3":
    case "sf.latch3":
      return ["first_light", "both_agree"];

    case "sf.noise3":
    case "sf.glitch4":
    case "sf.tri3":
    case "sf.od3":
    case "sf.hyst3":
    case "sf.zdet3":
    case "sf.maj4":
    case "sf.schmitt3":
      return ["first_light", "both_agree"];

    case "sf.tag4":
    case "sf.way5":
    case "sf.set4":
    case "sf.lru4":
    case "sf.mesi5":
    case "sf.inv5":
    case "sf.wb5":
    case "sf.fill4":
      return ["first_light", "both_agree"];

    case "sf.token4":
    case "sf.route4":
    case "sf.hop4":
    case "sf.turn4":
    case "sf.nack4":
    case "sf.ack4":
    case "sf.skid5":
    case "sf.flit5":
      return ["first_light", "both_agree"];

    case "sf.nmos2":
    case "sf.pmos2":
    case "sf.pass2":
    case "sf.ratio2":
    case "sf.aoi2":
    case "sf.oai2":
    case "sf.tg2":
    case "sf.keeper2":
      return ["first_light", "both_agree"];
    default:
      return [];
  }
}
