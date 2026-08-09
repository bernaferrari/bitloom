/** Weak-domain → Living Device lab handoff after exams. */
import { SIGNAL_FOUNDRY, type ChallengeCapsule } from "./foundryCurriculum";
import { isArchiveLab, isDistinctLab } from "./distinctLabs";

/** Preferred living (or blueprint) labs when a domain shows weak on exam. */
const DOMAIN_LAB_PREFERENCE: Record<string, string[]> = {
  boolean_algebra: ["sf.or-cover", "sf.blink", "sf.mux21", "sf.full-add", "sf.half-add", "sf.code-and", "sf.and", "sf.gate1-boss", "sf.pla-sop", "sf.cmos-nand", "sf.static-hazard", "sf.dynamic-hazard", "sf.static-0-hazard", "sf.priority-encoder", "sf.mag-compare", "sf.kmap2", "sf.lfsr-crc", "sf.majority3", "sf.xor2", "sf.nand2", "sf.nor2", "sf.demux12", "sf.rca2", "sf.xnor2", "sf.mux41", "sf.nand3", "sf.comp2", "sf.nor3", "sf.pop2", "sf.demux14", "sf.or-red", "sf.and-red", "sf.prio-t", "sf.s1-cov", "sf.xor-rd", "sf.s0-cov", "sf.consen", "sf.shannon", "sf.quine", "sf.absorb", "sf.distrib", "sf.dmorg", "sf.dual", "sf.unate", "sf.esp", "sf.bdd", "sf.sop", "sf.pos", "sf.dmx", "sf.oh", "sf.gry", "sf.ham", "sf.cons", "sf.prim", "sf.ess", "sf.petr", "sf.cov2", "sf.impl", "sf.qexp", "sf.ucov", "sf.dmorg2", "sf.absorp2", "sf.idem2", "sf.ident2", "sf.annul2", "sf.dist2", "sf.compl2", "sf.xorid2", "sf.sop2", "sf.pos2", "sf.prime2", "sf.cov3", "sf.nand4", "sf.nor4", "sf.dist3", "sf.compl3"],
  digital_abstraction: ["sf.tri-state", "sf.open-drain", "sf.noise-fanout", "sf.voltage", "sf.or-static", "sf.timing-delay", "sf.cmos-inv", "sf.handshake", "sf.ready-valid", "sf.meta-sync", "sf.uart-shift", "sf.static-hazard", "sf.schmitt-pull", "sf.debounce-sync", "sf.pll-adc", "sf.watchdog-por", "sf.gpio-pinmux", "sf.frac-pll", "sf.sar-dac", "sf.gpio-irq", "sf.parity3", "sf.glitch-filter", "sf.od-and", "sf.parity-even", "sf.tri-read", "sf.maj3", "sf.wired-or", "sf.debounce2", "sf.fanout2", "sf.schmitt-t", "sf.z-det", "sf.bod", "sf.noise-m", "sf.term", "sf.hyst", "sf.diff-rx", "sf.bus-h", "sf.noise-l", "sf.pull-u", "sf.drv-ok", "sf.od-w", "sf.bnce", "sf.vih", "sf.vil", "sf.voh", "sf.vol", "sf.fan-i", "sf.cont-x", "sf.wire-o", "sf.pd-en", "sf.elmore", "sf.miller-c", "sf.trip-p", "sf.fo4", "sf.nbud", "sf.vil-n", "sf.vih-n", "sf.vsat", "sf.eye-m", "sf.isi", "sf.ring", "sf.over", "sf.ber", "sf.pjit", "sf.xtalk", "sf.sso", "sf.nmh", "sf.nml", "sf.restore", "sf.regen", "sf.vth-sw", "sf.vtc", "sf.unity", "sf.low-sw", "sf.mill", "sf.slew", "sf.ctle", "sf.ffe", "sf.dfe", "sf.cdr", "sf.termz", "sf.rcd", "sf.glitchf", "sf.metas", "sf.drives", "sf.floatz", "sf.pullw", "sf.zprop", "sf.contn", "sf.stren", "sf.odor", "sf.wand", "sf.pup", "sf.pdn", "sf.hiz2", "sf.str0", "sf.xdet", "sf.keep2", "sf.nm2", "sf.vil2", "sf.vih2", "sf.vol2", "sf.voh2", "sf.fan3", "sf.tau2", "sf.slew2", "sf.noise2", "sf.glitch3", "sf.tri2", "sf.od2", "sf.hyst2", "sf.zdet2", "sf.maj2", "sf.schmitt2", "sf.noise3", "sf.glitch4", "sf.tri3", "sf.od3", "sf.hyst3", "sf.zdet3", "sf.maj4", "sf.schmitt3"],
  cmos: ["sf.cmos-inv", "sf.cmos-nand", "sf.voltage", "sf.noise-fanout", "sf.open-drain", "sf.timing-delay", "sf.static-hazard", "sf.dynamic-hazard", "sf.or-static", "sf.tri-state", "sf.and", "sf.handshake", "sf.clock-power-gate", "sf.dvfs-island", "sf.em-ir-drop", "sf.retention-ff", "sf.nand2", "sf.aoi21", "sf.cmos-nor", "sf.push-pull", "sf.oai21", "sf.tg-en", "sf.series-n", "sf.clk-gate", "sf.retain-en", "sf.keeper", "sf.aoi22", "sf.oai22", "sf.tg-ps", "sf.weak-1", "sf.pass-n", "sf.weak-0", "sf.ratio", "sf.pseudo", "sf.domino", "sf.chrg", "sf.leak", "sf.stackp", "sf.passp", "sf.foot", "sf.leff", "sf.geff", "sf.beff", "sf.peff", "sf.seff", "sf.tau", "sf.dibl", "sf.np-d", "sf.nmos2", "sf.pmos2", "sf.pass2", "sf.ratio2", "sf.aoi2", "sf.oai2", "sf.tg2", "sf.keeper2"],
  combinational_hdl: ["sf.code-and", "sf.add2", "sf.rom-lut", "sf.gp-bit", "sf.rotate2", "sf.cla-cout", "sf.sub-bin", "sf.barrel2", "sf.sll2", "sf.srl2", "sf.mux21", "sf.alu-bit", "sf.kmap2", "sf.pla-sop", "sf.cmos-nand", "sf.full-add", "sf.half-add", "sf.or-cover", "sf.gate1-boss", "sf.barrel-shifter", "sf.linker-elf", "sf.formal-bmc", "sf.openroad-flow", "sf.yosys-fpga", "sf.equiv-lec", "sf.k-induction", "sf.chisel-hdl", "sf.ic3-pdr", "sf.sra2", "sf.full-sub", "sf.pop-2", "sf.bcd-cy", "sf.crc-n", "sf.sat-ad", "sf.eq-fd", "sf.clz-b", "sf.ctz-b", "sf.lt2", "sf.ge2", "sf.mul-s", "sf.rnd-s", "sf.prio", "sf.uniq", "sf.fullc", "sf.dcx", "sf.xprop", "sf.cloop", "sf.synth", "sf.casez", "sf.casex", "sf.uif", "sf.pif", "sf.infl", "sf.block", "sf.nba", "sf.alwc", "sf.genv", "sf.ks", "sf.bk", "sf.csa32", "sf.be", "sf.popc", "sf.lzc", "sf.satadd", "sf.ohmux", "sf.wall", "sf.dadd", "sf.hc", "sf.csa42", "sf.booth4", "sf.arrm", "sf.rest", "sf.tzc", "sf.ha", "sf.fa2", "sf.rca", "sf.cla2", "sf.mux4", "sf.dec3", "sf.enc4", "sf.absv", "sf.sat2", "sf.cmp2", "sf.eq2", "sf.neq2", "sf.min2", "sf.max2", "sf.clz2", "sf.rev2", "sf.cla3", "sf.rot2", "sf.pop3", "sf.bcd2", "sf.crc2", "sf.lut2", "sf.cmp3", "sf.shl2"],
  sequential_timing: ["sf.setup-live", "sf.two-ff", "sf.edge-rise", "sf.reg-hold", "sf.meta-sync", "sf.fsm-toggle", "sf.shift-reg", "sf.counter4", "sf.gray2", "sf.timing-delay", "sf.handshake", "sf.ready-valid", "sf.timing-diagram", "sf.vga-ps2", "sf.reset-cdc", "sf.jtag-scan", "sf.sta-signoff", "sf.atpg-patterns", "sf.cdc-reconverge", "sf.boundary-scan", "sf.dll-deskew", "sf.t-ff", "sf.d-latch", "sf.sipo2", "sf.piso2", "sf.lfsr3", "sf.cdc-pulse", "sf.pwm2", "sf.edge-both", "sf.gray-inc", "sf.gray-sync", "sf.uart-bit", "sf.async-rst", "sf.por-sync", "sf.clk-en", "sf.uart-st", "sf.uart-sp", "sf.pwm-dy", "sf.gfree", "sf.wdt", "sf.por", "sf.sync-r", "sf.pll-lk", "sf.div2", "sf.skew", "sf.lfsr-t", "sf.hold-x", "sf.setup-x", "sf.uart-rx", "sf.uart-tx", "sf.pwm-f", "sf.cdc-h", "sf.minp", "sf.jit", "sf.mcyc", "sf.fpath", "sf.slack", "sf.unc", "sf.duty", "sf.reconv", "sf.cskew", "sf.uskew", "sf.borrow", "sf.platch", "sf.scen", "sf.tck", "sf.tdi", "sf.mpw", "sf.tsu", "sf.thld", "sf.tcq", "sf.jitt", "sf.cdc", "sf.pw", "sf.asyn", "sf.retim", "sf.slack2", "sf.skew2", "sf.mtbf2", "sf.sync2", "sf.latch2", "sf.recov2", "sf.duty2", "sf.glitch2", "sf.hold2", "sf.setup2", "sf.jitter2", "sf.cdc2", "sf.meta2", "sf.async2", "sf.pulse2", "sf.edge2", "sf.setup3", "sf.hold3", "sf.skew3", "sf.meta3", "sf.sync3", "sf.async3", "sf.edge3", "sf.latch3"],
  fsm: ["sf.fsm-toggle", "sf.seq-10", "sf.traffic", "sf.mutex-light", "sf.edge-rise", "sf.gray2", "sf.counter4", "sf.two-ff", "sf.meta-sync", "sf.setup-live", "sf.fsm-door", "sf.mealy-moore", "sf.johnson-ring", "sf.onehot-encode", "sf.moore-out", "sf.mealy-out", "sf.onehot-ok", "sf.jk-tog", "sf.sr-hold", "sf.johnson3", "sf.gray-n", "sf.bin-oh", "sf.therm", "sf.d-en", "sf.safe-f", "sf.illeg", "sf.vend", "sf.ufsm", "sf.hamp", "sf.rst-s", "sf.genc", "sf.ovlap", "sf.unreach", "sf.dead-st", "sf.lock-in", "sf.cov-arc", "sf.oh-dec", "sf.def-x", "sf.min-h", "sf.sync-rel", "sf.moore2", "sf.mealy2", "sf.onehot2", "sf.jk2", "sf.sr2", "sf.toggle2", "sf.traffic2", "sf.mutex2"],
  microarchitecture: ["sf.wb-mux", "sf.hazard-or", "sf.fwd-ab", "sf.kill-f", "sf.haz-raw", "sf.haz-waw", "sf.br-flush", "sf.byp-mux", "sf.forward-mux", "sf.load-use-stall", "sf.stall-tax", "sf.wb-sel3", "sf.pred-t", "sf.btb-hit", "sf.alu-bit", "sf.branch-pc", "sf.ready-valid", "sf.alu-or", "sf.pipe-hazard", "sf.cpi-reflect", "sf.path-synth", "sf.datapath1", "sf.branch-predict", "sf.booth-float", "sf.microcode-stack", "sf.hazard-forward", "sf.scoreboard-csr", "sf.muldiv-unit", "sf.delay-slot", "sf.fpu-pipe", "sf.rvv-vector", "sf.spectre-fence", "sf.btb-ras", "sf.lsq-store-fwd", "sf.microcode-seq", "sf.store-buffer", "sf.rob-ready", "sf.ras-pu", "sf.ras-po", "sf.st-buf", "sf.csa", "sf.ld-use", "sf.fwd-m", "sf.br-mis", "sf.btb-ms", "sf.rob-rt", "sf.iq-fl", "sf.lsq-o", "sf.bimod", "sf.gshare", "sf.rename", "sf.flist", "sf.rat-m", "sf.snap", "sf.nuke", "sf.replay", "sf.tage", "sf.btb-u", "sf.iss-p", "sf.alu-i", "sf.mem-i", "sf.lsq-l", "sf.lsq-s", "sf.ras-m", "sf.rob-f", "sf.iq-e", "sf.lsq-f", "sf.st-fwd", "sf.ld-kill", "sf.tage-a", "sf.btb-f", "sf.ras-f", "sf.rob-ret", "sf.iq-w", "sf.ldq-ord", "sf.st-age", "sf.wake-b", "sf.sel-age", "sf.br-free", "sf.alu-p1", "sf.bht-t", "sf.misp-r", "sf.stlf", "sf.pfwd", "sf.memdep", "sf.ldq-f", "sf.preg", "sf.fl-rec", "sf.iq-f", "sf.stq-f", "sf.poison", "sf.disp-w", "sf.iss-w", "sf.bypass", "sf.stset", "sf.ras-ov", "sf.free-l", "sf.btb-m", "sf.ras-u", "sf.ras-d", "sf.ret-s", "sf.ibr", "sf.loop-t", "sf.itt", "sf.meta", "sf.conf", "sf.nlu", "sf.awake", "sf.selq", "sf.tageu", "sf.btba", "sf.cmw", "sf.sqsh", "sf.renm", "sf.robc", "sf.iqs", "sf.alu2", "sf.mulp", "sf.divp", "sf.agen", "sf.lsu2", "sf.brp", "sf.dcp", "sf.icp", "sf.fpup", "sf.ldf", "sf.pfq", "sf.stl2", "sf.lsq", "sf.stq", "sf.iqf", "sf.robn", "sf.byp2", "sf.kill2", "sf.stal2", "sf.flsh2", "sf.wake2", "sf.ren2", "sf.free2", "sf.iss2", "sf.cmmt2", "sf.sqsh2", "sf.raw2", "sf.btb2", "sf.age3", "sf.wake3", "sf.rob3", "sf.iq3", "sf.fwd3", "sf.stall3", "sf.flush3", "sf.pred3", "sf.ras2", "sf.btb3", "sf.ren3", "sf.free3", "sf.iss3", "sf.kill3", "sf.cmmt3", "sf.sqsh3", "sf.lsq2", "sf.stq2", "sf.byp3", "sf.raw3", "sf.fwd2", "sf.rob2", "sf.iq2", "sf.wake4", "sf.pred2", "sf.btb4", "sf.flush2", "sf.stall2", "sf.haz2", "sf.fwd4", "sf.kill4", "sf.wb4"],
  memory_systems: ["sf.tag-hit", "sf.byte-we", "sf.tag-valid", "sf.dirty-bit", "sf.wbuf-fire", "sf.store-fwd", "sf.fifo-flag", "sf.mesi-m", "sf.load-al", "sf.cache-repl", "sf.store-sz", "sf.mesi-s", "sf.tlb-hit", "sf.ecc-par", "sf.pte-v", "sf.mem-bit", "sf.regfile2", "sf.ready-valid", "sf.handshake", "sf.rom-lut", "sf.counter4", "sf.add2", "sf.datapath1", "sf.wb-mux", "sf.alu-bit", "sf.cache-hit", "sf.async-fifo", "sf.cache-write-tlb", "sf.ecc-hamming", "sf.mesi-coherence", "sf.page-table-walk", "sf.split-cache", "sf.iommu-map", "sf.cxl-link", "sf.hbm-stack", "sf.dram-ctrl", "sf.sv39-walk", "sf.raid-levels", "sf.rowhammer-trr", "sf.mbist-patterns", "sf.tlb-shootdown", "sf.chipkill-ecc", "sf.mesi-protocol", "sf.directory-coher", "sf.flash-ftl", "sf.ddr5-train", "sf.mesi-e", "sf.tag-way", "sf.tlb-ms", "sf.pfault", "sf.mshr-a", "sf.victim", "sf.snoop-h", "sf.bank-cf", "sf.row-hit", "sf.refresh", "sf.ecc-cor", "sf.bist-g", "sf.asid-t", "sf.way-pr", "sf.ham-sy", "sf.secded", "sf.raid-p", "sf.mirror", "sf.c-wb", "sf.c-inv", "sf.way-l", "sf.pte-r", "sf.pref", "sf.mesi-i", "sf.l2-h", "sf.l2-m", "sf.line-f", "sf.crit-w", "sf.pte-w", "sf.pte-x", "sf.i-hit", "sf.moesi-o", "sf.dir-o", "sf.stlb-m", "sf.g-bit", "sf.pte-u", "sf.pte-a", "sf.pte-d", "sf.mshr-f", "sf.mesi-f", "sf.dir-inv", "sf.tlb-sd", "sf.way-p", "sf.nru", "sf.rrpv", "sf.incl2", "sf.mshr-m", "sf.vipt-a", "sf.tlb-m", "sf.pg-flt", "sf.fshare", "sf.fillb", "sf.walloc", "sf.pte-g", "sf.excl-c", "sf.huge-p", "sf.pref-st", "sf.wcomb", "sf.nc-r", "sf.dir-sh", "sf.dir-own", "sf.tlb-f", "sf.sect", "sf.snp-f", "sf.incl-l2", "sf.excl-l2", "sf.wna", "sf.vic-c", "sf.page-w", "sf.tlb-w", "sf.sf-m", "sf.strp", "sf.sbuf", "sf.plru", "sf.srrip", "sf.waya", "sf.fb", "sf.mshrc", "sf.dirf", "sf.mesio", "sf.moesif", "sf.setd", "sf.hitum", "sf.filld", "sf.dinv", "sf.prefn", "sf.vicw", "sf.snpd", "sf.invk", "sf.wbd", "sf.filq", "sf.l2h", "sf.l2m", "sf.msha", "sf.mfull", "sf.llsc", "sf.scfl", "sf.amoa", "sf.amos", "sf.excl", "sf.rawr", "sf.warw", "sf.waww", "sf.wbfill", "sf.vicb", "sf.dirinv", "sf.mesi2", "sf.plru2", "sf.mshr2", "sf.pref2", "sf.tlb2", "sf.waw2", "sf.war2", "sf.snoop2", "sf.incl3", "sf.owner2", "sf.way2", "sf.inv2", "sf.clean2", "sf.tag2", "sf.way3", "sf.set2", "sf.lru2", "sf.mesi3", "sf.inv3", "sf.wb2", "sf.fill2", "sf.mshr3", "sf.tlb3", "sf.pref3", "sf.snoop3", "sf.dirty2", "sf.victim2", "sf.line2", "sf.excl2", "sf.tag3", "sf.way4", "sf.set3", "sf.lru3", "sf.mesi4", "sf.inv4", "sf.wb3", "sf.fill3", "sf.tag4", "sf.way5", "sf.set4", "sf.lru4", "sf.mesi5", "sf.inv5", "sf.wb5", "sf.fill4"],
  interconnect: ["sf.ready-valid", "sf.valid-stall", "sf.beat-two", "sf.skid", "sf.credit", "sf.rr-arb", "sf.arbiter2", "sf.prio3", "sf.axi-fire", "sf.credit-ret", "sf.skid-full", "sf.handshake", "sf.uart-shift", "sf.wb-mux", "sf.tri-state", "sf.open-drain", "sf.branch-pc", "sf.noise-fanout", "sf.mutex-light", "sf.voltage", "sf.timing-delay", "sf.meta-sync", "sf.async-fifo", "sf.uart-pwm", "sf.spi-i2c", "sf.sync-fifo-arb", "sf.noc-router", "sf.i2s-audio", "sf.axi-lite", "sf.qspi-flash", "sf.can-ctrl", "sf.mipi-csi", "sf.usb-device", "sf.pcie-link", "sf.sd-emmc", "sf.hdmi-link", "sf.ucie-die", "sf.i3c-bus", "sf.ethernet-mac", "sf.serdes-cdr", "sf.canfd-lin", "sf.advanced-packaging", "sf.wifi-ble-mac", "sf.cxl-mem", "sf.amba-chi", "sf.noc-qos", "sf.tilelink-uh", "sf.serdes-eq", "sf.link-retry", "sf.axi-stream", "sf.apb-bridge", "sf.wishbone-classic", "sf.ucie-retimer", "sf.sel-oe-drive", "sf.noc-route", "sf.spi-fire", "sf.i2c-ack", "sf.apb-psel", "sf.ahb-rdy", "sf.can-arb", "sf.qspi-cs", "sf.i2s-lr", "sf.inv-ack", "sf.ipi", "sf.scan-e", "sf.jtag-t", "sf.bscan-c", "sf.lvds", "sf.dir-ow", "sf.msip", "sf.plic-c", "sf.ssip", "sf.meip", "sf.seip", "sf.afifo-f", "sf.gray-f", "sf.gray-e", "sf.spi-mo", "sf.i2c-st", "sf.i2c-sp", "sf.spi-mi", "sf.w-last", "sf.b-fire", "sf.ar-fire", "sf.r-last", "sf.aw-fire", "sf.w-fire", "sf.r-fire", "sf.wstrb", "sf.bid-m", "sf.rid-m", "sf.excl-ok", "sf.resp-s", "sf.resp-d", "sf.apb-e", "sf.ahb-t", "sf.awlen", "sf.awbrst", "sf.axsize", "sf.qos", "sf.narrow", "sf.wb-c", "sf.tl-a", "sf.lock-ax", "sf.tl-d", "sf.chi-r", "sf.axc", "sf.axp", "sf.region", "sf.upsz", "sf.dnsz", "sf.awc", "sf.axi-b", "sf.axi-r", "sf.axi-ex", "sf.tl-c", "sf.chi-snp", "sf.noc-vc", "sf.id-cam", "sf.wrap-b", "sf.axi-w", "sf.axi-aw", "sf.tl-b", "sf.tl-e", "sf.chi-dat", "sf.chi-rsp", "sf.wlast", "sf.rlast", "sf.axi-ar", "sf.arlen", "sf.awid", "sf.arid", "sf.axbrst", "sf.fixed-b", "sf.axlock", "sf.qos-n", "sf.ex-ok", "sf.ex-fail", "sf.axuser", "sf.beat-g", "sf.atop", "sf.wrr", "sf.pri-age", "sf.rr-g", "sf.tok-b", "sf.bw-cap", "sf.id-haz", "sf.reord", "sf.aw-w", "sf.ar-rdy", "sf.afifo", "sf.b-hs", "sf.chi-rq", "sf.flit", "sf.hflit", "sf.tflit", "sf.worm", "sf.vc-cr", "sf.barr", "sf.xy-rt", "sf.mesh", "sf.adapt", "sf.esc-vc", "sf.turn-m", "sf.hotsp", "sf.valiant", "sf.wfirst", "sf.nlast", "sf.tori", "sf.dline", "sf.obliv", "sf.bpres", "sf.arbr", "sf.arbf", "sf.vchan", "sf.sa-g", "sf.agea", "sf.marb", "sf.arbl", "sf.credb", "sf.vcg", "sf.stg", "sf.rcg", "sf.cutt", "sf.qosw", "sf.pinv", "sf.dimo", "sf.xyyx", "sf.looka", "sf.specsa", "sf.tokb", "sf.mcast", "sf.flitq", "sf.sah", "sf.vah", "sf.xbarg", "sf.routet", "sf.inj", "sf.ej", "sf.ordr", "sf.vca", "sf.swa", "sf.xbac", "sf.headh", "sf.bodyh", "sf.tailh", "sf.credr", "sf.vcstl", "sf.xyr", "sf.yxr", "sf.escp", "sf.date", "sf.ucast", "sf.barack", "sf.wrap", "sf.pktg", "sf.minr", "sf.holb", "sf.west", "sf.nrth", "sf.adpt", "sf.vali", "sf.hopc", "sf.turnc", "sf.sth", "sf.est", "sf.vcz", "sf.vco", "sf.cthru", "sf.ageq", "sf.priq", "sf.wh", "sf.skid2", "sf.crd2", "sf.rr2", "sf.prio2", "sf.beat2", "sf.stallv", "sf.flit2", "sf.qos2", "sf.retry2", "sf.nack2", "sf.ack2", "sf.tail2", "sf.route2", "sf.hop2", "sf.turn2", "sf.token2", "sf.burst2", "sf.id2", "sf.req2", "sf.resp2", "sf.lock2", "sf.split2", "sf.merge2", "sf.fan2", "sf.cred2", "sf.vc2", "sf.rtry2", "sf.tmo2", "sf.bpres2", "sf.adec2", "sf.arb2", "sf.skid3", "sf.flit3", "sf.qos3", "sf.token3", "sf.route3", "sf.hop3", "sf.turn3", "sf.nack3", "sf.ack3", "sf.beat3", "sf.burst3", "sf.id3", "sf.cred3", "sf.vc3", "sf.lock3", "sf.split3", "sf.rdy3", "sf.merge3", "sf.wide2", "sf.req3", "sf.resp3", "sf.arb3", "sf.skid4", "sf.flit4", "sf.qos4", "sf.beat4", "sf.burst4", "sf.id4", "sf.cred4", "sf.vc4", "sf.lock4", "sf.split4", "sf.rdy2", "sf.token4", "sf.route4", "sf.hop4", "sf.turn4", "sf.nack4", "sf.ack4", "sf.skid5", "sf.flit5"],
  computer_org: ["sf.pc-inc", "sf.zero-detect", "sf.imm-mux", "sf.bin2gray", "sf.slt-bit", "sf.sign-ext", "sf.stack-ptr", "sf.branch-eq", "sf.jal-link", "sf.irq-mask", "sf.eq-w2", "sf.jalr-base", "sf.lui-hi", "sf.auipc", "sf.mmio-sel", "sf.gray-bin", "sf.datapath1", "sf.fp-order", "sf.rv-explain", "sf.cpi-reflect", "sf.branch-pc", "sf.stall-tax", "sf.path-synth", "sf.pipe-hazard", "sf.forward-mux", "sf.load-use-stall", "sf.alu-bit", "sf.branch-predict", "sf.endian-align", "sf.mmio-trap", "sf.dma-bus", "sf.atomics-lrsc", "sf.timer-irq", "sf.secure-boot", "sf.crypto-aes", "sf.virtio-queue", "sf.sha-trng", "sf.sg-dma", "sf.tpm-puf", "sf.nvme-queue", "sf.hypervisor-vm", "sf.rtos-task", "sf.devicetree-zephyr", "sf.rust-embedded-rt", "sf.riscv-pmp", "sf.debug-module", "sf.sbom-supply", "sf.iommu-translate", "sf.tee-enclave", "sf.rpmb-auth", "sf.fault-inject", "sf.csr-we", "sf.mret-pc", "sf.mie-bit", "sf.mepc-sv", "sf.dma-req", "sf.tim-irq", "sf.ecall", "sf.mtvec-b", "sf.wfi-wt", "sf.cause-c", "sf.mip-bit", "sf.fence-i", "sf.lr-sc", "sf.sfence", "sf.amo-add", "sf.tlb-sh", "sf.nmi", "sf.pmp-en", "sf.mtcmp", "sf.stip", "sf.mtip", "sf.mret-e", "sf.fclass", "sf.sret", "sf.amo-an", "sf.div0", "sf.stk-pu", "sf.norm-l", "sf.illegal", "sf.ebreak", "sf.mtval", "sf.priv-m", "sf.trap-e", "sf.irq-t", "sf.cause-x", "sf.vect", "sf.priv-s", "sf.priv-u", "sf.pmp-r", "sf.pmp-w", "sf.pmp-x", "sf.satp-m", "sf.epc-a", "sf.mtval-z", "sf.medeleg", "sf.mideleg", "sf.stvec", "sf.sepc", "sf.scause", "sf.sie", "sf.stval", "sf.spie", "sf.mpie", "sf.spp", "sf.mpp", "sf.mprv", "sf.sum", "sf.tvm", "sf.tsr", "sf.mcause", "sf.mcause-i", "sf.mscratch", "sf.sscratch", "sf.mip-p", "sf.pmp-l", "sf.pmp-a", "sf.vect-t", "sf.misa-a", "sf.mhart", "sf.satp-p", "sf.stimec", "sf.senv", "sf.misa-m", "sf.scause-i", "sf.stvec-v", "sf.sstatus", "sf.sie-g", "sf.sip-p", "sf.sedeleg", "sf.sideleg", "sf.sepc-w", "sf.stval-c", "sf.pmpcfg", "sf.mmie", "sf.mieg", "sf.mepcw", "sf.mtvalc", "sf.wfiw", "sf.srete", "sf.sfencv", "sf.sv39v", "sf.mxrb", "sf.twb", "sf.ube", "sf.menvc", "sf.senvc", "sf.scount", "sf.mcounth", "sf.minh", "sf.cyc", "sf.instr", "sf.timr", "sf.hpme", "sf.mhpme", "sf.sscof", "sf.stcmp", "sf.mtime", "sf.asidf", "sf.tlbsf", "sf.ecalu", "sf.mretr", "sf.sretr", "sf.pmpr", "sf.pmpw", "sf.satpm", "sf.wfi", "sf.vmf", "sf.pmpx", "sf.pmpc", "sf.henvc", "sf.mtimeh", "sf.mstat", "sf.mepcr", "sf.bne2", "sf.blt2", "sf.aluctl", "sf.jtar", "sf.ldsext", "sf.stbe", "sf.pchk", "sf.trapg", "sf.bge2", "sf.bltu2", "sf.slti2", "sf.andi2", "sf.ori2", "sf.csrr2", "sf.csrw2", "sf.fence2", "sf.xori2", "sf.slli2", "sf.srli2", "sf.lui2", "sf.jalr2", "sf.lb2", "sf.sw2", "sf.ebreak2", "sf.pc2", "sf.imm2", "sf.alu3", "sf.beq2", "sf.lw2", "sf.sw3", "sf.csr2", "sf.trap2", "sf.reg2", "sf.dec2", "sf.auipc2", "sf.jal2", "sf.bne3", "sf.slt2", "sf.mul2", "sf.abi2", "sf.div3", "sf.rem2", "sf.fence3", "sf.ecall2", "sf.mux2", "sf.isa2", "sf.sub2", "sf.add3", "sf.pc3", "sf.imm3", "sf.alu4", "sf.beq3", "sf.lw3", "sf.sw4", "sf.csr3", "sf.trap3"],
};


/** Closed-tool specialty electives when path/exam domains are weak (not a second wall). */
const DOMAIN_SPECIALTY_ELECTIVES: Record<string, string[]> = {
  boolean_algebra: ["sf.or-cover", "sf.static-hazard", "sf.dynamic-hazard", "sf.lfsr-crc", "sf.priority-encoder", "sf.mag-compare", "sf.static-0-hazard", "sf.cmos-nand", "sf.kmap2", "sf.pla-sop", "sf.majority3", "sf.xor2", "sf.nand2", "sf.nor2", "sf.demux12", "sf.rca2", "sf.xnor2", "sf.mux41", "sf.nand3", "sf.comp2", "sf.nor3", "sf.pop2", "sf.demux14", "sf.or-red", "sf.and-red", "sf.prio-t", "sf.s1-cov", "sf.xor-rd", "sf.s0-cov", "sf.consen", "sf.shannon", "sf.quine", "sf.absorb", "sf.distrib", "sf.dmorg", "sf.dual", "sf.unate", "sf.esp", "sf.bdd", "sf.sop", "sf.pos", "sf.dmx", "sf.oh", "sf.gry", "sf.ham", "sf.cons", "sf.prim", "sf.ess", "sf.petr", "sf.cov2", "sf.impl", "sf.qexp", "sf.ucov", "sf.dmorg2", "sf.absorp2", "sf.idem2", "sf.ident2", "sf.annul2", "sf.dist2", "sf.compl2", "sf.xorid2", "sf.sop2", "sf.pos2", "sf.prime2", "sf.cov3", "sf.nand4", "sf.nor4", "sf.dist3", "sf.compl3"],
  digital_abstraction: ["sf.tri-state", "sf.open-drain", "sf.debounce-sync", "sf.sar-dac", "sf.gpio-irq", "sf.frac-pll", "sf.gpio-pinmux", "sf.pll-adc", "sf.watchdog-por", "sf.schmitt-pull", "sf.noise-fanout", "sf.voltage", "sf.timing-delay", "sf.handshake", "sf.parity3", "sf.glitch-filter", "sf.od-and", "sf.parity-even", "sf.tri-read", "sf.maj3", "sf.wired-or", "sf.debounce2", "sf.fanout2", "sf.schmitt-t", "sf.z-det", "sf.bod", "sf.noise-m", "sf.term", "sf.hyst", "sf.diff-rx", "sf.bus-h", "sf.noise-l", "sf.pull-u", "sf.drv-ok", "sf.od-w", "sf.bnce", "sf.vih", "sf.vil", "sf.voh", "sf.vol", "sf.fan-i", "sf.cont-x", "sf.wire-o", "sf.pd-en", "sf.elmore", "sf.miller-c", "sf.trip-p", "sf.fo4", "sf.nbud", "sf.vil-n", "sf.vih-n", "sf.vsat", "sf.eye-m", "sf.isi", "sf.ring", "sf.over", "sf.ber", "sf.pjit", "sf.xtalk", "sf.sso", "sf.nmh", "sf.nml", "sf.restore", "sf.regen", "sf.vth-sw", "sf.vtc", "sf.unity", "sf.low-sw", "sf.mill", "sf.slew", "sf.ctle", "sf.ffe", "sf.dfe", "sf.cdr", "sf.termz", "sf.rcd", "sf.glitchf", "sf.metas", "sf.drives", "sf.floatz", "sf.pullw", "sf.zprop", "sf.contn", "sf.stren", "sf.odor", "sf.wand", "sf.pup", "sf.pdn", "sf.hiz2", "sf.str0", "sf.xdet", "sf.keep2", "sf.nm2", "sf.vil2", "sf.vih2", "sf.vol2", "sf.voh2", "sf.fan3", "sf.tau2", "sf.slew2", "sf.noise2", "sf.glitch3", "sf.tri2", "sf.od2", "sf.hyst2", "sf.zdet2", "sf.maj2", "sf.schmitt2", "sf.noise3", "sf.glitch4", "sf.tri3", "sf.od3", "sf.hyst3", "sf.zdet3", "sf.maj4", "sf.schmitt3"],
  cmos: ["sf.cmos-inv", "sf.clock-power-gate", "sf.retention-ff", "sf.em-ir-drop", "sf.dvfs-island", "sf.cmos-nand", "sf.noise-fanout", "sf.static-hazard", "sf.dynamic-hazard", "sf.voltage", "sf.open-drain", "sf.aoi21", "sf.cmos-nor", "sf.push-pull", "sf.oai21", "sf.tg-en", "sf.series-n", "sf.clk-gate", "sf.retain-en", "sf.keeper", "sf.aoi22", "sf.oai22", "sf.tg-ps", "sf.weak-1", "sf.pass-n", "sf.weak-0", "sf.ratio", "sf.pseudo", "sf.domino", "sf.chrg", "sf.leak", "sf.stackp", "sf.passp", "sf.foot", "sf.leff", "sf.geff", "sf.beff", "sf.peff", "sf.seff", "sf.tau", "sf.dibl", "sf.np-d", "sf.nmos2", "sf.pmos2", "sf.pass2", "sf.ratio2", "sf.aoi2", "sf.oai2", "sf.tg2", "sf.keeper2"],
  combinational_hdl: ["sf.kmap2", "sf.barrel-shifter", "sf.ic3-pdr", "sf.chisel-hdl", "sf.equiv-lec", "sf.k-induction", "sf.formal-bmc", "sf.openroad-flow", "sf.yosys-fpga", "sf.linker-elf", "sf.pla-sop", "sf.code-and", "sf.alu-bit", "sf.full-add", "sf.cmos-nand", "sf.gp-bit", "sf.rotate2", "sf.cla-cout", "sf.sub-bin", "sf.barrel2", "sf.sll2", "sf.srl2", "sf.sra2", "sf.full-sub", "sf.pop-2", "sf.bcd-cy", "sf.crc-n", "sf.sat-ad", "sf.eq-fd", "sf.clz-b", "sf.ctz-b", "sf.lt2", "sf.ge2", "sf.mul-s", "sf.rnd-s", "sf.prio", "sf.uniq", "sf.fullc", "sf.dcx", "sf.xprop", "sf.cloop", "sf.synth", "sf.casez", "sf.casex", "sf.uif", "sf.pif", "sf.infl", "sf.block", "sf.nba", "sf.alwc", "sf.genv", "sf.ks", "sf.bk", "sf.csa32", "sf.be", "sf.popc", "sf.lzc", "sf.satadd", "sf.ohmux", "sf.wall", "sf.dadd", "sf.hc", "sf.csa42", "sf.booth4", "sf.arrm", "sf.rest", "sf.tzc", "sf.ha", "sf.fa2", "sf.rca", "sf.cla2", "sf.mux4", "sf.dec3", "sf.enc4", "sf.absv", "sf.sat2", "sf.cmp2", "sf.eq2", "sf.neq2", "sf.min2", "sf.max2", "sf.clz2", "sf.rev2", "sf.cla3", "sf.rot2", "sf.pop3", "sf.bcd2", "sf.crc2", "sf.lut2", "sf.cmp3", "sf.shl2"],
  sequential_timing: ["sf.timing-diagram", "sf.jtag-scan", "sf.meta-sync", "sf.dll-deskew", "sf.cdc-reconverge", "sf.boundary-scan", "sf.sta-signoff", "sf.atpg-patterns", "sf.reset-cdc", "sf.vga-ps2", "sf.setup-live", "sf.two-ff", "sf.reg-hold", "sf.edge-rise", "sf.timing-delay", "sf.t-ff", "sf.d-latch", "sf.sipo2", "sf.piso2", "sf.lfsr3", "sf.cdc-pulse", "sf.pwm2", "sf.edge-both", "sf.gray-inc", "sf.gray-sync", "sf.uart-bit", "sf.async-rst", "sf.por-sync", "sf.clk-en", "sf.uart-st", "sf.uart-sp", "sf.pwm-dy", "sf.gfree", "sf.wdt", "sf.por", "sf.sync-r", "sf.pll-lk", "sf.div2", "sf.skew", "sf.lfsr-t", "sf.hold-x", "sf.setup-x", "sf.uart-rx", "sf.uart-tx", "sf.pwm-f", "sf.cdc-h", "sf.minp", "sf.jit", "sf.mcyc", "sf.fpath", "sf.slack", "sf.unc", "sf.duty", "sf.reconv", "sf.cskew", "sf.uskew", "sf.borrow", "sf.platch", "sf.scen", "sf.tck", "sf.tdi", "sf.mpw", "sf.tsu", "sf.thld", "sf.tcq", "sf.jitt", "sf.cdc", "sf.pw", "sf.asyn", "sf.retim", "sf.slack2", "sf.skew2", "sf.mtbf2", "sf.sync2", "sf.latch2", "sf.recov2", "sf.duty2", "sf.glitch2", "sf.hold2", "sf.setup2", "sf.jitter2", "sf.cdc2", "sf.meta2", "sf.async2", "sf.pulse2", "sf.edge2", "sf.setup3", "sf.hold3", "sf.skew3", "sf.meta3", "sf.sync3", "sf.async3", "sf.edge3", "sf.latch3"],
  fsm: ["sf.mealy-moore", "sf.onehot-encode", "sf.johnson-ring", "sf.mutex-light", "sf.gray2", "sf.fsm-toggle", "sf.traffic", "sf.counter4", "sf.moore-out", "sf.mealy-out", "sf.onehot-ok", "sf.jk-tog", "sf.sr-hold", "sf.johnson3", "sf.gray-n", "sf.bin-oh", "sf.therm", "sf.d-en", "sf.safe-f", "sf.illeg", "sf.vend", "sf.ufsm", "sf.hamp", "sf.rst-s", "sf.genc", "sf.ovlap", "sf.unreach", "sf.dead-st", "sf.lock-in", "sf.cov-arc", "sf.oh-dec", "sf.def-x", "sf.min-h", "sf.sync-rel", "sf.moore2", "sf.mealy2", "sf.onehot2", "sf.jk2", "sf.sr2", "sf.toggle2", "sf.traffic2", "sf.mutex2"],
  microarchitecture: ["sf.branch-predict", "sf.hazard-forward", "sf.store-buffer", "sf.lsq-store-fwd", "sf.microcode-seq", "sf.spectre-fence", "sf.btb-ras", "sf.rvv-vector", "sf.fpu-pipe", "sf.booth-float", "sf.delay-slot", "sf.microcode-stack", "sf.muldiv-unit", "sf.scoreboard-csr", "sf.pipe-hazard", "sf.forward-mux", "sf.stall-tax", "sf.load-use-stall", "sf.cpi-reflect", "sf.path-synth", "sf.hazard-or", "sf.byp-mux", "sf.rob-ready", "sf.fwd-ab", "sf.kill-f", "sf.haz-raw", "sf.haz-waw", "sf.br-flush", "sf.wb-sel3", "sf.pred-t", "sf.btb-hit", "sf.ras-pu", "sf.ras-po", "sf.st-buf", "sf.csa", "sf.ld-use", "sf.fwd-m", "sf.br-mis", "sf.btb-ms", "sf.rob-rt", "sf.iq-fl", "sf.lsq-o", "sf.bimod", "sf.gshare", "sf.rename", "sf.flist", "sf.rat-m", "sf.snap", "sf.nuke", "sf.replay", "sf.tage", "sf.btb-u", "sf.iss-p", "sf.alu-i", "sf.mem-i", "sf.lsq-l", "sf.lsq-s", "sf.ras-m", "sf.rob-f", "sf.iq-e", "sf.lsq-f", "sf.st-fwd", "sf.ld-kill", "sf.tage-a", "sf.btb-f", "sf.ras-f", "sf.rob-ret", "sf.iq-w", "sf.ldq-ord", "sf.st-age", "sf.wake-b", "sf.sel-age", "sf.br-free", "sf.alu-p1", "sf.bht-t", "sf.misp-r", "sf.stlf", "sf.pfwd", "sf.memdep", "sf.ldq-f", "sf.preg", "sf.fl-rec", "sf.iq-f", "sf.stq-f", "sf.poison", "sf.disp-w", "sf.iss-w", "sf.bypass", "sf.stset", "sf.ras-ov", "sf.free-l", "sf.btb-m", "sf.ras-u", "sf.ras-d", "sf.ret-s", "sf.ibr", "sf.loop-t", "sf.itt", "sf.meta", "sf.conf", "sf.nlu", "sf.awake", "sf.selq", "sf.tageu", "sf.btba", "sf.cmw", "sf.sqsh", "sf.renm", "sf.robc", "sf.iqs", "sf.alu2", "sf.mulp", "sf.divp", "sf.agen", "sf.lsu2", "sf.brp", "sf.dcp", "sf.icp", "sf.fpup", "sf.ldf", "sf.pfq", "sf.stl2", "sf.lsq", "sf.stq", "sf.iqf", "sf.robn", "sf.byp2", "sf.kill2", "sf.stal2", "sf.flsh2", "sf.wake2", "sf.ren2", "sf.free2", "sf.iss2", "sf.cmmt2", "sf.sqsh2", "sf.raw2", "sf.btb2", "sf.age3", "sf.wake3", "sf.rob3", "sf.iq3", "sf.fwd3", "sf.stall3", "sf.flush3", "sf.pred3", "sf.ras2", "sf.btb3", "sf.ren3", "sf.free3", "sf.iss3", "sf.kill3", "sf.cmmt3", "sf.sqsh3", "sf.lsq2", "sf.stq2", "sf.byp3", "sf.raw3", "sf.fwd2", "sf.rob2", "sf.iq2", "sf.wake4", "sf.pred2", "sf.btb4", "sf.flush2", "sf.stall2", "sf.haz2", "sf.fwd4", "sf.kill4", "sf.wb4"],
  memory_systems: ["sf.cache-hit", "sf.cache-write-tlb", "sf.flash-ftl", "sf.ddr5-train", "sf.mesi-protocol", "sf.directory-coher", "sf.tlb-shootdown", "sf.chipkill-ecc", "sf.rowhammer-trr", "sf.mbist-patterns", "sf.sv39-walk", "sf.raid-levels", "sf.dram-ctrl", "sf.iommu-map", "sf.hbm-stack", "sf.cxl-link", "sf.split-cache", "sf.ecc-hamming", "sf.mesi-coherence", "sf.page-table-walk", "sf.async-fifo", "sf.tag-hit", "sf.regfile2", "sf.mem-bit", "sf.rom-lut", "sf.handshake", "sf.byte-we", "sf.tag-valid", "sf.dirty-bit", "sf.wbuf-fire", "sf.store-fwd", "sf.fifo-flag", "sf.mesi-m", "sf.load-al", "sf.cache-repl", "sf.store-sz", "sf.mesi-s", "sf.tlb-hit", "sf.ecc-par", "sf.pte-v", "sf.mesi-e", "sf.tag-way", "sf.tlb-ms", "sf.pfault", "sf.mshr-a", "sf.victim", "sf.snoop-h", "sf.bank-cf", "sf.row-hit", "sf.refresh", "sf.ecc-cor", "sf.bist-g", "sf.asid-t", "sf.way-pr", "sf.ham-sy", "sf.secded", "sf.raid-p", "sf.mirror", "sf.c-wb", "sf.c-inv", "sf.way-l", "sf.pte-r", "sf.pref", "sf.mesi-i", "sf.l2-h", "sf.l2-m", "sf.line-f", "sf.crit-w", "sf.pte-w", "sf.pte-x", "sf.i-hit", "sf.moesi-o", "sf.dir-o", "sf.stlb-m", "sf.g-bit", "sf.pte-u", "sf.pte-a", "sf.pte-d", "sf.mshr-f", "sf.mesi-f", "sf.dir-inv", "sf.tlb-sd", "sf.way-p", "sf.nru", "sf.rrpv", "sf.incl2", "sf.mshr-m", "sf.vipt-a", "sf.tlb-m", "sf.pg-flt", "sf.fshare", "sf.fillb", "sf.walloc", "sf.pte-g", "sf.excl-c", "sf.huge-p", "sf.pref-st", "sf.wcomb", "sf.nc-r", "sf.dir-sh", "sf.dir-own", "sf.tlb-f", "sf.sect", "sf.snp-f", "sf.incl-l2", "sf.excl-l2", "sf.wna", "sf.vic-c", "sf.page-w", "sf.tlb-w", "sf.sf-m", "sf.strp", "sf.sbuf", "sf.plru", "sf.srrip", "sf.waya", "sf.fb", "sf.mshrc", "sf.dirf", "sf.mesio", "sf.moesif", "sf.setd", "sf.hitum", "sf.filld", "sf.dinv", "sf.prefn", "sf.vicw", "sf.snpd", "sf.invk", "sf.wbd", "sf.filq", "sf.l2h", "sf.l2m", "sf.msha", "sf.mfull", "sf.llsc", "sf.scfl", "sf.amoa", "sf.amos", "sf.excl", "sf.rawr", "sf.warw", "sf.waww", "sf.wbfill", "sf.vicb", "sf.dirinv", "sf.mesi2", "sf.plru2", "sf.mshr2", "sf.pref2", "sf.tlb2", "sf.waw2", "sf.war2", "sf.snoop2", "sf.incl3", "sf.owner2", "sf.way2", "sf.inv2", "sf.clean2", "sf.tag2", "sf.way3", "sf.set2", "sf.lru2", "sf.mesi3", "sf.inv3", "sf.wb2", "sf.fill2", "sf.mshr3", "sf.tlb3", "sf.pref3", "sf.snoop3", "sf.dirty2", "sf.victim2", "sf.line2", "sf.excl2", "sf.tag3", "sf.way4", "sf.set3", "sf.lru3", "sf.mesi4", "sf.inv4", "sf.wb3", "sf.fill3", "sf.tag4", "sf.way5", "sf.set4", "sf.lru4", "sf.mesi5", "sf.inv5", "sf.wb5", "sf.fill4"],
  interconnect: ["sf.tri-state", "sf.spi-i2c", "sf.apb-bridge", "sf.wishbone-classic", "sf.ucie-retimer", "sf.noc-qos", "sf.tilelink-uh", "sf.serdes-eq", "sf.link-retry", "sf.axi-stream", "sf.amba-chi", "sf.cxl-mem", "sf.wifi-ble-mac", "sf.advanced-packaging", "sf.axi-lite", "sf.canfd-lin", "sf.can-ctrl", "sf.ethernet-mac", "sf.i2s-audio", "sf.usb-device", "sf.pcie-link", "sf.noc-router", "sf.async-fifo", "sf.sync-fifo-arb", "sf.serdes-cdr", "sf.i3c-bus", "sf.ucie-die", "sf.sd-emmc", "sf.hdmi-link", "sf.qspi-flash", "sf.mipi-csi", "sf.uart-pwm", "sf.open-drain", "sf.ready-valid", "sf.handshake", "sf.uart-shift", "sf.wb-mux", "sf.valid-stall", "sf.sel-oe-drive", "sf.arbiter2", "sf.rr-arb", "sf.skid", "sf.credit", "sf.prio3", "sf.beat-two", "sf.axi-fire", "sf.credit-ret", "sf.skid-full", "sf.noc-route", "sf.spi-fire", "sf.i2c-ack", "sf.apb-psel", "sf.ahb-rdy", "sf.can-arb", "sf.qspi-cs", "sf.i2s-lr", "sf.inv-ack", "sf.ipi", "sf.scan-e", "sf.jtag-t", "sf.bscan-c", "sf.lvds", "sf.dir-ow", "sf.msip", "sf.plic-c", "sf.ssip", "sf.meip", "sf.seip", "sf.afifo-f", "sf.gray-f", "sf.gray-e", "sf.spi-mo", "sf.i2c-st", "sf.i2c-sp", "sf.spi-mi", "sf.w-last", "sf.b-fire", "sf.ar-fire", "sf.r-last", "sf.aw-fire", "sf.w-fire", "sf.r-fire", "sf.wstrb", "sf.bid-m", "sf.rid-m", "sf.excl-ok", "sf.resp-s", "sf.resp-d", "sf.apb-e", "sf.ahb-t", "sf.awlen", "sf.awbrst", "sf.axsize", "sf.qos", "sf.narrow", "sf.wb-c", "sf.tl-a", "sf.lock-ax", "sf.tl-d", "sf.chi-r", "sf.axc", "sf.axp", "sf.region", "sf.upsz", "sf.dnsz", "sf.awc", "sf.axi-b", "sf.axi-r", "sf.axi-ex", "sf.tl-c", "sf.chi-snp", "sf.noc-vc", "sf.id-cam", "sf.wrap-b", "sf.axi-w", "sf.axi-aw", "sf.tl-b", "sf.tl-e", "sf.chi-dat", "sf.chi-rsp", "sf.wlast", "sf.rlast", "sf.axi-ar", "sf.arlen", "sf.awid", "sf.arid", "sf.axbrst", "sf.fixed-b", "sf.axlock", "sf.qos-n", "sf.ex-ok", "sf.ex-fail", "sf.axuser", "sf.beat-g", "sf.atop", "sf.wrr", "sf.pri-age", "sf.rr-g", "sf.tok-b", "sf.bw-cap", "sf.id-haz", "sf.reord", "sf.aw-w", "sf.ar-rdy", "sf.afifo", "sf.b-hs", "sf.chi-rq", "sf.flit", "sf.hflit", "sf.tflit", "sf.worm", "sf.vc-cr", "sf.barr", "sf.xy-rt", "sf.mesh", "sf.adapt", "sf.esc-vc", "sf.turn-m", "sf.hotsp", "sf.valiant", "sf.wfirst", "sf.nlast", "sf.tori", "sf.dline", "sf.obliv", "sf.bpres", "sf.arbr", "sf.arbf", "sf.vchan", "sf.sa-g", "sf.agea", "sf.marb", "sf.arbl", "sf.credb", "sf.vcg", "sf.stg", "sf.rcg", "sf.cutt", "sf.qosw", "sf.pinv", "sf.dimo", "sf.xyyx", "sf.looka", "sf.specsa", "sf.tokb", "sf.mcast", "sf.flitq", "sf.sah", "sf.vah", "sf.xbarg", "sf.routet", "sf.inj", "sf.ej", "sf.ordr", "sf.vca", "sf.swa", "sf.xbac", "sf.headh", "sf.bodyh", "sf.tailh", "sf.credr", "sf.vcstl", "sf.xyr", "sf.yxr", "sf.escp", "sf.date", "sf.ucast", "sf.barack", "sf.wrap", "sf.pktg", "sf.minr", "sf.holb", "sf.west", "sf.nrth", "sf.adpt", "sf.vali", "sf.hopc", "sf.turnc", "sf.sth", "sf.est", "sf.vcz", "sf.vco", "sf.cthru", "sf.ageq", "sf.priq", "sf.wh", "sf.skid2", "sf.crd2", "sf.rr2", "sf.prio2", "sf.beat2", "sf.stallv", "sf.flit2", "sf.qos2", "sf.retry2", "sf.nack2", "sf.ack2", "sf.tail2", "sf.route2", "sf.hop2", "sf.turn2", "sf.token2", "sf.burst2", "sf.id2", "sf.req2", "sf.resp2", "sf.lock2", "sf.split2", "sf.merge2", "sf.fan2", "sf.cred2", "sf.vc2", "sf.rtry2", "sf.tmo2", "sf.bpres2", "sf.adec2", "sf.arb2", "sf.skid3", "sf.flit3", "sf.qos3", "sf.token3", "sf.route3", "sf.hop3", "sf.turn3", "sf.nack3", "sf.ack3", "sf.beat3", "sf.burst3", "sf.id3", "sf.cred3", "sf.vc3", "sf.lock3", "sf.split3", "sf.rdy3", "sf.merge3", "sf.wide2", "sf.req3", "sf.resp3", "sf.arb3", "sf.skid4", "sf.flit4", "sf.qos4", "sf.beat4", "sf.burst4", "sf.id4", "sf.cred4", "sf.vc4", "sf.lock4", "sf.split4", "sf.rdy2", "sf.token4", "sf.route4", "sf.hop4", "sf.turn4", "sf.nack4", "sf.ack4", "sf.skid5", "sf.flit5"],
  computer_org: ["sf.branch-predict", "sf.mmio-trap", "sf.rpmb-auth", "sf.fault-inject", "sf.iommu-translate", "sf.tee-enclave", "sf.riscv-pmp", "sf.debug-module", "sf.sbom-supply", "sf.devicetree-zephyr", "sf.rust-embedded-rt", "sf.rtos-task", "sf.endian-align", "sf.dma-bus", "sf.atomics-lrsc", "sf.secure-boot", "sf.tpm-puf", "sf.nvme-queue", "sf.hypervisor-vm", "sf.virtio-queue", "sf.sha-trng", "sf.sg-dma", "sf.crypto-aes", "sf.timer-irq", "sf.cpi-reflect", "sf.datapath1", "sf.pipe-hazard", "sf.path-synth", "sf.forward-mux", "sf.pc-inc", "sf.zero-detect", "sf.imm-mux", "sf.bin2gray", "sf.slt-bit", "sf.sign-ext", "sf.stack-ptr", "sf.branch-eq", "sf.jal-link", "sf.irq-mask", "sf.eq-w2", "sf.jalr-base", "sf.lui-hi", "sf.auipc", "sf.mmio-sel", "sf.gray-bin", "sf.csr-we", "sf.mret-pc", "sf.mie-bit", "sf.mepc-sv", "sf.dma-req", "sf.tim-irq", "sf.ecall", "sf.mtvec-b", "sf.wfi-wt", "sf.cause-c", "sf.mip-bit", "sf.fence-i", "sf.lr-sc", "sf.sfence", "sf.amo-add", "sf.tlb-sh", "sf.nmi", "sf.pmp-en", "sf.mtcmp", "sf.stip", "sf.mtip", "sf.mret-e", "sf.fclass", "sf.sret", "sf.amo-an", "sf.div0", "sf.stk-pu", "sf.norm-l", "sf.illegal", "sf.ebreak", "sf.mtval", "sf.priv-m", "sf.trap-e", "sf.irq-t", "sf.cause-x", "sf.vect", "sf.priv-s", "sf.priv-u", "sf.pmp-r", "sf.pmp-w", "sf.pmp-x", "sf.satp-m", "sf.epc-a", "sf.mtval-z", "sf.medeleg", "sf.mideleg", "sf.stvec", "sf.sepc", "sf.scause", "sf.sie", "sf.stval", "sf.spie", "sf.mpie", "sf.spp", "sf.mpp", "sf.mprv", "sf.sum", "sf.tvm", "sf.tsr", "sf.mcause", "sf.mcause-i", "sf.mscratch", "sf.sscratch", "sf.mip-p", "sf.pmp-l", "sf.pmp-a", "sf.vect-t", "sf.misa-a", "sf.mhart", "sf.satp-p", "sf.stimec", "sf.senv", "sf.misa-m", "sf.scause-i", "sf.stvec-v", "sf.sstatus", "sf.sie-g", "sf.sip-p", "sf.sedeleg", "sf.sideleg", "sf.sepc-w", "sf.stval-c", "sf.pmpcfg", "sf.mmie", "sf.mieg", "sf.mepcw", "sf.mtvalc", "sf.wfiw", "sf.srete", "sf.sfencv", "sf.sv39v", "sf.mxrb", "sf.twb", "sf.ube", "sf.menvc", "sf.senvc", "sf.scount", "sf.mcounth", "sf.minh", "sf.cyc", "sf.instr", "sf.timr", "sf.hpme", "sf.mhpme", "sf.sscof", "sf.stcmp", "sf.mtime", "sf.asidf", "sf.tlbsf", "sf.ecalu", "sf.mretr", "sf.sretr", "sf.pmpr", "sf.pmpw", "sf.satpm", "sf.wfi", "sf.vmf", "sf.pmpx", "sf.pmpc", "sf.henvc", "sf.mtimeh", "sf.mstat", "sf.mepcr", "sf.bne2", "sf.blt2", "sf.aluctl", "sf.jtar", "sf.ldsext", "sf.stbe", "sf.pchk", "sf.trapg", "sf.bge2", "sf.bltu2", "sf.slti2", "sf.andi2", "sf.ori2", "sf.csrr2", "sf.csrw2", "sf.fence2", "sf.xori2", "sf.slli2", "sf.srli2", "sf.lui2", "sf.jalr2", "sf.lb2", "sf.sw2", "sf.ebreak2", "sf.pc2", "sf.imm2", "sf.alu3", "sf.beq2", "sf.lw2", "sf.sw3", "sf.csr2", "sf.trap2", "sf.reg2", "sf.dec2", "sf.auipc2", "sf.jal2", "sf.bne3", "sf.slt2", "sf.mul2", "sf.abi2", "sf.div3", "sf.rem2", "sf.fence3", "sf.ecall2", "sf.mux2", "sf.isa2", "sf.sub2", "sf.add3", "sf.pc3", "sf.imm3", "sf.alu4", "sf.beq3", "sf.lw3", "sf.sw4", "sf.csr3", "sf.trap3"],
};

export type DomainLabLink = {
  domainId: string;
  missionId: string;
  title: string;
  scaffold: string;
  /** Starter seed when present — blank/closed-tool desks omit. */
  seed?: string | undefined;
};

function capsuleById(id: string): ChallengeCapsule | undefined {
  return SIGNAL_FOUNDRY.find((c) => c.id === id);
}

function toLink(domainId: string, pick: ChallengeCapsule): DomainLabLink {
  const link: DomainLabLink = {
    domainId,
    missionId: pick.id,
    title: pick.title,
    scaffold: pick.scaffold,
  };
  const seed = typeof (pick as { seed?: string }).seed === "string" ? (pick as { seed?: string }).seed : undefined;
  if (seed !== undefined) link.seed = seed;
  return link;
}

/** Preferred rebuild labs per weak domain (living first, then blueprint electives). */

/** Specialty electives for weak domains (path/exam fail handoff). */
export function specialtyElectivesForWeakDomains(
  domainIds: string[] | null | undefined,
  limitPerDomain = 2,
): DomainLabLink[] {
  if (!domainIds?.length) return [];
  const out: DomainLabLink[] = [];
  const seen = new Set<string>();
  const lim = Math.max(1, Math.min(6, limitPerDomain | 0));
  for (const d of domainIds) {
    const prefs = DOMAIN_SPECIALTY_ELECTIVES[d] ?? DOMAIN_LAB_PREFERENCE[d] ?? [];
    // Prefer distinct mastery; archive reskins only fill if under limit.
    const ranked = [
      ...prefs.filter((id) => isDistinctLab(id)),
      ...prefs.filter((id) => !isDistinctLab(id) && !isArchiveLab(id)),
      ...prefs.filter((id) => isArchiveLab(id)),
    ];
    let n = 0;
    for (const id of ranked) {
      if (n >= lim) break;
      if (seen.has(id)) continue;
      const cap = capsuleById(id);
      if (!cap) continue;
      // Default handoff: skip pure archive unless nothing distinct exists yet
      if (isArchiveLab(id) && n > 0) continue;
      if (isArchiveLab(id) && ranked.some((x) => isDistinctLab(x) && !seen.has(x))) continue;
      seen.add(id);
      out.push(toLink(d, cap));
      n++;
    }
  }
  return out;
}


/** Full specialty elective mission ids for a domain (test/debug). */
export function specialtyElectiveIdsForDomain(domainId: string): string[] {
  const prefs = DOMAIN_SPECIALTY_ELECTIVES[domainId] ?? [];
  // Distinct first, then non-archive, archive last — callers that dump full lists stay honest.
  return [
    ...prefs.filter((id) => isDistinctLab(id)),
    ...prefs.filter((id) => !isDistinctLab(id) && !isArchiveLab(id)),
    ...prefs.filter((id) => isArchiveLab(id)),
  ];
}

/** Capped specialty handoff for Home/UI walls (distinct-first, default 6). */
export function homeSpecialtyElectiveIdsForDomain(domainId: string, limit = 6): string[] {
  const ranked = specialtyElectiveIdsForDomain(domainId);
  const out: string[] = [];
  for (const id of ranked) {
    if (isArchiveLab(id) && out.length > 0) continue;
    if (!capsuleById(id)) continue;
    out.push(id);
    if (out.length >= Math.max(1, Math.min(12, limit | 0))) break;
  }
  return out;
}

export function livingLabsForWeakDomains(
  domainIds: string[] | null | undefined,
  limitPerDomain = 3,
): DomainLabLink[] {
  if (!domainIds?.length) return [];
  const out: DomainLabLink[] = [];
  const seen = new Set<string>();
  const lim = Math.max(1, Math.min(6, limitPerDomain | 0));
  for (const d of domainIds) {
    const prefs = DOMAIN_LAB_PREFERENCE[d] ?? [];
    const specialty = DOMAIN_SPECIALTY_ELECTIVES[d] ?? [];
    const pick = (c: ChallengeCapsule | undefined): boolean => {
      if (!c || seen.has(c.id)) return false;
      seen.add(c.id);
      out.push(toLink(d, c));
      return true;
    };
    const prefCaps = prefs.map((id) => capsuleById(id)).filter(Boolean) as ChallengeCapsule[];
    // Distinct living first, then other living — archive reskins last.
    const rankLiving = (c: ChallengeCapsule) =>
      isDistinctLab(c.id) ? 0 : isArchiveLab(c.id) ? 2 : 1;
    // In-domain living first (so computer_org is not stolen by microarchitecture prefs),
    // then cross-domain living prefs (e.g. memory_systems still hands off handshake rebuilds).
    const livingInDomain = prefCaps
      .filter((c) => c.scaffold === "living" && c.domainId === d)
      .sort((a, b) => rankLiving(a) - rankLiving(b));
    const livingCross = prefCaps
      .filter((c) => c.scaffold === "living" && c.domainId !== d)
      .sort((a, b) => rankLiving(a) - rankLiving(b));
    const livingPrefs = [...livingInDomain, ...livingCross];
    const otherPrefs = prefCaps.filter((c) => c.scaffold !== "living" && c.scaffold !== "blueprint");
    const blueprintRank = (id: string) => {
      const si = specialty.indexOf(id);
      if (si >= 0) return si;
      const pi = prefs.indexOf(id);
      return 100 + (pi < 0 ? 50 : pi);
    };
    const blueprintPrefs = [
      ...specialty
        .map((id) => capsuleById(id))
        .filter((c): c is ChallengeCapsule => !!c && c.scaffold === "blueprint"),
      ...prefCaps.filter((c) => c.scaffold === "blueprint"),
    ].sort((a, b) => blueprintRank(a.id) - blueprintRank(b.id));

    const livingPrimary =
      livingInDomain[0] ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d && c.scaffold === "living") ??
      livingCross[0];

    let n = 0;
    const livingCap = Math.max(1, lim - (blueprintPrefs.length && lim >= 2 ? 1 : 0));
    // In-domain living rebuild first (skip if already claimed by an earlier weak domain).
    if (livingPrimary && pick(livingPrimary)) n++;
    else {
      for (const c of livingInDomain) {
        if (pick(c)) {
          n++;
          break;
        }
      }
    }
    // Reserve one cross-domain living handoff when room — prefer flow-control
    // (ready/valid/handshake) so memory weak-domains still rebuild bus discipline.
    if (n < livingCap && livingCross.length) {
      const crossRank = (id: string) =>
        /ready-valid|handshake|async-fifo|valid-stall/.test(id) ? 0 : 1;
      const orderedCross = [...livingCross].sort((a, b) => crossRank(a.id) - crossRank(b.id));
      for (const c of orderedCross) {
        if (pick(c)) {
          n++;
          break;
        }
      }
    }
    for (const c of livingInDomain) {
      if (n >= livingCap) break;
      if (pick(c)) n++;
    }
    for (const c of livingPrefs) {
      if (n >= livingCap) break;
      if (pick(c)) n++;
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (n >= Math.max(1, lim - (blueprintPrefs.length && lim >= 2 ? 1 : 0))) break;
      if (c.domainId === d && c.scaffold === "living" && pick(c)) n++;
    }
    // One closed-tool specialty elective when room remains.
    if (n < lim) {
      for (const c of blueprintPrefs) {
        if (pick(c)) {
          n++;
          break;
        }
      }
    }
    // Fill remainder with more living / predict / prefs / domain peers.
    for (const c of livingPrefs) {
      if (n >= lim) break;
      if (pick(c)) n++;
    }
    for (const c of otherPrefs) {
      if (n >= lim) break;
      if (pick(c)) n++;
    }
    for (const c of prefCaps) {
      if (n >= lim) break;
      if (pick(c)) n++;
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (n >= lim) break;
      if (c.domainId === d && c.scaffold === "living" && pick(c)) n++;
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (n >= lim) break;
      if (c.domainId === d && pick(c)) n++;
    }
  }
  return out;
}

export function livingLabForMission(missionId: string | null | undefined): DomainLabLink | null {
  if (!missionId?.startsWith("sf.")) return null;
  const pick = capsuleById(missionId);
  if (!pick) return null;
  return toLink(pick.domainId, pick);
}

export function domainLabPreferenceIds(): string[] {
  return Object.keys(DOMAIN_LAB_PREFERENCE);
}
