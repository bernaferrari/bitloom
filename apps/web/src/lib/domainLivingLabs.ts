/** Weak-domain → Living Device lab handoff after exams. */
import { SIGNAL_FOUNDRY, type ChallengeCapsule } from "./foundryCurriculum";

/** Preferred living (or blueprint) labs when a domain shows weak on exam. */
const DOMAIN_LAB_PREFERENCE: Record<string, string[]> = {
  boolean_algebra: ["sf.or-cover", "sf.and", "sf.gate1-boss", "sf.cmos-nand", "sf.blink", "sf.mux21", "sf.half-add", "sf.full-add", "sf.kmap2", "sf.pla-sop", "sf.code-and", "sf.static-hazard", "sf.dynamic-hazard", "sf.static-0-hazard", "sf.priority-encoder", "sf.mag-compare"],
  digital_abstraction: ["sf.tri-state", "sf.open-drain", "sf.noise-fanout", "sf.voltage", "sf.or-static", "sf.timing-delay", "sf.cmos-inv", "sf.handshake", "sf.ready-valid", "sf.meta-sync", "sf.uart-shift", "sf.static-hazard", "sf.schmitt-pull"],
  cmos: ["sf.cmos-inv", "sf.cmos-nand", "sf.voltage", "sf.noise-fanout", "sf.open-drain", "sf.timing-delay", "sf.static-hazard", "sf.dynamic-hazard", "sf.or-static", "sf.tri-state", "sf.and", "sf.handshake"],
  combinational_hdl: ["sf.code-and", "sf.add2", "sf.rom-lut", "sf.mux21", "sf.alu-bit", "sf.kmap2", "sf.pla-sop", "sf.cmos-nand", "sf.full-add", "sf.half-add", "sf.or-cover", "sf.gate1-boss"],
  sequential_timing: ["sf.setup-live", "sf.two-ff", "sf.edge-rise", "sf.reg-hold", "sf.meta-sync", "sf.fsm-toggle", "sf.shift-reg", "sf.counter4", "sf.gray2", "sf.timing-delay", "sf.handshake", "sf.ready-valid", "sf.timing-diagram"],
  fsm: ["sf.fsm-toggle", "sf.seq-10", "sf.traffic", "sf.mutex-light", "sf.edge-rise", "sf.gray2", "sf.counter4", "sf.two-ff", "sf.meta-sync", "sf.setup-live", "sf.fsm-door", "sf.mealy-moore", "sf.johnson-ring"],
  microarchitecture: ["sf.wb-mux", "sf.alu-bit", "sf.branch-pc", "sf.forward-mux", "sf.load-use-stall", "sf.stall-tax", "sf.ready-valid", "sf.alu-or", "sf.pipe-hazard", "sf.cpi-reflect", "sf.path-synth", "sf.datapath1", "sf.branch-predict", "sf.booth-float"],
  memory_systems: ["sf.tag-hit", "sf.cache-hit", "sf.mem-bit", "sf.regfile2", "sf.rom-lut", "sf.ready-valid", "sf.handshake", "sf.counter4", "sf.add2", "sf.datapath1", "sf.wb-mux", "sf.alu-bit", "sf.async-fifo"],
  interconnect: ["sf.ready-valid", "sf.handshake", "sf.uart-shift", "sf.wb-mux", "sf.tri-state", "sf.open-drain", "sf.branch-pc", "sf.noise-fanout", "sf.mutex-light", "sf.voltage", "sf.timing-delay", "sf.meta-sync", "sf.async-fifo"],
  computer_org: ["sf.datapath1", "sf.fp-order", "sf.rv-explain", "sf.cpi-reflect", "sf.branch-pc", "sf.stall-tax", "sf.path-synth", "sf.pipe-hazard", "sf.forward-mux", "sf.load-use-stall", "sf.alu-bit", "sf.branch-predict", "sf.endian-align"],
};


/** Closed-tool specialty electives when path/exam domains are weak (not a second wall). */
const DOMAIN_SPECIALTY_ELECTIVES: Record<string, string[]> = {
  boolean_algebra: ["sf.static-hazard", "sf.priority-encoder", "sf.mag-compare", "sf.dynamic-hazard", "sf.static-0-hazard", "sf.cmos-nand", "sf.kmap2", "sf.pla-sop", "sf.or-cover"],
  digital_abstraction: ["sf.tri-state", "sf.schmitt-pull", "sf.open-drain", "sf.noise-fanout", "sf.voltage", "sf.timing-delay", "sf.handshake"],
  cmos: ["sf.cmos-inv", "sf.cmos-nand", "sf.noise-fanout", "sf.static-hazard", "sf.dynamic-hazard", "sf.voltage"],
  combinational_hdl: ["sf.kmap2", "sf.pla-sop", "sf.cmos-nand", "sf.alu-bit", "sf.code-and", "sf.full-add"],
  sequential_timing: ["sf.meta-sync", "sf.timing-diagram", "sf.setup-live", "sf.two-ff", "sf.reg-hold", "sf.edge-rise", "sf.timing-delay"],
  fsm: ["sf.mealy-moore", "sf.johnson-ring", "sf.mutex-light", "sf.gray2", "sf.fsm-toggle", "sf.traffic", "sf.counter4"],
  microarchitecture: ["sf.branch-predict", "sf.booth-float", "sf.pipe-hazard", "sf.forward-mux", "sf.stall-tax", "sf.load-use-stall", "sf.cpi-reflect", "sf.path-synth"],
  memory_systems: ["sf.cache-hit", "sf.async-fifo", "sf.tag-hit", "sf.regfile2", "sf.mem-bit", "sf.rom-lut", "sf.handshake"],
  interconnect: ["sf.tri-state", "sf.async-fifo", "sf.open-drain", "sf.ready-valid", "sf.handshake", "sf.uart-shift", "sf.wb-mux"],
  computer_org: ["sf.branch-predict", "sf.endian-align", "sf.cpi-reflect", "sf.datapath1", "sf.pipe-hazard", "sf.path-synth", "sf.forward-mux"],
};

export type DomainLabLink = {
  domainId: string;
  missionId: string;
  title: string;
  scaffold: string;
  /** Starter seed when present — blank/closed-tool desks omit. */
  seed?: string;
};

function capsuleById(id: string): ChallengeCapsule | undefined {
  return SIGNAL_FOUNDRY.find((c) => c.id === id);
}

function toLink(domainId: string, pick: ChallengeCapsule): DomainLabLink {
  return {
    domainId,
    missionId: pick.id,
    title: pick.title,
    scaffold: pick.scaffold,
    seed: typeof (pick as { seed?: string }).seed === "string" ? (pick as { seed?: string }).seed : undefined,
  };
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
  const lim = Math.max(1, Math.min(4, limitPerDomain | 0));
  for (const d of domainIds) {
    const prefs = DOMAIN_SPECIALTY_ELECTIVES[d] ?? DOMAIN_LAB_PREFERENCE[d] ?? [];
    let n = 0;
    for (const id of prefs) {
      if (n >= lim) break;
      if (seen.has(id)) continue;
      const cap = capsuleById(id);
      if (!cap) continue;
      seen.add(id);
      out.push(toLink(d, cap));
      n++;
    }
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
    const candidates: ChallengeCapsule[] = [];
    // 1) One living primary (stranger rebuild default)
    // 2) Preferred labs from the explicit pref list (may cross domain on purpose:
    //    computer_org → branch-predict, boolean → hazards, etc.)
    // 3) Other same-domain peers
    const livingPrimary =
      prefs
        .map((id) => capsuleById(id))
        .find((c) => c && c.scaffold === "living") ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d && c.scaffold === "living");
    if (livingPrimary) candidates.push(livingPrimary);
    // Prefer other living rebuild desks next so strangers get lamps before closed-tool depth.
    for (const id of prefs) {
      const c = capsuleById(id);
      if (c && c.scaffold === "living") candidates.push(c);
    }
    // Predict/limited peers from prefs (still interactive) before pure blueprint electives.
    for (const id of prefs) {
      const c = capsuleById(id);
      if (c && c.scaffold !== "living" && c.scaffold !== "blueprint") candidates.push(c);
    }
    // Blueprint electives (hazards/buses/Mealy/building-blocks) after living rebuild path.
    for (const id of prefs) {
      const c = capsuleById(id);
      if (c && c.scaffold === "blueprint") candidates.push(c);
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (c.domainId === d && c.scaffold === "living") candidates.push(c);
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (c.domainId === d && c.scaffold === "blueprint") candidates.push(c);
    }
    for (const c of SIGNAL_FOUNDRY) {
      if (c.domainId === d) candidates.push(c);
    }
    let n = 0;
    for (const pick of candidates) {
      if (!pick || seen.has(pick.id)) continue;
      seen.add(pick.id);
      out.push(toLink(d, pick));
      n += 1;
      if (n >= lim) break;
    }
  }
  return out;
}

/** Resolve a single mission rebuild target (Home deep-link). */
export function livingLabForMission(missionId: string | null | undefined): DomainLabLink | null {
  if (!missionId?.startsWith("sf.")) return null;
  const pick = capsuleById(missionId);
  if (!pick) return null;
  return toLink(pick.domainId, pick);
}

export function domainLabPreferenceIds(): string[] {
  return Object.keys(DOMAIN_LAB_PREFERENCE);
}
