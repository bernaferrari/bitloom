/**
 * Internal estimated contact hours (not MIT credit).
 * Used for Quest UI pacing and syllabus honesty.
 */
import { CERTIFICATION_CAPSULE_IDS, type ArchitecturePathId } from "./campaignPaths";

export type SyllabusBeat = {
  id: string;
  title: string;
  hours: number;
  phase: "cert" | "exam" | "path" | "core";
};

/** Ordered Gate-1 cert beats with rough hours. */
export const CERT_HOURS: Record<string, number> = {
  "sf.blink": 0.4,
  "sf.and": 0.35,
  "sf.mux21": 0.5,
  "sf.half-add": 0.6,
  "sf.full-add": 0.75,
  "sf.cmp-eq": 0.45,
  "sf.code-and": 0.5,
  "sf.cmos-inv": 0.4,
  "sf.or-static": 0.35,
  "sf.voltage": 0.4,
  "sf.fsm-door": 0.35,
  "sf.fsm-toggle": 0.7,
  "sf.shift-reg": 0.7,
  "sf.gate1-boss": 0.9,
  "sf.reg-hold": 0.55,
  "sf.timing-delay": 0.45,
  "sf.rv32i-sum": 0.6,
  "sf.rom-lut": 0.5,
  "sf.counter2": 0.8,
  "sf.seq-10": 0.7,
  "sf.traffic": 0.65,
  "sf.edge-rise": 0.55,
  "sf.cmp-gt": 0.4,
  "sf.setup-live": 0.6,
  "sf.pri-enc": 0.5,
  "sf.sr-nor": 0.65,
  "sf.jk-ff": 0.75,
  "sf.dec24": 0.55,
  "sf.ring3": 0.7,
  "sf.cla-idea": 0.4,
  "sf.add2": 0.9,
  "sf.mem-bit": 0.55,
  "sf.path-synth": 0.5,
  "sf.counter4": 0.85,
  "sf.alu-or": 0.55,
  "sf.tag-hit": 0.4,
  "sf.cache-hit": 0.4,
  "sf.wb-mux": 0.4,
  "sf.datapath1": 0.5,
  "sf.branch-pc": 0.35,
  "sf.regfile2": 0.75,
  "sf.mutex-light": 0.45,
  "sf.fp-order": 0.4,
  "sf.uart-shift": 0.5,
  "sf.or-cover": 0.35,
  "sf.kmap2": 0.35,
  "sf.meta-sync": 0.4,
  "sf.gray2": 0.65,
  "sf.pla-sop": 0.5,
  "sf.shift2": 0.45,
  "sf.ready-valid": 0.4,
  "sf.handshake": 0.35,
  "sf.alu-w4": 0.8,
  "sf.add-w4": 0.85,
  "sf.reg-w4": 0.9,
  "sf.alu-w8": 0.7,
  "sf.rv32i-build": 1.5,
  "sf.rv-explain": 0.35,
  "sf.alu-bit": 0.7,
  "sf.two-ff": 0.5,
  "sf.setup-hold": 0.5,
  "sf.stall-tax": 0.35,
  "sf.cpi-reflect": 0.35,
  "sf.forward-mux": 0.55,
  "sf.load-use-stall": 0.45,
  "sf.pipe-hazard": 0.45,
  "sf.rv-decode": 0.55,
  "sf.x86-micro": 0.5,
};

export const EXAM_HOURS = 0.75;
export const PATH_BASE_HOURS = 2.5;

/** Extra path chain hours after cert (internal). */
export const PATH_HOURS: Record<ArchitecturePathId, number> = {
  logic_only: 3.5,
  riscv: 5.0,
  lc3: 4.0,
  arm: 4.5,
  beta: 4.5,
  x86: 5.5,
};

export function hoursForMission(id: string): number {
  return CERT_HOURS[id] ?? 0.5;
}

export function certHoursTotal(): number {
  return CERTIFICATION_CAPSULE_IDS.reduce((a, id) => a + hoursForMission(id), 0);
}

export function remainingCertHours(completed: string[]): number {
  return CERTIFICATION_CAPSULE_IDS.filter((id) => !completed.includes(id)).reduce(
    (a, id) => a + hoursForMission(id),
    0,
  );
}

export function remainingPathHours(
  pathId: ArchitecturePathId | null | undefined,
  completed: string[],
): number {
  if (!pathId) return PATH_BASE_HOURS;
  // approximate: path total minus completed path capsules we know hours for
  const doneH = completed.reduce((a, id) => a + (CERT_HOURS[id] ?? 0), 0);
  const pathTotal = PATH_HOURS[pathId] ?? PATH_BASE_HOURS;
  // path content is extra beyond cert — show path track remaining as pathTotal * fraction incomplete
  return Math.max(0.5, Math.round(pathTotal * 10) / 10);
}

export function pathHoursLabel(
  pathId?: ArchitecturePathId | null,
  locale: "en" | "pt-BR" = "en",
): string {
  const h = pathId ? (PATH_HOURS[pathId] ?? PATH_BASE_HOURS) : PATH_BASE_HOURS;
  if (!pathId) {
    return locale === "pt-BR"
      ? `Trilha de caminho ~${PATH_BASE_HOURS}+h após a cert`
      : `Path track ~${PATH_BASE_HOURS}+h after cert`;
  }
  const name =
    locale === "pt-BR"
      ? ((
          {
            logic_only: "só lógica",
            riscv: "RISC-V",
            lc3: "LC-3",
            arm: "ARM",
            beta: "Beta",
            x86: "x86",
          } as Record<string, string>
        )[pathId] ?? pathId)
      : pathId;
  return locale === "pt-BR"
    ? `Caminho ${name} ~${h}h internas após a cert`
    : `${pathId} path ~${h}h internal after cert`;
}

export function syllabusSummary(
  completed: string[],
  pathId?: ArchitecturePathId | null,
  locale: "en" | "pt-BR" = "en",
): {
  certDone: number;
  certTotal: number;
  hoursDone: number;
  hoursLeft: number;
  nextHours: number;
  nextId?: string;
  pathLabel: string;
  totalArcHours: number;
} {
  const done = CERTIFICATION_CAPSULE_IDS.filter((id) => completed.includes(id));
  const nextId = CERTIFICATION_CAPSULE_IDS.find((id) => !completed.includes(id));
  const hoursDone = done.reduce((a, id) => a + hoursForMission(id), 0);
  const certLeft = remainingCertHours(completed);
  const examLeft = completed.length >= CERTIFICATION_CAPSULE_IDS.length ? 0 : EXAM_HOURS;
  const pathH = pathId ? (PATH_HOURS[pathId] ?? PATH_BASE_HOURS) : PATH_BASE_HOURS;
  const hoursLeft = certLeft + examLeft + (pathId ? 0 : pathH * 0.5);
  const summary: {
    certDone: number;
    certTotal: number;
    hoursDone: number;
    hoursLeft: number;
    nextHours: number;
    nextId?: string;
    pathLabel: string;
    totalArcHours: number;
  } = {
    certDone: done.length,
    certTotal: CERTIFICATION_CAPSULE_IDS.length,
    hoursDone: Math.round(hoursDone * 10) / 10,
    hoursLeft: Math.round(hoursLeft * 10) / 10,
    nextHours: nextId ? hoursForMission(nextId) : EXAM_HOURS,
    pathLabel: pathHoursLabel(pathId, locale),
    totalArcHours: Math.round((certHoursTotal() + EXAM_HOURS + pathH) * 10) / 10,
  };
  if (nextId !== undefined) summary.nextId = nextId;
  return summary;
}

/** Rough 4-week home plan for Gate 1 cert pace (~hours buckets). */
export function weeklySyllabusPlan(
  completed: string[] = [],
  locale: "en" | "pt-BR" = "en",
): { week: number; title: string; hours: number; focus: string }[] {
  const done = new Set(completed);
  const weeksEn = [
    {
      week: 1,
      title: "Boolean + gates",
      hours: 3.5,
      focus: "AND/OR/NOT, mux, K-maps, first living truths",
    },
    {
      week: 2,
      title: "Arithmetic + CMOS intuition",
      hours: 3.5,
      focus: "Adders, compare, CODE blocks, static CMOS sanity",
    },
    {
      week: 3,
      title: "Sequential + timing",
      hours: 4,
      focus: "Latches, FF, counters, setup/hold, UART shift",
    },
    {
      week: 4,
      title: "Datapath + exam",
      hours: 3.5,
      focus: "ALU, hazards, single-cycle map, held-out exam",
    },
  ];
  const weeksPt = [
    {
      week: 1,
      title: "Boolean + portas",
      hours: 3.5,
      focus: "AND/OR/NOT, mux, K-maps, primeiras verdades ao vivo",
    },
    {
      week: 2,
      title: "Aritmética + intuição CMOS",
      hours: 3.5,
      focus: "Somadores, compare, blocos CODE, sanidade CMOS estática",
    },
    {
      week: 3,
      title: "Sequencial + timing",
      hours: 4,
      focus: "Latches, FF, contadores, setup/hold, shift UART",
    },
    {
      week: 4,
      title: "Datapath + exame",
      hours: 3.5,
      focus: "ALU, riscos, mapa ciclo único, exame separado",
    },
  ];
  const weeks = locale === "pt-BR" ? weeksPt : weeksEn;
  // light personalization: if many done, mark early weeks lighter
  const frac = Math.min(1, done.size / Math.max(1, Object.keys(CERT_HOURS).length || 1));
  return weeks.map((w) => ({ ...w, hours: Math.round(w.hours * (1 - frac * 0.15) * 10) / 10 }));
}
