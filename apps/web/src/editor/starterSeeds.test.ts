import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { applyStarterSeed, resetStarterSeedGuard } from "./starterSeeds";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "starterSeeds.ts"), "utf8");

describe("starterSeeds module", () => {
  it("exports apply and reset guard", () => {
    expect(typeof applyStarterSeed).toBe("function");
    expect(typeof resetStarterSeedGuard).toBe("function");
    resetStarterSeedGuard();
  });

  it("covers first-hour inverter and gate1-boss", () => {
    expect(src).toMatch(/kind === "inverter"/);
    const inv = src.split('kind === "inverter"')[1]?.split("if (kind ===")[0] ?? "";
    expect(inv).toMatch(/C-INPUT/);
    expect(inv).toMatch(/C-LED/);
    expect(inv).toMatch(/Living Device|LED Y/);
    // First light is I/O-only — learner places NOT
    expect(inv).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(inv).not.toMatch(/addWire/);
    expect(inv).toMatch(/armPlaceType/);
    expect(src).toMatch(/kind === "gate1-boss"/);
    const boss = src.split('kind === "gate1-boss"')[1]?.split("if (kind ===")[0] ?? "";
    expect(boss).not.toMatch(/addWire/);
  });

  it("living nmos2/pmos2/pass2/ratio2/aoi2/oai2/tg2/keeper2 seeds are I/O-only", () => {
    for (const kind of ["nmos2", "pmos2", "pass2", "ratio2", "aoi2", "oai2", "tg2", "keeper2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living token4/route4/hop4/turn4/nack4/ack4/skid5/flit5 seeds are I/O-only", () => {
    for (const kind of ["token4", "route4", "hop4", "turn4", "nack4", "ack4", "skid5", "flit5"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tag4/way5/set4/lru4/mesi5/inv5/wb5/fill4 seeds are I/O-only", () => {
    for (const kind of ["tag4", "way5", "set4", "lru4", "mesi5", "inv5", "wb5", "fill4"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living noise3/glitch4/tri3/od3/hyst3/zdet3/maj4/schmitt3 seeds are I/O-only", () => {
    for (const kind of ["noise3", "glitch4", "tri3", "od3", "hyst3", "zdet3", "maj4", "schmitt3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living setup3/hold3/skew3/meta3/sync3/async3/edge3/latch3 seeds are I/O-only", () => {
    for (const kind of ["setup3", "hold3", "skew3", "meta3", "sync3", "async3", "edge3", "latch3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living pc3/imm3/alu4/beq3/lw3/sw4/csr3/trap3 seeds are I/O-only", () => {
    for (const kind of ["pc3", "imm3", "alu4", "beq3", "lw3", "sw4", "csr3", "trap3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living pred2/btb4/flush2/stall2/haz2/fwd4/kill4/wb4 seeds are I/O-only", () => {
    for (const kind of ["pred2", "btb4", "flush2", "stall2", "haz2", "fwd4", "kill4", "wb4"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living beat4/burst4/id4/cred4/vc4/lock4/split4/rdy2 seeds are I/O-only", () => {
    for (const kind of ["beat4", "burst4", "id4", "cred4", "vc4", "lock4", "split4", "rdy2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living moore2/mealy2/onehot2/jk2/sr2/toggle2/traffic2/mutex2 seeds are I/O-only", () => {
    for (const kind of ["moore2", "mealy2", "onehot2", "jk2", "sr2", "toggle2", "traffic2", "mutex2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tag3/way4/set3/lru3/mesi4/inv4/wb3/fill3 seeds are I/O-only", () => {
    for (const kind of ["tag3", "way4", "set3", "lru3", "mesi4", "inv4", "wb3", "fill3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sop2/pos2/prime2/cov3/nand4/nor4/dist3/compl3 seeds are I/O-only", () => {
    for (const kind of ["sop2", "pos2", "prime2", "cov3", "nand4", "nor4", "dist3", "compl3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living div3/rem2/fence3/ecall2/mux2/isa2/sub2/add3 seeds are I/O-only", () => {
    for (const kind of ["div3", "rem2", "fence3", "ecall2", "mux2", "isa2", "sub2", "add3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living merge3/wide2/req3/resp3/arb3/skid4/flit4/qos4 seeds are I/O-only", () => {
    for (const kind of ["merge3", "wide2", "req3", "resp3", "arb3", "skid4", "flit4", "qos4"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living lsq2/stq2/byp3/raw3/fwd2/rob2/iq2/wake4 seeds are I/O-only", () => {
    for (const kind of ["lsq2", "stq2", "byp3", "raw3", "fwd2", "rob2", "iq2", "wake4"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living cla3/rot2/pop3/bcd2/crc2/lut2/cmp3/shl2 seeds are I/O-only", () => {
    for (const kind of ["cla3", "rot2", "pop3", "bcd2", "crc2", "lut2", "cmp3", "shl2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living beat3/burst3/id3/cred3/vc3/lock3/split3/rdy3 seeds are I/O-only", () => {
    for (const kind of ["beat3", "burst3", "id3", "cred3", "vc3", "lock3", "split3", "rdy3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living noise2/glitch3/tri2/od2/hyst2/zdet2/maj2/schmitt2 seeds are I/O-only", () => {
    for (const kind of ["noise2", "glitch3", "tri2", "od2", "hyst2", "zdet2", "maj2", "schmitt2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living reg2/dec2/auipc2/jal2/bne3/slt2/mul2/abi2 seeds are I/O-only", () => {
    for (const kind of ["reg2", "dec2", "auipc2", "jal2", "bne3", "slt2", "mul2", "abi2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mshr3/tlb3/pref3/snoop3/dirty2/victim2/line2/excl2 seeds are I/O-only", () => {
    for (const kind of ["mshr3", "tlb3", "pref3", "snoop3", "dirty2", "victim2", "line2", "excl2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living hold2/setup2/jitter2/cdc2/meta2/async2/pulse2/edge2 seeds are I/O-only", () => {
    for (const kind of ["hold2", "setup2", "jitter2", "cdc2", "meta2", "async2", "pulse2", "edge2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living flit3/qos3/token3/route3/hop3/turn3/nack3/ack3 seeds are I/O-only", () => {
    for (const kind of ["flit3", "qos3", "token3", "route3", "hop3", "turn3", "nack3", "ack3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living ras2/btb3/ren3/free3/iss3/kill3/cmmt3/sqsh3 seeds are I/O-only", () => {
    for (const kind of ["ras2", "btb3", "ren3", "free3", "iss3", "kill3", "cmmt3", "sqsh3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living pc2/imm2/alu3/beq2/lw2/sw3/csr2/trap2 seeds are I/O-only", () => {
    for (const kind of ["pc2", "imm2", "alu3", "beq2", "lw2", "sw3", "csr2", "trap2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tag2/way3/set2/lru2/mesi3/inv3/wb2/fill2 seeds are I/O-only", () => {
    for (const kind of ["tag2", "way3", "set2", "lru2", "mesi3", "inv3", "wb2", "fill2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living cred2/vc2/rtry2/tmo2/bpres2/adec2/arb2/skid3 seeds are I/O-only", () => {
    for (const kind of ["cred2", "vc2", "rtry2", "tmo2", "bpres2", "adec2", "arb2", "skid3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living age3/wake3/rob3/iq3/fwd3/stall3/flush3/pred3 seeds are I/O-only", () => {
    for (const kind of ["age3", "wake3", "rob3", "iq3", "fwd3", "stall3", "flush3", "pred3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living nm2/vil2/vih2/vol2/voh2/fan3/tau2/slew2 seeds are I/O-only", () => {
    for (const kind of ["nm2", "vil2", "vih2", "vol2", "voh2", "fan3", "tau2", "slew2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sat2/cmp2/eq2/neq2/min2/max2/clz2/rev2 seeds are I/O-only", () => {
    for (const kind of ["sat2", "cmp2", "eq2", "neq2", "min2", "max2", "clz2", "rev2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living dmorg2/absorp2/idem2/ident2/annul2/dist2/compl2/xorid2 seeds are I/O-only", () => {
    for (const kind of ["dmorg2", "absorp2", "idem2", "ident2", "annul2", "dist2", "compl2", "xorid2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living xori2/slli2/srli2/lui2/jalr2/lb2/sw2/ebreak2 seeds are I/O-only", () => {
    for (const kind of ["xori2", "slli2", "srli2", "lui2", "jalr2", "lb2", "sw2", "ebreak2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living burst2/id2/req2/resp2/lock2/split2/merge2/fan2 seeds are I/O-only", () => {
    for (const kind of ["burst2", "id2", "req2", "resp2", "lock2", "split2", "merge2", "fan2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living slack2/skew2/mtbf2/sync2/latch2/recov2/duty2/glitch2 seeds are I/O-only", () => {
    for (const kind of ["slack2", "skew2", "mtbf2", "sync2", "latch2", "recov2", "duty2", "glitch2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living waw2/war2/snoop2/incl3/owner2/way2/inv2/clean2 seeds are I/O-only", () => {
    for (const kind of ["waw2", "war2", "snoop2", "incl3", "owner2", "way2", "inv2", "clean2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living retry2/nack2/ack2/tail2/route2/hop2/turn2/token2 seeds are I/O-only", () => {
    for (const kind of ["retry2", "nack2", "ack2", "tail2", "route2", "hop2", "turn2", "token2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bge2/bltu2/slti2/andi2/ori2/csrr2/csrw2/fence2 seeds are I/O-only", () => {
    for (const kind of ["bge2", "bltu2", "slti2", "andi2", "ori2", "csrr2", "csrw2", "fence2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wake2/ren2/free2/iss2/cmmt2/sqsh2/raw2/btb2 seeds are I/O-only", () => {
    for (const kind of ["wake2", "ren2", "free2", "iss2", "cmmt2", "sqsh2", "raw2", "btb2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living skid2/crd2/rr2/prio2/beat2/stallv/flit2/qos2 seeds are I/O-only", () => {
    for (const kind of ["skid2", "crd2", "rr2", "prio2", "beat2", "stallv", "flit2", "qos2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wbfill/vicb/dirinv/mesi2/plru2/mshr2/pref2/tlb2 seeds are I/O-only", () => {
    for (const kind of ["wbfill", "vicb", "dirinv", "mesi2", "plru2", "mshr2", "pref2", "tlb2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living odor/wand/pup/pdn/hiz2/str0/xdet/keep2 seeds are I/O-only", () => {
    for (const kind of ["odor", "wand", "pup", "pdn", "hiz2", "str0", "xdet", "keep2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bne2/blt2/aluctl/jtar/ldsext/stbe/pchk/trapg seeds are I/O-only", () => {
    for (const kind of ["bne2", "blt2", "aluctl", "jtar", "ldsext", "stbe", "pchk", "trapg"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living lsq/stq/iqf/robn/byp2/kill2/stal2/flsh2 seeds are I/O-only", () => {
    for (const kind of ["lsq", "stq", "iqf", "robn", "byp2", "kill2", "stal2", "flsh2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living ha/fa2/rca/cla2/mux4/dec3/enc4/absv seeds are I/O-only", () => {
    for (const kind of ["ha", "fa2", "rca", "cla2", "mux4", "dec3", "enc4", "absv"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sth/est/vcz/vco/cthru/ageq/priq/wh seeds are I/O-only", () => {
    for (const kind of ["sth", "est", "vcz", "vco", "cthru", "ageq", "priq", "wh"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tsu/thld/tcq/jitt/cdc/pw/asyn/retim seeds are I/O-only", () => {
    for (const kind of ["tsu", "thld", "tcq", "jitt", "cdc", "pw", "asyn", "retim"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living cons/prim/ess/petr/cov2/impl/qexp/ucov seeds are I/O-only", () => {
    for (const kind of ["cons", "prim", "ess", "petr", "cov2", "impl", "qexp", "ucov"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living llsc/scfl/amoa/amos/excl/rawr/warw/waww seeds are I/O-only", () => {
    for (const kind of ["llsc", "scfl", "amoa", "amos", "excl", "rawr", "warw", "waww"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wfi/vmf/pmpx/pmpc/henvc/mtimeh/mstat/mepcr seeds are I/O-only", () => {
    for (const kind of ["wfi", "vmf", "pmpx", "pmpc", "henvc", "mtimeh", "mstat", "mepcr"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living minr/holb/west/nrth/adpt/vali/hopc/turnc seeds are I/O-only", () => {
    for (const kind of ["minr", "holb", "west", "nrth", "adpt", "vali", "hopc", "turnc"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living lsu2/brp/dcp/icp/fpup/ldf/pfq/stl2 seeds are I/O-only", () => {
    for (const kind of ["lsu2", "brp", "dcp", "icp", "fpup", "ldf", "pfq", "stl2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living xyr/yxr/escp/date/ucast/barack/wrap/pktg seeds are I/O-only", () => {
    for (const kind of ["xyr", "yxr", "escp", "date", "ucast", "barack", "wrap", "pktg"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living glitchf/metas/drives/floatz/pullw/zprop/contn/stren seeds are I/O-only", () => {
    for (const kind of ["glitchf", "metas", "drives", "floatz", "pullw", "zprop", "contn", "stren"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living asidf/tlbsf/ecalu/mretr/sretr/pmpr/pmpw/satpm seeds are I/O-only", () => {
    for (const kind of ["asidf", "tlbsf", "ecalu", "mretr", "sretr", "pmpr", "pmpw", "satpm"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living snpd/invk/wbd/filq/l2h/l2m/msha/mfull seeds are I/O-only", () => {
    for (const kind of ["snpd", "invk", "wbd", "filq", "l2h", "l2m", "msha", "mfull"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living vca/swa/xbac/headh/bodyh/tailh/credr/vcstl seeds are I/O-only", () => {
    for (const kind of ["vca", "swa", "xbac", "headh", "bodyh", "tailh", "credr", "vcstl"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sqsh/renm/robc/iqs/alu2/mulp/divp/agen seeds are I/O-only", () => {
    for (const kind of ["sqsh", "renm", "robc", "iqs", "alu2", "mulp", "divp", "agen"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wall/dadd/hc/csa42/booth4/arrm/rest/tzc seeds are I/O-only", () => {
    for (const kind of ["wall", "dadd", "hc", "csa42", "booth4", "arrm", "rest", "tzc"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living cyc/instr/timr/hpme/mhpme/sscof/stcmp/mtime seeds are I/O-only", () => {
    for (const kind of ["cyc", "instr", "timr", "hpme", "mhpme", "sscof", "stcmp", "mtime"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mesio/moesif/setd/hitum/filld/dinv/prefn/vicw seeds are I/O-only", () => {
    for (const kind of ["mesio", "moesif", "setd", "hitum", "filld", "dinv", "prefn", "vicw"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living flitq/sah/vah/xbarg/routet/inj/ej/ordr seeds are I/O-only", () => {
    for (const kind of ["flitq", "sah", "vah", "xbarg", "routet", "inj", "ej", "ordr"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living esp/bdd/sop/pos/dmx/oh/gry/ham seeds are I/O-only", () => {
    for (const kind of ["esp", "bdd", "sop", "pos", "dmx", "oh", "gry", "ham"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mill/slew/ctle/ffe/dfe/cdr/termz/rcd seeds are I/O-only", () => {
    for (const kind of ["mill", "slew", "ctle", "ffe", "dfe", "cdr", "termz", "rcd"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living meta/conf/nlu/awake/selq/tageu/btba/cmw seeds are I/O-only", () => {
    for (const kind of ["meta", "conf", "nlu", "awake", "selq", "tageu", "btba", "cmw"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mxrb/twb/ube/menvc/senvc/scount/mcounth/minh seeds are I/O-only", () => {
    for (const kind of ["mxrb", "twb", "ube", "menvc", "senvc", "scount", "mcounth", "minh"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living qosw/pinv/dimo/xyyx/looka/specsa/tokb/mcast seeds are I/O-only", () => {
    for (const kind of ["qosw", "pinv", "dimo", "xyyx", "looka", "specsa", "tokb", "mcast"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living strp/sbuf/plru/srrip/waya/fb/mshrc/dirf seeds are I/O-only", () => {
    for (const kind of ["strp", "sbuf", "plru", "srrip", "waya", "fb", "mshrc", "dirf"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living agea/marb/arbl/credb/vcg/stg/rcg/cutt seeds are I/O-only", () => {
    for (const kind of ["agea", "marb", "arbl", "credb", "vcg", "stg", "rcg", "cutt"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mmie/mieg/mepcw/mtvalc/wfiw/srete/sfencv/sv39v seeds are I/O-only", () => {
    for (const kind of ["mmie", "mieg", "mepcw", "mtvalc", "wfiw", "srete", "sfencv", "sv39v"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living freel/btbm/rasu/rasd/rets/ibr/loopt/itt seeds are I/O-only", () => {
    for (const kind of ["free-l", "btb-m", "ras-u", "ras-d", "ret-s", "ibr", "loop-t", "itt"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tori/dline/obliv/bpres/arbr/arbf/vchan/sag seeds are I/O-only", () => {
    for (const kind of ["tori", "dline", "obliv", "bpres", "arbr", "arbf", "vchan", "sa-g"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living ks/bk/csa32/be/popc/lzc/satadd/ohmux seeds are I/O-only", () => {
    for (const kind of ["ks", "bk", "csa32", "be", "popc", "lzc", "satadd", "ohmux"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living snpf/incll2/excll2/wna/vicc/pagew/tlbw/sfm seeds are I/O-only", () => {
    for (const kind of ["snp-f", "incl-l2", "excl-l2", "wna", "vic-c", "page-w", "tlb-w", "sf-m"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sstatus/sieg/sipp/sedeleg/sideleg/sepcw/stvalc/pmpcfg seeds are I/O-only", () => {
    for (const kind of ["sstatus", "sie-g", "sip-p", "sedeleg", "sideleg", "sepc-w", "stval-c", "pmpcfg"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living nmh/nml/restore/regen/vthsw/vtc/unity/lowsw seeds are I/O-only", () => {
    for (const kind of ["nmh", "nml", "restore", "regen", "vth-sw", "vtc", "unity", "low-sw"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mesh/adapt/escvc/turnm/hotsp/valiant/wfirst/nlast seeds are I/O-only", () => {
    for (const kind of ["mesh", "adapt", "esc-vc", "turn-m", "hotsp", "valiant", "wfirst", "nlast"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living cskew/uskew/borrow/platch/scen/tck/tdi/mpw seeds are I/O-only", () => {
    for (const kind of ["cskew", "uskew", "borrow", "platch", "scen", "tck", "tdi", "mpw"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living leff/geff/beff/peff/seff/tau/dibl/npd seeds are I/O-only", () => {
    for (const kind of ["leff", "geff", "beff", "peff", "seff", "tau", "dibl", "np-d"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living misaa/mhart/satpp/stimec/senv/misam/scausei/stvecv seeds are I/O-only", () => {
    for (const kind of ["misa-a", "mhart", "satp-p", "stimec", "senv", "misa-m", "scause-i", "stvec-v"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living chirq/flit/hflit/tflit/worm/vccr/barr/xyrt seeds are I/O-only", () => {
    for (const kind of ["chi-rq", "flit", "hflit", "tflit", "worm", "vc-cr", "barr", "xy-rt"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living hugep/prefst/wcomb/ncr/dirsh/dirown/tlbf/sect seeds are I/O-only", () => {
    for (const kind of ["huge-p", "pref-st", "wcomb", "nc-r", "dir-sh", "dir-own", "tlb-f", "sect"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tokb/bwcap/idhaz/reord/aww/bhs/arrdy/afifo seeds are I/O-only", () => {
    for (const kind of ["tok-b", "bw-cap", "id-haz", "reord", "aw-w", "b-hs", "ar-rdy", "afifo"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mcause/mcausei/mscratch/sscratch/mipp/pmpl/pmpa/vectt seeds are I/O-only", () => {
    for (const kind of ["mcause", "mcause-i", "mscratch", "sscratch", "mip-p", "pmp-l", "pmp-a", "vect-t"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living exok/exfail/axuser/beatg/atop/rrg/wrr/priage seeds are I/O-only", () => {
    for (const kind of ["ex-ok", "ex-fail", "axuser", "beat-g", "atop", "rr-g", "wrr", "pri-age"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bhtt/mispr/stlf/pfwd/memdep/ldqf/preg/flrec seeds are I/O-only", () => {
    for (const kind of ["bht-t", "misp-r", "stlf", "pfwd", "memdep", "ldq-f", "preg", "fl-rec"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living vipta/tlbm/pgflt/fshare/fillb/walloc/pteg/exclc seeds are I/O-only", () => {
    for (const kind of ["vipt-a", "tlb-m", "pg-flt", "fshare", "fillb", "walloc", "pte-g", "excl-c"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living unreach/deadst/lockin/covarc/ohdec/defx/minh/syncrel seeds are I/O-only", () => {
    for (const kind of ["unreach", "dead-st", "lock-in", "cov-arc", "oh-dec", "def-x", "min-h", "sync-rel"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living spie/mpie/spp/mpp/mprv/sum/tvm/tsr seeds are I/O-only", () => {
    for (const kind of ["spie", "mpie", "spp", "mpp", "mprv", "sum", "tvm", "tsr"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living axiar/arlen/awid/arid/axbrst/fixedb/axlock/qosn seeds are I/O-only", () => {
    for (const kind of ["axi-ar", "arlen", "awid", "arid", "axbrst", "fixed-b", "axlock", "qos-n"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living eyem/isi/ring/over/ber/pjit/xtalk/sso seeds are I/O-only", () => {
    for (const kind of ["eye-m", "isi", "ring", "over", "ber", "pjit", "xtalk", "sso"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living robret/iqw/ldqord/stage/wakeb/selage/brfree/alup1 seeds are I/O-only", () => {
    for (const kind of ["rob-ret", "iq-w", "ldq-ord", "st-age", "wake-b", "sel-age", "br-free", "alu-p1"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mesif/dirinv/tlbsh/wayp/nru/rrpv/incl2/mshrm seeds are I/O-only", () => {
    for (const kind of ["mesi-f", "dir-inv", "tlb-sd", "way-p", "nru", "rrpv", "incl2", "mshr-m"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mtvec-b/medeleg/mideleg/stvec/sepc/scause/sie/stval seeds are I/O-only", () => {
    for (const kind of ["mtvec-b", "medeleg", "mideleg", "stvec", "sepc", "scause", "sie", "stval"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living axiw/axiaw/tlb/tle/chidat/chirsp/wlast/rlast seeds are I/O-only", () => {
    for (const kind of ["axi-w", "axi-aw", "tl-b", "tl-e", "chi-dat", "chi-rsp", "wlast", "rlast"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living casex/uif/pif/infl/block/nba/alwc/genv seeds are I/O-only", () => {
    for (const kind of ["casex", "uif", "pif", "infl", "block", "nba", "alwc", "genv"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living consen/shannon/quine/absorb/distrib/dmorg/dual/unate seeds are I/O-only", () => {
    for (const kind of ["consen", "shannon", "quine", "absorb", "distrib", "dmorg", "dual", "unate"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living robf/iqe/lsqf/stfwd/ldkill/tagea/btbf/rasf seeds are I/O-only", () => {
    for (const kind of ["rob-f", "iq-e", "lsq-f", "st-fwd", "ld-kill", "tage-a", "btb-f", "ras-f"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living axib/axir/axiex/tlc/chisnp/nocvc/idcam/wrapb seeds are I/O-only", () => {
    for (const kind of ["axi-b", "axi-r", "axi-ex", "tl-c", "chi-snp", "noc-vc", "id-cam", "wrap-b"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living elmore/miller/trip/fo4/nbud/viln/vihn/vsat seeds are I/O-only", () => {
    for (const kind of ["elmore", "miller", "trip", "fo4", "nbud", "viln", "vihn", "vsat"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living privs/privu/pmpr/pmpw/pmpx/satp/epca/mtvalz seeds are I/O-only", () => {
    for (const kind of ["priv-s", "priv-u", "pmp-r", "pmp-w", "pmp-x", "satp", "epc-a", "mtvalz"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living moesi/diro/stlb/gbit/pteu/ptea/pted/mshrf seeds are I/O-only", () => {
    for (const kind of ["moesi", "dir-o", "stlb", "gbit", "pte-u", "pte-a", "pte-d", "mshrf"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living minp/jit/mcyc/fpath/slack/unc/duty/reconv seeds are I/O-only", () => {
    for (const kind of ["minp", "jit", "mcyc", "fpath", "slack", "unc", "duty", "reconv"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living safef/illeg/vend/ufsm/hamp/rsts/genc/ovlap seeds are I/O-only", () => {
    for (const kind of ["safe-f", "illeg", "vend", "ufsm", "hamp", "rst-s", "genc", "ovlap"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living ratio/pseudo/domino/chrg/leak/stackp/passp/foot seeds are I/O-only", () => {
    for (const kind of ["ratio", "pseudo", "domino", "chrg", "leak", "stackp", "passp", "foot"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tage/btbu/issp/alui/memi/lsql/lsqs/rasm seeds are I/O-only", () => {
    for (const kind of ["tage", "btb-u", "iss-p", "alu-i", "mem-i", "lsq-l", "lsq-s", "ras-m"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tld/chir/axc/axp/region/upsz/dnsz/awc seeds are I/O-only", () => {
    for (const kind of ["tl-d", "chi-r", "axc", "axp", "region", "upsz", "dnsz", "awc"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living illegal/ebreak/mtval/privm/trape/irq t/causex/vect seeds are I/O-only", () => {
    for (const kind of ["illegal", "ebreak", "mtval", "priv-m", "trap-e", "irq-t", "cause-x", "vect"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living awlen/awbrst/axsize/qos/narrow/wbc/tla/lockax seeds are I/O-only", () => {
    for (const kind of ["awlen", "awbrst", "axsize", "qos", "narrow", "wb-c", "tl-a", "lock-ax"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mesii/l2h/l2m/linef/critw/ptew/ptex/ihit seeds are I/O-only", () => {
    for (const kind of ["mesi-i", "l2-h", "l2-m", "line-f", "crit-w", "pte-w", "pte-x", "i-hit"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living vih/vil/voh/vol/fani/contx/wireo/pden seeds are I/O-only", () => {
    for (const kind of ["vih", "vil", "voh", "vol", "fan-i", "cont-x", "wire-o", "pd-en"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bimod/gshare/rename/flist/ratm/snap/nuke/replay seeds are I/O-only", () => {
    for (const kind of ["bimod", "gshare", "rename", "flist", "rat-m", "snap", "nuke", "replay"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wstrb/bidm/ridm/exclok/resps/respd/apbe/ahbt seeds are I/O-only", () => {
    for (const kind of ["wstrb", "bid-m", "rid-m", "excl-ok", "resp-s", "resp-d", "apb-e", "ahb-t"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living awfire/wfire/rfire/cwb/cinv/wayl/pter/pref seeds are I/O-only", () => {
    for (const kind of ["aw-fire", "w-fire", "r-fire", "c-wb", "c-inv", "way-l", "pte-r", "pref"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living wlast/bfire/arfire/rlast/pullu/drvok/odw/bnce seeds are I/O-only", () => {
    for (const kind of ["w-last", "b-fire", "ar-fire", "r-last", "pull-u", "drv-ok", "od-w", "bnce"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living pwmf/amoan/div0/muls/cdch/stkpu/norml/rnds seeds are I/O-only", () => {
    for (const kind of ["pwm-f", "amo-an", "div0", "mul-s", "cdc-h", "stk-pu", "norm-l", "rnd-s"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living lduse/fwdm/brmis/btbms/robrt/iqfl/lsqo/den seeds are I/O-only", () => {
    for (const kind of ["ld-use", "fwd-m", "br-mis", "btb-ms", "rob-rt", "iq-fl", "lsq-o", "d-en"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bush/noisel/uarttx/i2csp/spimi/ge2/passn/weak0 seeds are I/O-only", () => {
    for (const kind of ["bus-h", "noise-l", "uart-tx", "i2c-sp", "spi-mi", "ge2", "pass-n", "weak-0"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living grayf/graye/uartrx/spimo/i2cst/ctzb/lt2/sret seeds are I/O-only", () => {
    for (const kind of ["gray-f", "gray-e", "uart-rx", "spi-mo", "i2c-st", "ctz-b", "lt2", "sret"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living meip/mtip/seip/mrete/clzb/csa/fclass/afifof seeds are I/O-only", () => {
    for (const kind of ["meip", "mtip", "seip", "mret-e", "clz-b", "csa", "fclass", "afifo-f"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living hamsy/secded/raidp/setupx/eqfd/ssip/stip/mirror seeds are I/O-only", () => {
    for (const kind of ["ham-sy", "secded", "raid-p", "setup-x", "eq-fd", "ssip", "stip", "mirror"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living pmpen/asidt/waypr/dirow/mtcmp/msip/plicc/satad seeds are I/O-only", () => {
    for (const kind of ["pmp-en", "asid-t", "way-pr", "dir-ow", "mtcmp", "msip", "plic-c", "sat-ad"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living lvds/diffrx/xorrd/therm/s0cov/crcn/lfsrt/holdx seeds are I/O-only", () => {
    for (const kind of ["lvds", "diff-rx", "xor-rd", "therm", "s0-cov", "crc-n", "lfsr-t", "hold-x"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living aoi22/oai22/tgps/weak1/grayn/binoh/bcdcy/hyst seeds are I/O-only", () => {
    for (const kind of ["aoi22", "oai22", "tg-ps", "weak-1", "gray-n", "bin-oh", "bcd-cy", "hyst"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living nmi/div2/bistg/bscanc/pop2/priot/s1cov/skew seeds are I/O-only", () => {
    for (const kind of ["nmi", "div2", "bist-g", "bscan-c", "pop-2", "prio-t", "s1-cov", "skew"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living por/bod/syncr/plllk/scane/jtagt/noisem/term seeds are I/O-only", () => {
    for (const kind of ["por", "bod", "sync-r", "pll-lk", "scan-e", "jtag-t", "noise-m", "term"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living bankcf/rowhit/refresh/ecccor/amoadd/ipi/tlbsh/wdt seeds are I/O-only", () => {
    for (const kind of ["bank-cf", "row-hit", "refresh", "ecc-cor", "amo-add", "ipi", "tlb-sd", "wdt"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mshr/victim/snoop/invack/lrsc/stbuf/sfence/gfree seeds are I/O-only", () => {
    for (const kind of ["mshr-a", "victim", "snoop-h", "inv-ack", "lr-sc", "st-buf", "sfence", "gfree"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tagway/tlbms/pfault/ras/fence/zdet/keeper seeds are I/O-only", () => {
    for (const kind of ["tag-way", "tlb-ms", "pfault", "ras-pu", "ras-po", "fence-i", "z-det", "keeper"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living qspi/i2s/uartsp/wfi/cause/mip/andred/pwmdy seeds are I/O-only", () => {
    for (const kind of ["qspi-cs", "i2s-lr", "uart-sp", "wfi-wt", "cause-c", "mip-bit", "and-red", "pwm-dy"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living ahb/can/dma/tim/ecall/mtvec/orred/fullsub seeds are I/O-only", () => {
    for (const kind of ["ahb-rdy", "can-arb", "dma-req", "tim-irq", "ecall", "mtvec-b", "or-red", "full-sub"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living mret/mie/mepc/i2c/apb/uartst/sra/mesie seeds are I/O-only", () => {
    for (const kind of ["mret-pc", "mie-bit", "mepc-sv", "i2c-ack", "apb-psel", "uart-st", "sra2", "mesi-e"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living noc/spi/johnson/series/clkgate/retain/schmitt/csr seeds are I/O-only", () => {
    for (const kind of ["noc-route", "spi-fire", "johnson3", "series-n", "clk-gate", "retain-en", "schmitt-t", "csr-we"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living gray/sll/srl/wbsel/pred/btb/ecc/pte seeds are I/O-only", () => {
    for (const kind of ["gray-bin", "sll2", "srl2", "wb-sel3", "pred-t", "btb-hit", "ecc-par", "pte-v"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living axi/credit/skidfull/mesi/tlb/mmio/fanout seeds are I/O-only", () => {
    for (const kind of ["axi-fire", "credit-ret", "skid-full", "mesi-s", "tlb-hit", "mmio-sel", "fanout2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living barrel/auipc/kill/raw/waw/flush/clken/storesz seeds are I/O-only", () => {
    for (const kind of ["barrel2", "auipc", "kill-f", "haz-raw", "haz-waw", "br-flush", "clk-en", "store-sz"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living sub/eq/jalr/lui/align/repl/fwd seeds are I/O-only", () => {
    for (const kind of ["sub-bin", "eq-w2", "jalr-base", "lui-hi", "load-al", "cache-repl", "fwd-ab"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living beat/rst/por/oai/tg/demux/irq seeds are I/O-only", () => {
    for (const kind of ["beat-two", "async-rst", "por-sync", "oai21", "tg-en", "demux14", "irq-mask"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tri/maj/wired/debounce/jk/sr/uart seeds are I/O-only", () => {
    for (const kind of ["tri-read", "maj3", "wired-or", "debounce2", "jk-tog", "sr-hold", "uart-bit"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living store-fwd/fifo/jal/rotate/mesi/cla/rob seeds are I/O-only", () => {
    for (const kind of ["store-fwd", "fifo-flag", "jal-link", "rotate2", "mesi-m", "cla-cout", "rob-ready"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living comp/nor3/pop/skid/credit/gray-sync/prio3 seeds are I/O-only", () => {
    for (const kind of ["comp2", "nor3", "pop2", "skid", "credit", "gray-sync", "prio3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living tag/dirty/wbuf/stack/beq/mux4/nand3 seeds are I/O-only", () => {
    for (const kind of ["tag-valid", "dirty-bit", "wbuf-fire", "stack-ptr", "branch-eq", "mux41", "nand3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living XNOR/parity/Mealy/onehot/Gray/bypass/GP seeds are I/O-only", () => {
    for (const kind of ["xnor", "parity-even", "mealy-out", "onehot-ok", "gray-inc", "byp-mux", "gp-bit"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living OD/sign-ext/RCA/RR/hazard/edge/Moore seeds are I/O-only", () => {
    for (const kind of ["od-and", "sign-ext", "rca2", "rr-arb", "hazard-or", "edge-both", "moore-out"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living AOI/CMOS/LFSR/SLT/CDC/PWM seeds are I/O-only", () => {
    for (const kind of ["aoi21", "cmos-nor", "push-pull", "lfsr3", "slt-bit", "cdc-pulse", "pwm2"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT|C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living PC/zero/imm/Gray/byte-WE seeds are I/O-only", () => {
    for (const kind of ["pc-inc", "zero-detect", "imm-mux", "bin2gray", "byte-we"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT/);
      expect(block, kind).toMatch(/C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living SIPO/PISO/demux/arbiter/glitch-filter seeds are I/O-only", () => {
    for (const kind of ["sipo", "piso", "demux12", "arbiter2", "glitch-filter"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT/);
      expect(block, kind).toMatch(/C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living XOR/NAND/NOR and interconnect handshake seeds are I/O-only", () => {
    for (const kind of ["xor", "nand", "nor", "valid-stall", "sel-oe"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT/);
      expect(block, kind).toMatch(/C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("living T/D-latch/parity/majority seeds are I/O-only with armPlaceType", () => {
    for (const kind of ["t-ff", "d-latch", "parity3", "majority3"] as const) {
      const block = src.split(`kind === "${kind}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(block, kind).toMatch(/C-INPUT/);
      expect(block, kind).toMatch(/C-LED/);
      expect(block, kind).toMatch(/armPlaceType/);
      expect(block, kind).not.toMatch(/addWire/);
      expect(block, kind).toMatch(/Living Device/);
    }
  });

  it("cmp-eq seed is I/O only — no free XNOR", () => {
    const block = src.split('kind === "cmp-eq"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(block).not.toMatch(/addWire/);
  });

  it("full-add seed is I/O only — no prebuilt adder", () => {
    const block = src.split('kind === "full-add"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-INPUT/);
    expect(block).toMatch(/Sum/);
    expect(block).toMatch(/Cout/);
    expect(block).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(block).not.toMatch(/addWire/);
  });

  it("predict labs seed I/O only — learner places the gate", () => {
    // and / mux21 / half-add must not pre-place the taught device
    const andBlock = src.split('kind === "and"')[1]?.split("if (kind ===")[0] ?? "";
    const muxBlock = src.split('kind === "mux21"')[1]?.split("if (kind ===")[0] ?? "";
    const haBlock = src.split('kind === "half-add"')[1]?.split("if (kind ===")[0] ?? "";
    expect(andBlock).toMatch(/C-INPUT/);
    expect(andBlock).toMatch(/C-LED/);
    expect(andBlock).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(andBlock).toMatch(/armPlaceType/);
    expect(muxBlock).toMatch(/C-INPUT/);
    expect(muxBlock).not.toMatch(/placeComponent\([^)]*C-MUX2/);
    expect(haBlock).toMatch(/Sum/);
    expect(haBlock).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(haBlock).not.toMatch(/placeComponent\([^)]*C-AND/);
  });

  it("sr-nor seed is I/O only", () => {
    const b = src.split('kind === "sr-nor"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOR/);
    expect(b).not.toMatch(/addWire/);
  });

  it("or seed is I/O only like and", () => {
    const b = src.split('kind === "or"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-OR/);
    expect(b).not.toMatch(/addWire/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("timing-not seed is I/O only", () => {
    const b = src.split('kind === "timing-not"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(b).not.toMatch(/addWire/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("sequential cert seeds are I/O only", () => {
    for (const k of ["reg-hold", "shift-reg", "fsm-toggle"]) {
      const b = src.split(`kind === "${k}"`)[1]?.split("if (kind ===")[0] ?? "";
      expect(b, k).toMatch(/C-INPUT/);
      expect(b, k).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
      expect(b, k).not.toMatch(/addWire/);
    }
  });

  it("does not call undefined seedDemo fallback", () => {
    expect(src).not.toMatch(/\bseedDemo\(\)/);
  });
});
