/** Weak-domain → Living Device lab handoff after exams. */
import { SIGNAL_FOUNDRY, type ChallengeCapsule } from "./foundryCurriculum";

/** Preferred living (or blueprint) labs when a domain shows weak on exam. */
const DOMAIN_LAB_PREFERENCE: Record<string, string[]> = {
  boolean_algebra: ["sf.or-cover", "sf.and", "sf.gate1-boss", "sf.cmos-nand", "sf.blink", "sf.mux21", "sf.half-add", "sf.full-add", "sf.static-hazard", "sf.kmap2", "sf.dynamic-hazard", "sf.static-0-hazard"],
  digital_abstraction: ["sf.tri-state", "sf.open-drain", "sf.noise-fanout", "sf.voltage", "sf.or-static", "sf.blink", "sf.cmos-inv", "sf.timing-delay"],
  cmos: ["sf.cmos-inv", "sf.cmos-nand", "sf.voltage", "sf.and"],
  combinational_hdl: ["sf.code-and", "sf.add2", "sf.rom-lut", "sf.mux21", "sf.alu-bit"],
  sequential_timing: ["sf.setup-live", "sf.two-ff", "sf.edge-rise", "sf.reg-hold", "sf.fsm-toggle", "sf.shift-reg"],
  fsm: ["sf.fsm-door", "sf.fsm-toggle", "sf.seq-10", "sf.traffic", "sf.mealy-moore"],
  microarchitecture: ["sf.wb-mux", "sf.alu-bit", "sf.branch-pc", "sf.forward-mux", "sf.load-use-stall", "sf.stall-tax", "sf.ready-valid", "sf.alu-or", "sf.branch-predict", "sf.pipe-hazard", "sf.cpi-reflect"],
  memory_systems: ["sf.tag-hit", "sf.cache-hit", "sf.mem-bit", "sf.regfile2", "sf.rom-lut"],
  interconnect: ["sf.ready-valid", "sf.handshake", "sf.uart-shift", "sf.wb-mux"],
  computer_org: ["sf.datapath1", "sf.fp-order", "sf.rv-explain", "sf.cpi-reflect", "sf.branch-pc"],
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

/** First preferred lab per weak domain that still exists in the foundry. */
export function livingLabsForWeakDomains(domainIds: string[] | null | undefined): DomainLabLink[] {
  if (!domainIds?.length) return [];
  const out: DomainLabLink[] = [];
  const seen = new Set<string>();
  for (const d of domainIds) {
    const prefs = DOMAIN_LAB_PREFERENCE[d] ?? [];
    // Prefer living scaffold, then any preferred, then any capsule in domain
    const pick =
      prefs
        .map((id) => capsuleById(id))
        .find((c) => c && c.scaffold === "living") ??
      prefs.map((id) => capsuleById(id)).find((c) => !!c) ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d && c.scaffold === "living") ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d);
    if (!pick || seen.has(pick.id)) continue;
    seen.add(pick.id);
    out.push(toLink(d, pick));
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
