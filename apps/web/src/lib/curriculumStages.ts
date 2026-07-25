import { t, type LocaleId, configuredLocale } from "./i18n";
import { stageCopy } from "./stageCopy";
import { missionCopy } from "./missionCopy";
/**
 * Stage-locked curriculum spine.
 * Cert (stage 0) stays in CERTIFICATION_CAPSULE_IDS.
 * Post-cert content unlocks one stage at a time — not the whole path dump.
 */
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

export type CurriculumStageId =
  | "foundations"
  | "boolean"
  | "sequential"
  | "width"
  | "structure"
  | "rv32i_build"
  | "pipeline";

export type CurriculumStage = {
  id: CurriculumStageId;
  index: number;
  title: string;
  blurb: string;
  /** Capsules playable while this stage is current (and all prior complete). */
  capsuleIds: string[];
  /**
   * Subset that must be cleared to open the next stage.
   * Empty = stage is elective garnish (should not block).
   */
  requiredIds: string[];
  /** Continuous lab story for the stage (Quest banner). */
  narrative: string;
  /** Ordered “lab path” through required (and key) capsules. */
  labPath: string[];
  /** Boss capsule that caps the stage story. */
  bossId: string;
};

/** Ordered spine after certification. */
export const CURRICULUM_STAGES: CurriculumStage[] = [
  {
    id: "boolean",
    index: 1,
    title: "Boolean craft",
    blurb: "Law: Mux, SOP/PLA, K-map, shifts — clean combinational thinking on Living Device. Make Chip when a slice is reusable; electives deepen CMOS/hazards.",
    narrative: "Lab 1 — Combinational craft on Living Device in three beats: (1) select→cover — ALU XOR/OR, OR-of-ANDs, K-map, PLA majority; (2) encode/decode/memory — priority encode, 2-to-4 one-hot, ROM/LUT; (3) compare & steer — 1-bit GT, IEEE float-order desk, then shift2 boss. Control a function, compress it, then steer bits — lamps stay the honesty check. Electives on this stage: static-1/static-0/dynamic hazard desks and CMOS inverter/NAND atoms (plus valid-levels) — closed-tool/living desks on purpose, still Living Device law Later. Mealy/Moore and bus electives wait on sequential/structure stages on Living Device. Bus electives (tri-state/open-drain) wait on structure stage on Living Device. Branch-predict waits on pipeline stage on Living Device. Optional Gate-2 transfer catalog on Living Device: Maxterm/POS duals and two-level vs multi-level factoring; Prime implicants and essential primes; Quine–McCluskey tabular covering; Two's complement and parity/Hamming ECC intuition; BCD/excess-3 and CRC/LFSR checks; Sign-magnitude and saturation arithmetic; One-hot vs binary FSM area tradeoffs; Logical effort and charge-sharing honesty; FO4 delay yardsticks and fanout-of-4 path budgets; Antenna diodes and design-rule/via enclosure honesty; Current mirrors and Miller phase-margin intuition.",
    labPath: ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
    bossId: "sf.shift2",
    capsuleIds: [
      "sf.alu-bit",
      "sf.zero-detect",
      "sf.or-red",
      "sf.dual",
      "sf.xor-rd",
      "sf.raid-p",
      "sf.mirror",
      "sf.s1-cov",
      "sf.and-red",
      "sf.fclass",
      "sf.norm-l",
      "sf.clz-b",
      "sf.lt2",
      "sf.ge2",
      "sf.ctz-b",
      "sf.s0-cov",
      "sf.dmorg",
      "sf.prio-t",
      "sf.pop-2",
      "sf.csa",
      "sf.rnd-s",
      "sf.mul-s",
      "sf.xprop",
      "sf.branch-eq",
      "sf.kill-f",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.rob-f",
      "sf.ld-kill",
      "sf.ras-pu",
      "sf.stk-pu",
      "sf.eq-w2",
      "sf.eq-fd",
      "sf.fullc",
      "sf.irq-mask",
      "sf.plic-c",
      "sf.nmi",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.stlb-m",
      "sf.g-bit",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.ipi",
      "sf.jtag-t",
      "sf.bscan-c",
      "sf.tlb-sh",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.por",
      "sf.mip-bit",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.mepc-sv",
      "sf.mtval-z",
      "sf.mtval",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.csr-we",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.imm-mux",
      "sf.lui-hi",
      "sf.auipc",
      "sf.sign-ext",
      "sf.alu-or",
      "sf.mux21",
      "sf.distrib",
      "sf.shannon",
      "sf.mux41",
      "sf.demux12",
      "sf.demux14",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.unate",
      "sf.shift2",
      "sf.srl2",
      "sf.sra2",
      "sf.sll2",
      "sf.barrel2",
      "sf.rotate2",
      "sf.rom-lut",
      "sf.pri-enc",
      "sf.dec24",
      "sf.cmp-gt",
      "sf.slt-bit",
      "sf.comp2",
      "sf.cmp-eq",
      "sf.parity3",
      "sf.ecc-par",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.bist-g",
      "sf.parity-even",
      "sf.crc-n",
      "sf.wired-or",
      "sf.od-w",
      "sf.cont-x",
      "sf.glitch-filter",
      "sf.maj3",
      "sf.debounce2",
      "sf.bnce",
      "sf.schmitt-t",
      "sf.hyst",
      "sf.noise-m",
      "sf.vih-n",
      "sf.nbud",
      "sf.voh",
      "sf.vih",
      "sf.trip-p",
      "sf.noise-l",
      "sf.vil-n",
      "sf.vol",
      "sf.vil",
      "sf.code-and",
      "sf.casez",
      "sf.synth",
      "sf.uniq",
      "sf.prio",
      "sf.gp-bit",
      "sf.cla-cout",
      "sf.sat-ad",
      "sf.dcx",
      "sf.bcd-cy",
      "sf.sub-bin",
      "sf.full-sub",
      "sf.chisel-hdl",
      "sf.or-cover",
      "sf.absorb",
      "sf.quine",
      "sf.consen",
      "sf.static-hazard",
      "sf.mag-compare",
      "sf.barrel-shifter",
      "sf.linker-elf",
      "sf.yosys-fpga",
      "sf.openroad-flow",
      "sf.formal-bmc",
      "sf.ic3-pdr",
      "sf.k-induction",
      "sf.equiv-lec",
      "sf.priority-encoder",
      "sf.lfsr-crc",
      "sf.static-0-hazard",
      "sf.dynamic-hazard",
      "sf.cmos-inv",
      "sf.passp",
      "sf.ratio",
      "sf.clk-gate",
      "sf.div2",
      "sf.lfsr-t",
      "sf.gfree",
      "sf.skew",
      "sf.jit",
      "sf.reconv",
      "sf.hold-x",
      "sf.unc",
      "sf.setup-x",
      "sf.fpath",
      "sf.mcyc",
      "sf.slack",
      "sf.minp",
      "sf.sync-r",
      "sf.pll-lk",
      "sf.duty",
      "sf.series-n",
      "sf.foot",
      "sf.pseudo",
      "sf.leak",
      "sf.stackp",
      "sf.push-pull",
      "sf.fanout2",
      "sf.elmore",
      "sf.fo4",
      "sf.drv-ok",
      "sf.vsat",
      "sf.fan-i",
      "sf.term",
      "sf.pull-u",
      "sf.wire-o",
      "sf.pd-en",
      "sf.diff-rx",
      "sf.lvds",
      "sf.cmos-nor",
      "sf.aoi21",
      "sf.oai22",
      "sf.aoi22",
      "sf.tg-en",
      "sf.weak-1",
      "sf.bus-h",
      "sf.weak-0",
      "sf.tg-ps",
      "sf.pass-n",
      "sf.keeper",
      "sf.chrg",
      "sf.domino",
      "sf.oai21",
      "sf.cmos-nand",
      "sf.clock-power-gate",
      "sf.dvfs-island",
      "sf.retention-ff",
      "sf.em-ir-drop",
      "sf.voltage",
      "sf.fp-order",
    ],
    requiredIds: ["sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"],
  },
  {
    id: "sequential",
    index: 2,
    title: "Sequential & timing",
    blurb: "Law: State, edges, counters, UART sample, timing contracts on Living Device clocks and lamps. Electives deepen Mealy/Moore and CDC; Gate-2 stays optional.",
    narrative: "Lab 2 — Time on Living Device in four MIT beats: (1) count/encode — 2-bit→4-bit→Gray→one-hot ring; (2) edges & FSMs — rise detect, traffic, mutex SAFE, Mealy-10; (3) memory cells & timing — SR latch, JK, capture window, setup/hold desk; (4) CDC & off-chip — two-flop sync, metastability desk, UART sample shift. Clock is the contract lamps obey — finish a beat before rushing the boss Earlier. CMOS atoms stay inspectable in sealed guts; hazard desks remain optional closed-tool depth on Living Device. Bus electives stay on structure stage; Living Device lamps still decide. Branch-predict elective opens with pipeline pressure on Living Device. Optional Gate-2 transfer catalog on Living Device: Clock gating, STA false paths, and multicycle exceptions; Power gating and IR-drop awareness; Switch debounce and ring/Johnson counters; MTBF synchronizer depth, setup/hold slack, and clock jitter/duty; Master-slave/SR/D latches, ICG gated clocks, clock-tree skew, and PLL lock; Time borrowing and decap/grid-noise awareness; OCV/CRPR, min/max delay, and contamination tcd; Metastability windows and POR/brownout gating; Sample-and-hold aperture jitter.",
    labPath: ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
    bossId: "sf.uart-shift",
    capsuleIds: [
      "sf.reg-hold",
      "sf.clk-en",
      "sf.retain-en",
      "sf.keeper",
      "sf.leak",
      "sf.chrg",
      "sf.domino",
      "sf.tg-ps",
      "sf.pass-n",
      "sf.ratio",
      "sf.passp",
      "sf.weak-1",
      "sf.pseudo",
      "sf.pull-u",
      "sf.wire-o",
      "sf.pd-en",
      "sf.bus-h",
      "sf.cont-x",
      "sf.weak-0",
      "sf.clk-gate",
      "sf.foot",
      "sf.div2",
      "sf.gfree",
      "sf.skew",
      "sf.jit",
      "sf.reconv",
      "sf.hold-x",
      "sf.unc",
      "sf.pll-lk",
      "sf.mem-bit",
      "sf.byte-we",
      "sf.store-sz",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.load-al",
      "sf.st-buf",
      "sf.rob-rt",
      "sf.flist",
      "sf.rename",
      "sf.rob-f",
      "sf.lsq-o",
      "sf.lsq-s",
      "sf.lsq-l",
      "sf.ld-kill",
      "sf.st-fwd",
      "sf.lsq-f",
      "sf.replay",
      "sf.alu-i",
      "sf.iss-p",
      "sf.iq-e",
      "sf.dirty-bit",
      "sf.cache-repl",
      "sf.pref",
      "sf.victim",
      "sf.way-l",
      "sf.c-wb",
      "sf.pte-d",
      "sf.raid-p",
      "sf.mirror",
      "sf.refresh",
      "sf.mshr-a",
      "sf.mshr-f",
      "sf.crit-w",
      "sf.l2-m",
      "sf.line-f",
      "sf.way-pr",
      "sf.bist-g",
      "sf.row-hit",
      "sf.bank-cf",
      "sf.mesi-m",
      "sf.moesi-o",
      "sf.mesi-i",
      "sf.snoop-h",
      "sf.c-inv",
      "sf.mesi-e",
      "sf.mesi-s",
      "sf.dir-o",
      "sf.inv-ack",
      "sf.dir-ow",
      "sf.ipi",
      "sf.wbuf-fire",
      "sf.fifo-flag",
      "sf.store-fwd",
      "sf.jk-ff",
      "sf.d-latch",
      "sf.t-ff",
      "sf.d-en",
      "sf.sr-nor",
      "sf.counter2",
      "sf.pwm2",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.pc-inc",
      "sf.jal-link",
      "sf.ras-pu",
      "sf.wb-sel3",
      "sf.lui-hi",
      "sf.auipc",
      "sf.jalr-base",
      "sf.ras-po",
      "sf.irq-mask",
      "sf.plic-c",
      "sf.nmi",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.stlb-m",
      "sf.g-bit",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.tlb-sh",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.mip-bit",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.mepc-sv",
      "sf.mtval-z",
      "sf.mtval",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.csr-we",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.branch-eq",
      "sf.kill-f",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.eq-w2",
      "sf.eq-fd",
      "sf.fullc",
      "sf.uniq",
      "sf.fclass",
      "sf.norm-l",
      "sf.stack-ptr",
      "sf.stk-pu",
      "sf.bin2gray",
      "sf.gray-bin",
      "sf.gray-inc",
      "sf.gray-sync",
      "sf.counter4",
      "sf.gray2",
      "sf.gray-n",
      "sf.genc",
      "sf.ring3",
      "sf.johnson3",
      "sf.shift-reg",
      "sf.lfsr3",
      "sf.crc-n",
      "sf.lfsr-t",
      "sf.piso2",
      "sf.sipo2",
      "sf.uart-shift",
      "sf.edge-rise",
      "sf.edge-both",
      "sf.setup-live",
      "sf.duty",
      "sf.setup-x",
      "sf.fpath",
      "sf.mcyc",
      "sf.slack",
      "sf.minp",
      "sf.setup-hold",
      "sf.timing-diagram",
      "sf.atpg-patterns",
      "sf.sta-signoff",
      "sf.reset-cdc",
      "sf.jtag-scan",
      "sf.boundary-scan",
      "sf.vga-ps2",
      "sf.cache-write-tlb",
      "sf.ecc-hamming",
      "sf.page-table-walk",
      "sf.iommu-map",
      "sf.hbm-stack",
      "sf.dram-ctrl",
      "sf.flash-ftl",
      "sf.ddr5-train",
      "sf.mbist-patterns",
      "sf.rowhammer-trr",
      "sf.cxl-link",
      "sf.cxl-mem",
      "sf.ucie-retimer",
      "sf.amba-chi",
      "sf.noc-qos",
      "sf.directory-coher",
      "sf.mesi-protocol",
      "sf.mesi-coherence",
      "sf.split-cache",
      "sf.timing-delay",
      "sf.meta-sync",
      "sf.seq-10",
      "sf.traffic",
      "sf.mutex-light",
      "sf.onehot-ok",
      "sf.hamp",
      "sf.safe-f",
      "sf.illeg",
      "sf.therm",
      "sf.bin-oh",
      "sf.fsm-toggle",
      "sf.sr-hold",
      "sf.jk-tog",
      "sf.moore-out",
      "sf.rst-s",
      "sf.ufsm",
      "sf.mealy-out",
      "sf.vend",
      "sf.ovlap",
      "sf.fsm-door",
      "sf.mealy-moore",
      "sf.johnson-ring",
      "sf.onehot-encode",
      "sf.two-ff",
      "sf.por-sync",
      "sf.async-rst",
      "sf.sync-r",
      "sf.por",
      "sf.cdc-pulse",
      "sf.cdc-h",
      "sf.uart-bit",
      "sf.spi-mo",
      "sf.spi-mi",
      "sf.uart-st",
      "sf.uart-rx",
      "sf.uart-tx",
      "sf.uart-sp",
      "sf.spi-fire",
      "sf.i2c-st",
      "sf.i2c-sp",
      "sf.jtag-t",
      "sf.bscan-c",
      "sf.i2s-lr",
      "sf.lvds",
      "sf.qspi-cs",
      "sf.apb-psel",
      "sf.apb-e",
      "sf.wb-c",
      "sf.ahb-rdy",
      "sf.ahb-t",
      "sf.tl-a",
      "sf.tl-c",
      "sf.tl-d",
      "sf.axi-r",
      "sf.b-fire",
      "sf.excl-ok",
      "sf.resp-d",
      "sf.resp-s",
      "sf.bid-m",
      "sf.w-fire",
      "sf.narrow",
      "sf.wstrb",
      "sf.aw-fire",
      "sf.awc",
      "sf.region",
      "sf.axp",
      "sf.axc",
      "sf.lock-ax",
      "sf.axi-b",
      "sf.axi-ex",
      "sf.axsize",
      "sf.dnsz",
      "sf.upsz",
      "sf.awbrst",
      "sf.wrap-b",
      "sf.awlen",
      "sf.i2c-ack",
      "sf.can-arb",
      "sf.glitch-filter",
      "sf.maj3",
      "sf.pop-2",
      "sf.csa",
      "sf.rnd-s",
      "sf.mul-s",
      "sf.xprop",
      "sf.clz-b",
      "sf.lt2",
      "sf.ge2",
      "sf.ctz-b",
      "sf.bcd-cy",
      "sf.sat-ad",
      "sf.dcx",
      "sf.debounce2",
      "sf.bnce",
      "sf.schmitt-t",
      "sf.hyst",
      "sf.diff-rx",
      "sf.noise-m",
      "sf.vih-n",
      "sf.nbud",
      "sf.voh",
      "sf.vsat",
      "sf.vih",
      "sf.trip-p",
      "sf.noise-l",
      "sf.vil-n",
      "sf.vol",
      "sf.vil",
      "sf.cdc-reconverge",
    ],
    requiredIds: ["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"],
  },
  {
    id: "width",
    index: 3,
    title: "N-bit datapath",
    blurb: "Law: Bit→nibble ALU, ripple vs CLA, regfile scale on Living Device. Electives deepen AMAT/locality; Gate-2 transfer stays optional.",
    narrative: "Lab 3 — Width on Living Device in three MIT beats: (1) bit→nibble — ALU bit-slice then 4-bit ALU; (2) add & speed — 2-bit ripple, 4-bit ripple, CLA vs ripple desk; (3) store & scale — 4-slot regfile, then 8-bit ALU boss. Stamp Make Chip slices — same laws, more wires, same lamp truth. Electives: open-drain/tri-state/noise-margin desks — fanout and bus honesty still decide at width on Living Device; CMOS atoms from earlier stages stay inspectable in sealed guts. Hazard electives from boolean remain optional closed-tool depth on Living Device. Mealy/Moore stays on sequential electives on Living Device. Branch-predict waits on pipeline on Living Device. Optional Gate-2 transfer catalog on Living Device: Direct-mapped vs set-associative tag/valid hits; Write buffers and critical-word-first fills; Carry-lookahead generate/propagate and barrel shifters; Booth/Wallace multiply and overflow detect; Seven-segment decode and restoring dividers; Directory MESI scaling; Latchup/guard-ring awareness; Elmore RC wire delay and repeater insertion; Soft-error/SEU and ECC scrub intuition; SAR/flash ADCs and R-2R DACs.",
    labPath: ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
    bossId: "sf.alu-w8",
    capsuleIds: [
      "sf.alu-bit",
      "sf.zero-detect",
      "sf.or-red",
      "sf.dual",
      "sf.xor-rd",
      "sf.unate",
      "sf.shannon",
      "sf.raid-p",
      "sf.mirror",
      "sf.s1-cov",
      "sf.absorb",
      "sf.consen",
      "sf.and-red",
      "sf.distrib",
      "sf.fclass",
      "sf.norm-l",
      "sf.clz-b",
      "sf.lt2",
      "sf.ge2",
      "sf.ctz-b",
      "sf.s0-cov",
      "sf.dmorg",
      "sf.prio-t",
      "sf.pop-2",
      "sf.csa",
      "sf.rnd-s",
      "sf.mul-s",
      "sf.xprop",
      "sf.branch-eq",
      "sf.kill-f",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.rob-f",
      "sf.ld-kill",
      "sf.ras-pu",
      "sf.stk-pu",
      "sf.eq-w2",
      "sf.eq-fd",
      "sf.uniq",
      "sf.irq-mask",
      "sf.plic-c",
      "sf.nmi",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.stlb-m",
      "sf.g-bit",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.ipi",
      "sf.tlb-sh",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.por",
      "sf.mip-bit",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.mepc-sv",
      "sf.mtval-z",
      "sf.mtval",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.csr-we",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.slt-bit",
      "sf.comp2",
      "sf.imm-mux",
      "sf.lui-hi",
      "sf.auipc",
      "sf.sign-ext",
      "sf.sra2",
      "sf.add2",
      "sf.synth",
      "sf.fullc",
      "sf.sub-bin",
      "sf.full-sub",
      "sf.rca2",
      "sf.gp-bit",
      "sf.cla-cout",
      "sf.sat-ad",
      "sf.dcx",
      "sf.bcd-cy",
      "sf.alu-w4",
      "sf.add-w4",
      "sf.reg-w4",
      "sf.alu-w8",
      "sf.cla-idea",
      "sf.open-drain",
      "sf.od-and",
      "sf.pull-u",
      "sf.wire-o",
      "sf.pd-en",
      "sf.od-w",
      "sf.cont-x",
      "sf.wired-or",
      "sf.tri-read",
      "sf.z-det",
      "sf.noise-l",
      "sf.vil-n",
      "sf.vol",
      "sf.vil",
      "sf.bus-h",
      "sf.term",
      "sf.diff-rx",
      "sf.lvds",
      "sf.noise-m",
      "sf.vih-n",
      "sf.nbud",
      "sf.voh",
      "sf.vih",
      "sf.trip-p",
      "sf.fanout2",
      "sf.elmore",
      "sf.fo4",
      "sf.drv-ok",
      "sf.vsat",
      "sf.fan-i",
      "sf.noise-fanout",
      "sf.schmitt-pull",
      "sf.debounce-sync",
      "sf.watchdog-por",
      "sf.gpio-pinmux",
      "sf.pll-adc",
      "sf.frac-pll",
      "sf.gpio-irq",
      "sf.sar-dac",
      "sf.tri-state",
      "sf.sel-oe-drive",
      "sf.spi-fire",
      "sf.i2c-st",
      "sf.i2c-sp",
      "sf.spi-mo",
      "sf.spi-mi",
      "sf.jtag-t",
      "sf.bscan-c",
      "sf.i2s-lr",
      "sf.qspi-cs",
      "sf.apb-psel",
      "sf.apb-e",
      "sf.wb-c",
      "sf.ahb-rdy",
      "sf.ahb-t",
      "sf.tl-a",
      "sf.tl-c",
      "sf.tl-d",
      "sf.axi-r",
      "sf.b-fire",
      "sf.excl-ok",
      "sf.resp-d",
      "sf.resp-s",
      "sf.bid-m",
      "sf.w-fire",
      "sf.narrow",
      "sf.wstrb",
      "sf.aw-fire",
      "sf.awc",
      "sf.region",
      "sf.axp",
      "sf.axc",
      "sf.lock-ax",
      "sf.axi-b",
      "sf.axi-ex",
      "sf.axsize",
      "sf.dnsz",
      "sf.upsz",
      "sf.awbrst",
      "sf.wrap-b",
      "sf.awlen",
      "sf.i2c-ack",
      "sf.can-arb",
      "sf.parity3",
      "sf.ecc-par",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.bist-g",
      "sf.parity-even",
      "sf.crc-n",
      "sf.glitch-filter",
      "sf.maj3",
      "sf.debounce2",
      "sf.bnce",
      "sf.schmitt-t",
      "sf.hyst",
    ],
    requiredIds: ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
  },
  {
    id: "structure",
    index: 4,
    title: "Processor structure",
    blurb: "Law: Single-cycle map, PC mux, regfile, handshakes, cache intuition on Living Device. Seal blocks under demand; electives deepen buses/DFT.",
    narrative: "Lab 4 — Processor structure on Living Device in three MIT beats: (1) name the cycle — WB mux, single-cycle map desk, next-PC branch; (2) memory hierarchy — WE bit cell, 2-slot regfile, tag-hit lamp, hit/miss desk; (3) flow control — ready/valid fire, handshake boss. Seal blocks under demand before pipeline pressure. Electives: tri-state/open-drain/noise-margin desks — four-state bus honesty on Living Device. CMOS pMOS/nMOS guts stay inspectable inside sealed chips on Living Device. Optional hazard/Mealy/Moore desks remain valid closed-tool depth before pipeline pressure on Living Device. Branch-predict elective opens next on the pipeline stage on Living Device. Open-collector/wired-OR bus rules stay honest on Living Device beside tri-state discipline. Optional Gate-2 transfer catalog on Living Device: Write-through vs write-back and compulsory/conflict misses; Scan-chain DFT and stuck-at ATPG intuition; JTAG boundary-scan and LFSR BIST; Virtual memory/TLB walks and ECC SECDED; I2C/SPI/PWM and unaligned byte-lane discipline; SerDes 8b/10b and AXI ready/valid; Termination and handshake-FSM protocols; LVDS differential pairs and TTL/LVCMOS level honesty; March MBIST and transition/path-delay faults; Row hammer and chipkill ECC.",
    labPath: ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"],
    bossId: "sf.handshake",
    capsuleIds: [
      "sf.datapath1",
      "sf.branch-pc",
      "sf.br-flush",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.btb-hit",
      "sf.ras-po",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.kill-f",
      "sf.pc-inc",
      "sf.jal-link",
      "sf.ras-pu",
      "sf.lui-hi",
      "sf.auipc",
      "sf.jalr-base",
      "sf.irq-mask",
      "sf.plic-c",
      "sf.nmi",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.tlb-sh",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.por",
      "sf.mip-bit",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.mepc-sv",
      "sf.mtval-z",
      "sf.mtval",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.csr-we",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.branch-eq",
      "sf.eq-w2",
      "sf.eq-fd",
      "sf.fullc",
      "sf.uniq",
      "sf.stack-ptr",
      "sf.stk-pu",
      "sf.zero-detect",
      "sf.or-red",
      "sf.dual",
      "sf.xor-rd",
      "sf.unate",
      "sf.shannon",
      "sf.raid-p",
      "sf.mirror",
      "sf.s1-cov",
      "sf.absorb",
      "sf.consen",
      "sf.and-red",
      "sf.distrib",
      "sf.fclass",
      "sf.norm-l",
      "sf.clz-b",
      "sf.lt2",
      "sf.ge2",
      "sf.ctz-b",
      "sf.s0-cov",
      "sf.dmorg",
      "sf.prio-t",
      "sf.pop-2",
      "sf.csa",
      "sf.rnd-s",
      "sf.mul-s",
      "sf.xprop",
      "sf.bcd-cy",
      "sf.sat-ad",
      "sf.dcx",
      "sf.slt-bit",
      "sf.comp2",
      "sf.regfile2",
      "sf.ready-valid",
      "sf.qos",
      "sf.id-cam",
      "sf.wb-c",
      "sf.tl-a",
      "sf.tl-c",
      "sf.tl-d",
      "sf.axi-r",
      "sf.jtag-t",
      "sf.scan-e",
      "sf.bist-g",
      "sf.bscan-c",
      "sf.axi-fire",
      "sf.r-fire",
      "sf.rid-m",
      "sf.w-fire",
      "sf.narrow",
      "sf.wstrb",
      "sf.aw-fire",
      "sf.awc",
      "sf.region",
      "sf.axp",
      "sf.axc",
      "sf.lock-ax",
      "sf.axi-b",
      "sf.axi-ex",
      "sf.axsize",
      "sf.dnsz",
      "sf.upsz",
      "sf.awbrst",
      "sf.wrap-b",
      "sf.awlen",
      "sf.r-last",
      "sf.ar-fire",
      "sf.b-fire",
      "sf.excl-ok",
      "sf.resp-d",
      "sf.resp-s",
      "sf.bid-m",
      "sf.w-last",
      "sf.can-arb",
      "sf.noc-route",
      "sf.beat-two",
      "sf.arbiter2",
      "sf.skid",
      "sf.afifo-f",
      "sf.cdc-h",
      "sf.fpath",
      "sf.gray-e",
      "sf.gray-f",
      "sf.prio3",
      "sf.rr-arb",
      "sf.credit",
      "sf.chi-r",
      "sf.noc-vc",
      "sf.chi-snp",
      "sf.skid-full",
      "sf.credit-ret",
      "sf.sel-oe-drive",
      "sf.spi-fire",
      "sf.i2c-st",
      "sf.i2c-sp",
      "sf.spi-mo",
      "sf.spi-mi",
      "sf.i2s-lr",
      "sf.qspi-cs",
      "sf.apb-psel",
      "sf.apb-e",
      "sf.ahb-rdy",
      "sf.ahb-t",
      "sf.i2c-ack",
      "sf.valid-stall",
      "sf.handshake",
      "sf.async-fifo",
      "sf.sync-fifo-arb",
      "sf.noc-router",
      "sf.tilelink-uh",
      "sf.mipi-csi",
      "sf.can-ctrl",
      "sf.canfd-lin",
      "sf.qspi-flash",
      "sf.i2s-audio",
      "sf.axi-lite",
      "sf.wishbone-classic",
      "sf.apb-bridge",
      "sf.axi-stream",
      "sf.hdmi-link",
      "sf.sd-emmc",
      "sf.pcie-link",
      "sf.cxl-mem",
      "sf.amba-chi",
      "sf.noc-qos",
      "sf.serdes-cdr",
      "sf.link-retry",
      "sf.dll-deskew",
      "sf.serdes-eq",
      "sf.ethernet-mac",
      "sf.wifi-ble-mac",
      "sf.i3c-bus",
      "sf.ucie-die",
      "sf.advanced-packaging",
      "sf.ucie-retimer",
      "sf.usb-device",
      "sf.spi-i2c",
      "sf.uart-pwm",
      "sf.tag-hit",
      "sf.i-hit",
      "sf.l2-h",
      "sf.snoop-h",
      "sf.tlb-ms",
      "sf.tag-way",
      "sf.c-inv",
      "sf.ecc-par",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.tlb-hit",
      "sf.g-bit",
      "sf.stlb-m",
      "sf.way-pr",
      "sf.pfault",
      "sf.pte-v",
      "sf.pte-d",
      "sf.pte-a",
      "sf.pte-u",
      "sf.pte-r",
      "sf.pte-x",
      "sf.pte-w",
      "sf.cache-repl",
      "sf.pref",
      "sf.victim",
      "sf.way-l",
      "sf.c-wb",
      "sf.refresh",
      "sf.mshr-a",
      "sf.mshr-f",
      "sf.crit-w",
      "sf.l2-m",
      "sf.line-f",
      "sf.row-hit",
      "sf.bank-cf",
      "sf.dirty-bit",
      "sf.mesi-m",
      "sf.moesi-o",
      "sf.mesi-i",
      "sf.mesi-e",
      "sf.mesi-s",
      "sf.dir-o",
      "sf.inv-ack",
      "sf.dir-ow",
      "sf.ipi",
      "sf.tag-valid",
      "sf.cache-hit",
      "sf.directory-coher",
      "sf.mesi-protocol",
      "sf.raid-levels",
      "sf.sv39-walk",
      "sf.chipkill-ecc",
      "sf.tlb-shootdown",
      "sf.path-synth",
      "sf.fp-order",
      "sf.wb-mux",
      "sf.rat-m",
      "sf.wb-sel3",
      "sf.mem-bit",
      "sf.byte-we",
      "sf.store-sz",
      "sf.load-al",
      "sf.st-buf",
      "sf.rob-rt",
      "sf.flist",
      "sf.rename",
      "sf.rob-f",
      "sf.lsq-o",
      "sf.lsq-s",
      "sf.lsq-l",
      "sf.ld-kill",
      "sf.st-fwd",
      "sf.lsq-f",
      "sf.replay",
      "sf.alu-i",
      "sf.iss-p",
      "sf.iq-e",
      "sf.wbuf-fire",
      "sf.fifo-flag",
      "sf.store-fwd",
      "sf.tri-state",
      "sf.parity3",
      "sf.parity-even",
      "sf.crc-n",
      "sf.glitch-filter",
      "sf.maj3",
      "sf.debounce2",
      "sf.bnce",
      "sf.schmitt-t",
      "sf.hyst",
      "sf.open-drain",
      "sf.od-and",
      "sf.pull-u",
      "sf.wire-o",
      "sf.pd-en",
      "sf.od-w",
      "sf.cont-x",
      "sf.wired-or",
      "sf.tri-read",
      "sf.z-det",
      "sf.noise-l",
      "sf.vil-n",
      "sf.vol",
      "sf.vil",
      "sf.bus-h",
      "sf.term",
      "sf.diff-rx",
      "sf.lvds",
      "sf.noise-m",
      "sf.vih-n",
      "sf.nbud",
      "sf.voh",
      "sf.vih",
      "sf.trip-p",
      "sf.fanout2",
      "sf.elmore",
      "sf.fo4",
      "sf.drv-ok",
      "sf.vsat",
      "sf.fan-i",
      "sf.noise-fanout",
      "sf.schmitt-pull",
      "sf.debounce-sync",
      "sf.watchdog-por",
      "sf.gpio-pinmux",
      "sf.pll-adc",
      "sf.frac-pll",
      "sf.gpio-irq",
      "sf.sar-dac",
    ],
    requiredIds: ["sf.wb-mux", "sf.datapath1", "sf.branch-pc", "sf.mem-bit", "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"],
  },
  {
    id: "rv32i_build",
    index: 5,
    title: "Build RV32I slice",
    blurb: "Law: Assemble a single-cycle RV datapath on Living Device fabric — not only Core lab. Electives deepen ISA contrast; Gate-2 stays optional.",
    narrative: "Lab 5 — RV32I on Living Device in three MIT beats: (1) decode lanes — opcode/control on canvas; (2) assemble & defend — single-cycle spine scaffold, then explain desk; (3) ISA contrast & prove — x86 micro-op desk, Core lab Sum 1..3. Same fabric as earlier labs — lamps stay the honesty check. Electives: branch-predict, single-cycle map, CPI reflect, and forward-mux desks — control/data-hazard depth on Living Device after Core lab. CMOS guts stay inspectable inside sealed chips on Living Device. Mealy/Moore electives remain available from sequential on Living Device. Bus electives (tri-state/open-drain) remain available from structure on Living Device. Safe FSM illegal-code recovery stays honest on Living Device beside the single-cycle spine. Sign-extend immediates and MMIO byte enables stay honest on Living Device beside the single-cycle spine. Schmitt hysteresis on async inputs stays honest on Living Device beside the single-cycle spine. ICG and master-slave latch honesty stay available as Living Device electives beside the single-cycle spine. Optional Gate-2 transfer catalog on Living Device: CPI equation (ideal + stalls + memory); Trap vector/mret and watchdog/NMI intuition; Macro/micro-fusion intuition; DIBL/stack-effect CMOS guts; IDDQ and aging (NBTI/EM/TDDB) awareness; SSTL/HSTL memory-class I/O.",
    labPath: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
    bossId: "sf.rv32i-build",
    capsuleIds: [
      "sf.rv-decode",
      "sf.zero-detect",
      "sf.or-red",
      "sf.dual",
      "sf.xor-rd",
      "sf.unate",
      "sf.shannon",
      "sf.raid-p",
      "sf.mirror",
      "sf.s1-cov",
      "sf.absorb",
      "sf.consen",
      "sf.and-red",
      "sf.distrib",
      "sf.fclass",
      "sf.norm-l",
      "sf.clz-b",
      "sf.lt2",
      "sf.ge2",
      "sf.ctz-b",
      "sf.s0-cov",
      "sf.dmorg",
      "sf.prio-t",
      "sf.pop-2",
      "sf.csa",
      "sf.rnd-s",
      "sf.mul-s",
      "sf.xprop",
      "sf.crc-n",
      "sf.bcd-cy",
      "sf.sat-ad",
      "sf.dcx",
      "sf.slt-bit",
      "sf.comp2",
      "sf.imm-mux",
      "sf.sign-ext",
      "sf.sra2",
      "sf.pc-inc",
      "sf.jal-link",
      "sf.ras-pu",
      "sf.wb-sel3",
      "sf.lui-hi",
      "sf.auipc",
      "sf.jalr-base",
      "sf.irq-mask",
      "sf.plic-c",
      "sf.nmi",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.stlb-m",
      "sf.g-bit",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.ipi",
      "sf.jtag-t",
      "sf.bscan-c",
      "sf.tlb-sh",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.hyst",
      "sf.vih",
      "sf.trip-p",
      "sf.vih-n",
      "sf.noise-l",
      "sf.vil-n",
      "sf.nbud",
      "sf.vol",
      "sf.vsat",
      "sf.vil",
      "sf.diff-rx",
      "sf.por",
      "sf.mip-bit",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.mepc-sv",
      "sf.mtval-z",
      "sf.mtval",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.csr-we",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.branch-eq",
      "sf.kill-f",
      "sf.eq-w2",
      "sf.eq-fd",
      "sf.fullc",
      "sf.uniq",
      "sf.stack-ptr",
      "sf.stk-pu",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.endian-align",
      "sf.mmio-trap",
      "sf.debug-module",
      "sf.riscv-pmp",
      "sf.crypto-aes",
      "sf.secure-boot",
      "sf.fault-inject",
      "sf.rpmb-auth",
      "sf.iommu-translate",
      "sf.tee-enclave",
      "sf.sbom-supply",
      "sf.hypervisor-vm",
      "sf.nvme-queue",
      "sf.ddr5-train",
      "sf.flash-ftl",
      "sf.tpm-puf",
      "sf.sg-dma",
      "sf.sha-trng",
      "sf.virtio-queue",
      "sf.dma-bus",
      "sf.timer-irq",
      "sf.rtos-task",
      "sf.rust-embedded-rt",
      "sf.devicetree-zephyr",
      "sf.atomics-lrsc",
      "sf.x86-micro",
      "sf.rv32i-sum",
      "sf.branch-predict",
      "sf.btb-ras",
      "sf.spectre-fence",
      "sf.booth-float",
      "sf.scoreboard-csr",
      "sf.hazard-forward",
      "sf.muldiv-unit",
      "sf.fpu-pipe",
      "sf.delay-slot",
      "sf.microcode-stack",
      "sf.datapath1",
      "sf.cpi-reflect",
      "sf.forward-mux",
      "sf.byp-mux",
      "sf.fwd-ab",
      "sf.ld-use",
      "sf.fwd-m",
      "sf.store-fwd",
      "sf.store-sz",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.bist-g",
      "sf.row-hit",
      "sf.rob-ready",
      "sf.rob-rt",
      "sf.flist",
      "sf.rename",
      "sf.rob-f",
      "sf.hazard-or",
      "sf.iq-fl",
      "sf.mem-i",
      "sf.lsq-f",
      "sf.alu-i",
      "sf.iss-p",
      "sf.iq-e",
      "sf.replay",
      "sf.st-buf",
      "sf.lsq-o",
      "sf.lsq-s",
      "sf.lsq-l",
      "sf.ld-kill",
      "sf.st-fwd",
      "sf.br-flush",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.btb-hit",
      "sf.ras-po",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.haz-waw",
      "sf.haz-raw",
      "sf.rat-m",
      "sf.microcode-seq",
      "sf.lsq-store-fwd",
      "sf.store-buffer",
      "sf.rvv-vector",
    ],
    requiredIds: ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
  },
  {
    id: "pipeline",
    index: 6,
    title: "Pipeline & systems",
    blurb: "Law: Hazards, CPI, and life after a working single-cycle core on Living Device. Factory still rewards clean physics; Gate-2 microarch stays optional.",
    narrative: "Lab 6 — Pipeline honesty on Living Device in three MIT beats: (1) fix data hazards — forward mux, load-use stall; (2) name the cost — bubble desk, stall-tax lamp; (3) defend the path — CPI after the bubble, path-synthesis review boss. CPI is a living measurement, not a poster — finish a beat before claiming the factory. Elective: branch-predict desk — control-hazard CPI on Living Device Sealed. CMOS guts from earlier stages stay inspectable; bus electives still enforce four-state honesty on Living Device. Mealy/Moore electives remain available from sequential on Living Device. Bus electives remain available from structure on Living Device. Optional Gate-2 transfer catalog on Living Device: scoreboard/Tomasulo, MESI/TLB, exception/EPC; ILP/SIMD/atomic transfer; Load-to-use stalls, bypass/forwarding, structural hazards, and pipeline bubbles; BTB vs RAS prediction and sequential consistency/TSO; True vs false sharing and loop-buffer/unroll depth; IEEE 754 rounding special cases; Thermometer codes; Store-to-load forwarding and issue-queue wakeup; gshare/TAGE predictors, mispredict recovery, and physical-register free lists; ROB/LSQ full stalls and move-elimination/zeroing idioms; Lockstep/TMR and windowed watchdogs; FPGA bitstream scrub.",
    labPath: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    bossId: "sf.path-synth",
    capsuleIds: ["sf.forward-mux",
      "sf.byp-mux",
      "sf.fwd-ab",
      "sf.store-fwd",
      "sf.store-sz",
      "sf.ecc-cor",
      "sf.secded",
      "sf.ham-sy",
      "sf.bist-g",
      "sf.row-hit",
      "sf.mmio-sel",
      "sf.dma-req",
      "sf.csr-we",
      "sf.mtval",
      "sf.mtval-z",
      "sf.mie-bit",
      "sf.priv-m",
      "sf.satp-m",
      "sf.priv-u",
      "sf.priv-s",
      "sf.irq-t",
      "sf.cause-c",
      "sf.wfi-wt",
      "sf.mtvec-b",
      "sf.vect",
      "sf.tim-irq",
      "sf.msip",
      "sf.mtip",
      "sf.meip",
      "sf.stip",
      "sf.ssip",
      "sf.seip",
      "sf.mtcmp",
      "sf.wdt",
      "sf.bod",
      "sf.hyst",
      "sf.vih",
      "sf.trip-p",
      "sf.vih-n",
      "sf.noise-l",
      "sf.vil-n",
      "sf.nbud",
      "sf.vol",
      "sf.vil",
      "sf.diff-rx",
      "sf.por",
      "sf.mip-bit",
      "sf.nmi",
      "sf.pwm-dy",
      "sf.pwm-f",
      "sf.mret-pc",
      "sf.mret-e",
      "sf.sret",
      "sf.epc-a",
      "sf.ecall",
      "sf.cause-x",
      "sf.trap-e",
      "sf.ebreak",
      "sf.illegal",
      "sf.fence-i",
      "sf.lr-sc",
      "sf.amo-add",
      "sf.div0",
      "sf.amo-an",
      "sf.sfence",
      "sf.asid-t",
      "sf.stlb-m",
      "sf.g-bit",
      "sf.pmp-en",
      "sf.pmp-x",
      "sf.pmp-w",
      "sf.pmp-r",
      "sf.ipi",
      "sf.plic-c",
      "sf.jtag-t",
      "sf.bscan-c",
      "sf.tlb-sh",
      "sf.rob-ready",
      "sf.rob-rt",
      "sf.flist",
      "sf.rename",
      "sf.rob-f",
      "sf.hazard-or",
      "sf.iq-fl",
      "sf.mem-i",
      "sf.lsq-f",
      "sf.alu-i",
      "sf.iss-p",
      "sf.iq-e",
      "sf.replay",
      "sf.st-buf",
      "sf.lsq-o",
      "sf.lsq-s",
      "sf.lsq-l",
      "sf.ld-kill",
      "sf.st-fwd",
      "sf.mirror",
      "sf.br-flush",
      "sf.btb-ms",
      "sf.br-mis",
      "sf.ras-m",
      "sf.ras-f",
      "sf.btb-u",
      "sf.snap",
      "sf.nuke",
      "sf.btb-hit",
      "sf.ras-po",
      "sf.ras-pu",
      "sf.stk-pu",
      "sf.pred-t",
      "sf.gshare",
      "sf.tage",
      "sf.btb-f",
      "sf.tage-a",
      "sf.bimod",
      "sf.haz-waw",
      "sf.haz-raw",
      "sf.rat-m",
      "sf.microcode-seq",
      "sf.lsq-store-fwd",
      "sf.store-buffer",
      "sf.rvv-vector", "sf.load-use-stall",
      "sf.fwd-m",
      "sf.ld-use",
      "sf.clk-en",
      "sf.retain-en",
      "sf.keeper",
      "sf.leak",
      "sf.chrg",
      "sf.domino",
      "sf.tg-ps",
      "sf.pass-n",
      "sf.ratio",
      "sf.passp",
      "sf.weak-1",
      "sf.pseudo",
      "sf.pull-u",
      "sf.voh",
      "sf.noise-m",
      "sf.vsat",
      "sf.wire-o",
      "sf.pd-en",
      "sf.bus-h",
      "sf.cont-x",
      "sf.weak-0",
      "sf.clk-gate",
      "sf.foot",
      "sf.div2",
      "sf.lfsr-t",
      "sf.gfree",
      "sf.skew",
      "sf.jit",
      "sf.reconv",
      "sf.hold-x",
      "sf.unc",
      "sf.setup-x",
      "sf.fpath",
      "sf.mcyc",
      "sf.slack",
      "sf.minp",
      "sf.sync-r",
      "sf.pll-lk",
      "sf.duty", "sf.pipe-hazard", "sf.branch-predict",
      "sf.btb-ras",
      "sf.spectre-fence",
      "sf.booth-float",
      "sf.scoreboard-csr",
      "sf.hazard-forward",
      "sf.muldiv-unit",
      "sf.fpu-pipe",
      "sf.delay-slot",
      "sf.microcode-stack", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
    requiredIds: ["sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"],
  },
];

export function stageById(id: CurriculumStageId): CurriculumStage | undefined {
  return CURRICULUM_STAGES.find((s) => s.id === id);
}

export function allStagedCapsuleIds(): Set<string> {
  const s = new Set<string>();
  for (const st of CURRICULUM_STAGES) for (const id of st.capsuleIds) s.add(id);
  return s;
}

export function stageRequiredComplete(stage: CurriculumStage, completed: string[]): boolean {
  const need =
    stage.requiredIds.length > 0
      ? stage.requiredIds
      : stage.labPath?.length
        ? stage.labPath
        : [];
  // Empty gate with no labPath (foundations) stays open; never freepass a lab stage.
  if (need.length === 0) return stage.id === "foundations" || stage.index === 0;
  const done = new Set(completed);
  return need.every((id) => done.has(id));
}

/** Highest stage index fully cleared; 0 = cert only / none of post-cert spine. */
export function teachingSpineComplete(completed: string[]): boolean {
  return CURRICULUM_STAGES.every((st) => stageRequiredComplete(st, completed));
}

export function highestClearedStageIndex(completed: string[]): number {
  let cleared = 0;
  for (const st of CURRICULUM_STAGES) {
    if (stageRequiredComplete(st, completed)) cleared = st.index;
    else break;
  }
  return cleared;
}

/** Stage the learner should work on now (first incomplete). */
export function currentStage(completed: string[]): CurriculumStage | null {
  for (const st of CURRICULUM_STAGES) {
    if (!stageRequiredComplete(st, completed)) return st;
  }
  return CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1] ?? null;
}

/**
 * Post-cert capsules available under stage locks.
 * Path unlock lists are an allowlist; stages are the pace gate.
 */
export function stageUnlockedCapsuleIds(
  completed: string[],
  pathAllow: Set<string> | null,
): Set<string> {
  const out = new Set<string>();
  const cleared = highestClearedStageIndex(completed);
  const openThrough = Math.min(
    cleared + 1,
    CURRICULUM_STAGES[CURRICULUM_STAGES.length - 1]?.index ?? 1,
  );
  for (const st of CURRICULUM_STAGES) {
    if (st.index > openThrough) continue;
    for (const id of st.capsuleIds) {
      if (pathAllow == null) {
        out.add(id);
        continue;
      }
      // Path skins may omit electives; required + lab-path spine always open with the stage
      if (
        pathAllow.has(id) ||
        st.requiredIds.includes(id) ||
        st.labPath.includes(id)
      ) {
        out.add(id);
      }
    }
  }
  return out;
}

export 
/** MIT lab-beat chunk sizes per post-cert stage (labPath index groups). */
const STAGE_BEAT_SIZES: Record<string, number[]> = {
  boolean: [4, 3, 3],
  sequential: [4, 4, 4, 3],
  width: [2, 3, 2],
  structure: [3, 4, 2],
  rv32i_build: [1, 2, 2],
  pipeline: [2, 2, 2],
};

/** Short MIT lab-beat themes for stranger pacing chips (EN). */
const STAGE_BEAT_HINTS_EN: Record<string, string[]> = {
  boolean: ["select → cover", "encode / decode / memory", "compare & branch"],
  sequential: ["count & encode", "edges & FSMs", "cells & timing", "CDC & off-chip"],
  width: ["bit → nibble", "add & speed", "store & scale"],
  structure: ["single-cycle map", "control & datapath", "handshakes"],
  rv32i_build: ["scaffold core", "wire the spine", "prove the program"],
  pipeline: ["forward & stall", "hazards & CPI", "close the book"],
};

/** Short MIT lab-beat themes for stranger pacing chips (pt-BR). */
const STAGE_BEAT_HINTS_PT: Record<string, string[]> = {
  boolean: ["selecionar → cobrir", "codificar / decodificar / memória", "comparar e desviar"],
  sequential: ["contar e codificar", "bordas e FSMs", "células e timing", "CDC e fora do chip"],
  width: ["bit → nibble (fatia)", "somar e velocidade", "guardar e escalar"],
  structure: ["mapa de ciclo único", "controle e datapath", "handshakes"],
  rv32i_build: ["esqueleto do core", "ligar a coluna", "provar o programa"],
  pipeline: ["forward e stall", "hazards e CPI", "fechar o livro"],
};



export function labBeatProgress(
  stage: CurriculumStage | null | undefined,
  completed: string[],
): { beat: number; beats: number; stepInBeat: number; beatSize: number } | null {
  if (!stage?.labPath?.length) return null;
  const sizes = STAGE_BEAT_SIZES[stage.id];
  if (!sizes?.length) return null;
  const done = new Set(completed);
  let idx = stage.labPath.findIndex((id) => !done.has(id));
  if (idx < 0) idx = stage.labPath.length; // complete
  let cursor = 0;
  for (let b = 0; b < sizes.length; b++) {
    const size = sizes[b]!;
    const end = cursor + size;
    if (idx < end || b === sizes.length - 1) {
      const stepInBeat = Math.min(Math.max(idx - cursor, 0), size);
      return {
        beat: Math.min(b + 1, sizes.length),
        beats: sizes.length,
        stepInBeat: idx >= stage.labPath.length ? size : stepInBeat,
        beatSize: size,
      };
    }
    cursor = end;
  }
  return { beat: sizes.length, beats: sizes.length, stepInBeat: sizes[sizes.length - 1]!, beatSize: sizes[sizes.length - 1]! };
}

/** Theme for the beat the learner just cleared (1-based beat index of completed beat). */
export function labBeatHint(
  stage: CurriculumStage | null | undefined,
  clearedBeat: number,
  locale: LocaleId = "en",
): string | null {
  if (!stage || clearedBeat < 1) return null;
  const table = locale === "pt-BR" ? STAGE_BEAT_HINTS_PT : STAGE_BEAT_HINTS_EN;
  const hints = table[stage.id];
  if (!hints?.length) return null;
  return hints[Math.min(clearedBeat, hints.length) - 1] ?? null;
}

/** Split a stage labPath into MIT lab-beat chunks with themes (1-based beat index). */
export function labPathBeatChunks(
  stage: CurriculumStage | null | undefined,
  locale: LocaleId = "en",
): { beat: number; beats: number; theme: string | null; ids: string[] }[] {
  if (!stage?.labPath?.length) return [];
  const sizes = STAGE_BEAT_SIZES[stage.id];
  if (!sizes?.length) {
    return [
      {
        beat: 1,
        beats: 1,
        theme: labBeatHint(stage, 1, locale),
        ids: [...stage.labPath],
      },
    ];
  }
  const out: { beat: number; beats: number; theme: string | null; ids: string[] }[] = [];
  let cursor = 0;
  for (let b = 0; b < sizes.length; b++) {
    const size = sizes[b]!;
    const ids = stage.labPath.slice(cursor, cursor + size);
    if (ids.length) {
      out.push({
        beat: b + 1,
        beats: sizes.length,
        theme: labBeatHint(stage, b + 1, locale),
        ids,
      });
    }
    cursor += size;
  }
  if (cursor < stage.labPath.length) {
    out.push({
      beat: sizes.length,
      beats: sizes.length,
      theme: labBeatHint(stage, sizes.length, locale),
      ids: stage.labPath.slice(cursor),
    });
  }
  return out;
}

/** Beat membership for a capsule on a stage labPath (MIT stranger pacing). */
export function labBeatForCapsule(
  stage: CurriculumStage | null | undefined,
  capsuleId: string | null | undefined,
  locale: LocaleId = "en",
): { beat: number; beats: number; theme: string | null } | null {
  if (!stage || !capsuleId) return null;
  for (const ch of labPathBeatChunks(stage, locale)) {
    if (ch.ids.includes(capsuleId)) {
      return { beat: ch.beat, beats: ch.beats, theme: ch.theme };
    }
  }
  return null;
}




export function stageProgressSummary(
  completed: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  clearedIndex: number;
  current: CurriculumStage | null;
  currentRequiredDone: number;
  currentRequiredTotal: number;
  label: string;
} {
  const clearedIndex = highestClearedStageIndex(completed);
  const current = currentStage(completed);
  const done = new Set(completed);
  const req = current?.requiredIds ?? [];
  const currentRequiredDone = req.filter((id) => done.has(id)).length;
  const n = CURRICULUM_STAGES.length;
  const beat = labBeatProgress(current, completed);
  const themeEn = current ? labBeatHint(current, beat?.beat ?? 1, "en") : null;
  const themePt = current ? labBeatHint(current, beat?.beat ?? 1, "pt-BR") : null;
  const beatEn = beat
    ? beat.stepInBeat >= beat.beatSize &&
      current!.labPath.every((id) => done.has(id))
      ? ` · beats complete · Living Device`
      : themeEn
        ? ` · beat ${beat.beat}/${beat.beats} · ${themeEn} · Living Device`
        : ` · beat ${beat.beat}/${beat.beats} · Living Device`
    : "";
  const beatPt = beat
    ? beat.stepInBeat >= beat.beatSize &&
      current!.labPath.every((id) => done.has(id))
      ? ` · batidas ok · Dispositivo Vivo`
      : themePt
        ? ` · batida ${beat.beat}/${beat.beats} · ${themePt} · Dispositivo Vivo`
        : ` · batida ${beat.beat}/${beat.beats} · Dispositivo Vivo`
    : "";
  const label = current
    ? locale === "pt-BR"
      ? `Estágio ${current.index}/${n}: ${stageCopy(current.id, locale, current).title}${beatPt}`
      : `Stage ${current.index}/${n}: ${current.title}${beatEn}`
    : locale === "pt-BR"
      ? "Estágios concluídos"
      : "Stages complete";
  return {
    clearedIndex,
    current,
    currentRequiredDone,
    currentRequiredTotal: req.length,
    label,
  };
}

export function capsuleStage(capsuleId: string): CurriculumStage | null {
  for (const st of CURRICULUM_STAGES) {
    if (st.capsuleIds.includes(capsuleId)) return st;
  }
  return null;
}

export function capsuleLockedReason(
  capsuleId: string,
  completed: string[],
  certComplete: boolean,
  locale: LocaleId = configuredLocale() as LocaleId,
): string | null {
  if ((CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(capsuleId)) return null;
  if (!certComplete) return t("lock.finishGate1", locale);
  const st = capsuleStage(capsuleId);
  if (!st) return null; // unstaged = legacy open if path says so
  const cleared = highestClearedStageIndex(completed);
  if (st.index <= cleared + 1) return null;
  const prev = CURRICULUM_STAGES.find((s) => s.index === st.index - 1);
  return prev
    ? t("lock.clearStageFirst", locale)
        .replace("{n}", String(prev.index))
        .replace("{title}", stageCopy(prev.id, locale, prev).title)
    : t("lock.curriculumStage", locale);
}

/** Titles still needed to clear the current stage. */
export function remainingRequiredInCurrentStage(
  completed: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  id: string;
  title: string;
  beat: number | null;
  beats: number | null;
  beatTheme: string | null;
}[] {
  const cur = currentStage(completed);
  if (!cur) return [];
  const done = new Set(completed);
  const chunks = labPathBeatChunks(cur, locale);
  const beatOf = new Map<string, { beat: number; beats: number; theme: string | null }>();
  for (const ch of chunks) {
    for (const id of ch.ids) {
      beatOf.set(id, { beat: ch.beat, beats: ch.beats, theme: ch.theme });
    }
  }
  return cur.requiredIds
    .filter((id) => !done.has(id))
    .map((id) => {
      const b = beatOf.get(id);
      return {
        id,
        title: capsuleTitle(id, locale),
        beat: b?.beat ?? null,
        beats: b?.beats ?? null,
        beatTheme: b?.theme ?? null,
      };
    });
}

const CAPSULE_TITLES: Record<string, string> = {
  "sf.alu-or": "ALU: XOR or OR",
  "sf.kmap2": "K-map the OR-of-ANDs",
  "sf.pla-sop": "PLA covers majority",
  "sf.shift2": "2-bit left shift",
  "sf.counter4": "Four-bit up-count",
  "sf.gray2": "Gray nibble walk",
  "sf.setup-hold": "Setup & hold",
  "sf.uart-shift": "UART sample shift",
  "sf.alu-w4": "4-bit ALU slice",
  "sf.add-w4": "4-bit ripple add",
  "sf.reg-w4": "4-slot regfile",
  "sf.alu-w8": "8-bit ALU (CODE)",
  "sf.datapath1": "Single-cycle map",
  "sf.branch-pc": "Next-PC mux",
  "sf.regfile2": "Two-slot regfile",
  "sf.handshake": "Ready meets valid",
  "sf.rv32i-build": "Assemble RV datapath (scaffold)",
  "sf.rv-explain": "Explain your RV spine",
  "sf.rv32i-sum": "Run: Core lab sum",
  "sf.pipe-hazard": "Why the bubble?",
};

export function capsuleTitle(id: string, locale: LocaleId = configuredLocale() as LocaleId): string {
  const base = CAPSULE_TITLES[id] ?? id.replace(/^sf\./, "").replace(/-/g, " ");
  return missionCopy(id, locale, { title: base }).title || base;
}


/** If completing `justId` newly clears a stage, return that stage and the next. */
export function stageClearEvent(
  completedBefore: string[],
  completedAfter: string[],
  locale: LocaleId = configuredLocale() as LocaleId,
): {
  cleared: CurriculumStage;
  next: CurriculumStage | null;
  unlockedIds: string[];
  unlockedTitles: string[];
} | null {
  const b = highestClearedStageIndex(completedBefore);
  const a = highestClearedStageIndex(completedAfter);
  if (a <= b) return null;
  const cleared = CURRICULUM_STAGES.find((s) => s.index === a) ?? null;
  if (!cleared) return null;
  const next = CURRICULUM_STAGES.find((s) => s.index === a + 1) ?? null;
  const unlockedIds = next ? [...next.labPath, ...next.requiredIds].filter((v, i, arr) => arr.indexOf(v) === i) : [];
  // Prefer newly opened stage capsules (lab path first)
  const uniq = next
    ? [...next.labPath, ...next.capsuleIds.filter((id) => !next.labPath.includes(id))].slice(0, 6)
    : [];
  return {
    cleared,
    next,
    unlockedIds: uniq,
    unlockedTitles: uniq.map((id) => capsuleTitle(id, locale)),
  };
}

export function isCapsuleUnlocked(
  capsuleId: string,
  completed: string[],
  unlocked: Set<string>,
): boolean {
  return unlocked.has(capsuleId) || (CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(capsuleId);
}


/** Single line: Cert done · Stage i/n · required a/b */
export function spineProgressLine(
  completed: string[],
  certDone: number,
  certTotal: number,
  opts?: { certificationComplete?: boolean; locale?: "en" | "pt-BR" | LocaleId },
): string {
  const certDoneAll =
    opts?.certificationComplete === true ||
    certDone >= certTotal;
  const loc = (opts?.locale ?? "en") as "en" | "pt-BR";
  const board = loc === "pt-BR" ? "Dispositivo Vivo" : "Living Device";
  if (!certDoneAll) {
    return loc === "pt-BR"
      ? `Cert ${certDone}/${certTotal} · termine Gate-1 antes dos labs · ${board}`
      : `Cert ${certDone}/${certTotal} · finish Gate-1 before lab stages · ${board}`;
  }
  const s = stageProgressSummary(completed, loc);
  if (!s.current) {
    return loc === "pt-BR"
      ? `Cert ${certDone}/${certTotal} · Estágios concluídos · ${board}`
      : `Cert ${certDone}/${certTotal} · Stages complete · ${board}`;
  }
  const n = CURRICULUM_STAGES.length;
  const beat = labBeatProgress(s.current, completed);
  const theme =
    beat == null ? null : labBeatHint(s.current, beat.beat, loc === "pt-BR" ? "pt-BR" : "en");
  const beatBit =
    beat == null
      ? ""
      : loc === "pt-BR"
        ? theme
          ? ` · batida ${beat.beat}/${beat.beats} · ${theme}`
          : ` · batida ${beat.beat}/${beat.beats}`
        : theme
          ? ` · beat ${beat.beat}/${beat.beats} · ${theme}`
          : ` · beat ${beat.beat}/${beat.beats}`;
  return loc === "pt-BR"
    ? `Cert ${certDone}/${certTotal} · Estágio ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} obrigatórios${beatBit} · ${board}`
    : `Cert ${certDone}/${certTotal} · Stage ${s.current.index}/${n} · ${s.currentRequiredDone}/${s.currentRequiredTotal} required${beatBit} · ${board}`;
}

/** Next incomplete lab-path step for the current stage, or null if done/none. */
export function nextLabPathStep(completed: string[], fromId?: string | null): string | null {
  // Lab path is post-cert only — cert capsules must not jump to alu-or
  const certDone = CERTIFICATION_CAPSULE_IDS.every((id) => completed.includes(id));
  if (!certDone) return null;
  const done = new Set(completed);
  // Prefer the stage that owns the just-cleared mission so lab stories finish
  // even when requiredIds already advanced currentStage (e.g. RV build before explain).
  const owner = fromId
    ? CURRICULUM_STAGES.find((s) => s.labPath.includes(fromId))
    : null;
  if (owner?.labPath?.length && fromId) {
    const i = owner.labPath.indexOf(fromId);
    for (let j = i + 1; j < owner.labPath.length; j++) {
      const id = owner.labPath[j]!;
      if (!done.has(id)) return id;
    }
    // If an earlier stage is still open (e.g. just finished cert's rv32i-sum),
    // do not leap from a later lab owner into pipeline.
    const cur = currentStage(completed);
    if (cur?.labPath?.length && cur.index < owner.index) {
      return cur.labPath.find((id) => !done.has(id)) ?? null;
    }
    // Finished this stage's lab story — hand off to the next stage's first open lab step
    const nxt = CURRICULUM_STAGES.find((s) => s.index === owner.index + 1);
    if (nxt?.labPath?.length) {
      const step = nxt.labPath.find((id) => !done.has(id));
      if (step) return step;
    }
    return null;
  }
  const st = currentStage(completed);
  if (!st?.labPath?.length) return null;
  return st.labPath.find((id) => !done.has(id)) ?? null;
}

/** First lab-path step of a stage (for handoff after clearing previous). */
export function firstLabPathStep(stage: CurriculumStage | null | undefined): string | null {
  return stage?.labPath?.[0] ?? null;
}
