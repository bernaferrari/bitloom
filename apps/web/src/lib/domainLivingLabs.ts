/** Weak-domain → Living Device lab handoff after exams. */
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

/** Preferred living (or blueprint) labs when a domain shows weak on exam. */
const DOMAIN_LAB_PREFERENCE: Record<string, string[]> = {
  boolean_algebra: ["sf.blink", "sf.and", "sf.mux21", "sf.half-add", "sf.full-add"],
  digital_abstraction: ["sf.voltage", "sf.or-static"],
  cmos: ["sf.cmos-inv", "sf.cmos-nand"],
  combinational_hdl: ["sf.code-and", "sf.add2", "sf.rom-lut"],
  sequential_timing: ["sf.fsm-toggle", "sf.shift-reg", "sf.reg-hold", "sf.edge-rise", "sf.setup-live"],
  fsm: ["sf.fsm-door", "sf.fsm-toggle", "sf.seq-10", "sf.traffic"],
  microarchitecture: [
    "sf.alu-or",
    "sf.alu-bit",
    "sf.branch-pc",
    "sf.pipe-hazard",
    "sf.cpi-reflect",
    "sf.rv32i-build",
  ],
  memory_systems: ["sf.cache-hit", "sf.mem-bit", "sf.regfile2", "sf.rom-lut"],
  interconnect: ["sf.handshake"],
  computer_org: ["sf.datapath1", "sf.fp-order", "sf.rv-explain"],
};

export type DomainLabLink = {
  domainId: string;
  missionId: string;
  title: string;
  scaffold: string;
};

function capsuleById(id: string) {
  return SIGNAL_FOUNDRY.find((c) => c.id === id);
}

/** First preferred lab per weak domain that still exists in the foundry. */
export function livingLabsForWeakDomains(domainIds: string[] | null | undefined): DomainLabLink[] {
  if (!domainIds?.length) return [];
  const out: DomainLabLink[] = [];
  const seen = new Set<string>();
  for (const d of domainIds) {
    const prefs = DOMAIN_LAB_PREFERENCE[d] ?? [];
    // Prefer living scaffold, then any preferred, then any capsule in domain
    let pick =
      prefs
        .map((id) => capsuleById(id))
        .find((c) => c && c.scaffold === "living") ??
      prefs.map((id) => capsuleById(id)).find((c) => !!c) ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d && c.scaffold === "living") ??
      SIGNAL_FOUNDRY.find((c) => c.domainId === d);
    if (!pick || seen.has(pick.id)) continue;
    seen.add(pick.id);
    out.push({
      domainId: d,
      missionId: pick.id,
      title: pick.title,
      scaffold: pick.scaffold,
    });
  }
  return out;
}

export function domainLabPreferenceIds(): string[] {
  return Object.keys(DOMAIN_LAB_PREFERENCE);
}
