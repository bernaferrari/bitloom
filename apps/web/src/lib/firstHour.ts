import { missionById, type Mission } from "./missions";
import {
  plaSopBodyOk as plaSopBodyOkImpl,
  mutexLightBodyOk,
  add2BodyOk,
  aluWidthBodyOk,
  addWidthBodyOk,
  codeBlockSource,
} from "./codeLabBody";

function isLampOutputType(typeId: string | undefined): boolean {
  return typeId === "C-OUTPUT" || typeId === "C-LED" || typeId === "C-PIXEL";
}

/** First-hour rescue heuristics (Steam review-killer: softlock). */
/** Stranger tip: Living Device lamps + Support FAQ before softlock escape. */
export const FIRST_HOUR_SOFTLOCK_TIP =
  "Law: first-hour softlock rescue stays on Living Device — Test structure, MIT coach, then Support FAQ; Softlock escape is last resort after export backup.";

export function needsSeedRescue(opts: {
  mission: Mission | null | undefined;
  componentCount: number;
  predictionLocked: boolean;
  /** Non-I/O parts — I/O-only boards still need the lab seed / taught gates. */
  gateCount?: number;
}): boolean {
  const m = opts.mission;
  if (!m) return false;
  if (m.scaffold === "blueprint" || m.kind === "static_cert") return false;
  if (!m.seed) return false;
  const empty = opts.componentCount === 0;
  const ioOnlyNoGates = opts.gateCount != null && opts.gateCount === 0 && opts.componentCount > 0;
  // Truly empty board
  if (empty && opts.predictionLocked) return true;
  if (empty && m.requirePrediction) return true;
  // I/O-only after commit — wiped gates or never placed the taught part
  if (ioOnlyNoGates && opts.predictionLocked) return true;
  return false;
}

export function budgetCoachLine(
  budget: { gates: number; wires: number; delay: number },
  limits?: { maxGates?: number; maxArea?: number; maxDelay?: number } | null,
): string | null {
  if (!limits) {
    return `Bridge cost on Living Device · ${budget.gates}g · ${budget.wires}n · delay≈${budget.delay}`;
  }
  const parts: string[] = [];
  if (limits.maxGates != null) {
    const over = budget.gates > limits.maxGates;
    parts.push(`gates ${budget.gates}/${limits.maxGates}${over ? " OVER" : ""}`);
  }
  if (limits.maxDelay != null) {
    const over = budget.delay > limits.maxDelay;
    parts.push(`delay ${budget.delay}/${limits.maxDelay}${over ? " OVER" : ""}`);
  }
  if (limits.maxArea != null) {
    parts.push(`area cap ${limits.maxArea}`);
  }
  parts.push(`${budget.wires} nets`);
  return parts.join(" · ");
}

/** Palette type to arm for I/O-only predict scaffolds. */
function hasAndFamily(components: readonly { typeId: string }[]): boolean {
  return (
    components.some((c) => c.typeId === "C-AND") ||
    (components.some((c) => c.typeId === "C-NAND") && components.some((c) => c.typeId === "C-NOT"))
  );
}

function countType(components: readonly { typeId: string }[], typeId: string): number {
  return components.filter((c) => c.typeId === typeId).length;
}

/** Full-adder taught net: ≥2 XOR, ≥2 AND, ≥1 OR (standard two-half-adder shape). */
export function fullAddScaffoldReady(components: readonly { typeId: string }[]): boolean {
  return (
    countType(components, "C-XOR") >= 2 &&
    countType(components, "C-AND") >= 2 &&
    countType(components, "C-OR") >= 1
  );
}

export function recommendedPlaceType(
  mission: Mission | null | undefined,
  components: readonly { typeId: string }[] = [],
): string | null {
  if (!mission) return null;
  switch (mission.id) {
    case "sf.not":
    case "sf.inverter":
    case "sf.blink":
    case "sf.first-light":
      return countType(components, "C-NOT") >= 1 ? null : "C-NOT";
    case "sf.and":
      return hasAndFamily(components) ? null : "C-AND";
    case "sf.mux21": {
      const hasMux =
        components.some((c) => c.typeId === "C-MUX2") ||
        components.some((c) => c.typeId === "C-CODE") ||
        components.filter((c) =>
          ["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-XOR"].includes(c.typeId),
        ).length >= 2;
      return hasMux ? null : "C-MUX2";
    }
    case "sf.half-add": {
      if (components.some((c) => c.typeId === "C-HALFADD")) return null;
      const hasXor = components.some((c) => c.typeId === "C-XOR");
      if (!hasXor) return "C-XOR";
      if (!hasAndFamily(components)) return "C-AND";
      return null;
    }
    case "sf.full-add": {
      if (components.some((c) => c.typeId === "C-ADDER")) return null;
      if (countType(components, "C-HALFADD") >= 2 && countType(components, "C-OR") >= 1)
        return null;
      if (countType(components, "C-XOR") < 2) return "C-XOR";
      if (countType(components, "C-AND") < 2) return "C-AND";
      if (countType(components, "C-OR") < 1) return "C-OR";
      return null;
    }
    case "sf.dec24": {
      if (components.some((c) => c.typeId === "C-DECODER24")) return null;
      if (countType(components, "C-NOT") < 2) return "C-NOT";
      if (countType(components, "C-AND") < 4) return "C-AND";
      return null;
    }
    case "sf.demux12": {
      if (components.some((c) => c.typeId === "C-DEMUX12")) return null;
      if (components.some((c) => c.typeId === "C-NOT") && countType(components, "C-AND") >= 2)
        return null;
      if (!components.some((c) => c.typeId === "C-NOT") && countType(components, "C-AND") === 0)
        return "C-DEMUX12";
      if (!components.some((c) => c.typeId === "C-NOT")) return "C-NOT";
      if (countType(components, "C-AND") < 2) return "C-AND";
      return null;
    }
    case "sf.d-latch": {
      if (components.some((c) => c.typeId === "C-LATCH" || c.typeId === "C-MUX2")) return null;
      return "C-LATCH";
    }
    case "sf.t-ff": {
      if (components.some((c) => c.typeId === "C-TFF")) return null;
      if (
        components.some((c) => c.typeId === "C-REGISTER") &&
        components.some((c) => c.typeId === "C-XOR")
      )
        return null;
      return "C-TFF";
    }
    case "sf.code-and":
      // CODE already on board — learner edits body, does not place another gate
      return null;
    case "sf.cmos-inv":
      return countType(components, "C-NOT") >= 1 ? null : "C-NOT";
    case "sf.cmp-eq": {
      if (countType(components, "C-XNOR") >= 1) return null;
      if (countType(components, "C-XOR") >= 1 && countType(components, "C-NOT") >= 1) return null;
      if (countType(components, "C-XOR") >= 1) return "C-NOT";
      return "C-XNOR";
    }
    case "sf.timing-delay":
      return countType(components, "C-NOT") >= 1 ? null : "C-NOT";
    case "sf.sr-nor": {
      if (components.some((c) => c.typeId === "C-SR")) return null;
      if (countType(components, "C-NOR") >= 2) return null;
      return "C-NOR";
    }
    case "sf.alu-w4":
    case "sf.add-w4":
    case "sf.alu-w8":
      return countType(components, "C-CODE") >= 1 ? null : "C-CODE";
    case "sf.pla-sop":
    case "sf.mutex-light":
    case "sf.add2":
      return countType(components, "C-CODE") >= 1 ||
        countType(components, "C-AND") +
          countType(components, "C-OR") +
          countType(components, "C-XOR") >=
          2
        ? null
        : "C-CODE";
    case "sf.reg-w4": {
      if (countType(components, "C-REGISTER") < 4) return "C-REGISTER";
      if (countType(components, "C-MUX2") < 3) return "C-MUX2";
      return null;
    }
    case "sf.regfile2": {
      if (countType(components, "C-REGISTER") < 2) return "C-REGISTER";
      if (countType(components, "C-MUX2") < 1) return "C-MUX2";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 2) return "C-AND";
      return null;
    }
    case "sf.gray2": {
      if (countType(components, "C-REGISTER") < 2) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      return null;
    }
    case "sf.branch-pc":
      return countType(components, "C-MUX2") >= 1 ? null : "C-MUX2";
    case "sf.shift2": {
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 1) return "C-AND";
      if (countType(components, "C-MUX2") < 1) return "C-MUX2";
      return null;
    }
    case "sf.ring3":
    case "sf.uart-shift":
      return countType(components, "C-REGISTER") >= 3 ? null : "C-REGISTER";
    case "sf.sipo2":
    case "sf.piso2":
      return countType(components, "C-REGISTER") >= 2 ? null : "C-REGISTER";
    case "sf.mem-bit": {
      if (countType(components, "C-REGISTER") < 1) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 2) return "C-AND";
      if (countType(components, "C-OR") < 1) return "C-OR";
      return null;
    }
    case "sf.alu-or": {
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      if (countType(components, "C-OR") < 1) return "C-OR";
      if (countType(components, "C-MUX2") < 1) return "C-MUX2";
      return null;
    }
    case "sf.or-cover":
      return countType(components, "C-OR") >= 1 ? null : "C-OR";
    case "sf.rom-lut": {
      const hasXor = countType(components, "C-XOR") >= 1;
      const hasCode = countType(components, "C-CODE") >= 1;
      if (hasXor || hasCode) return null;
      return "C-XOR";
    }
    case "sf.rv-decode": {
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      if (countType(components, "C-OR") < 1) return "C-OR";
      if (countType(components, "C-MUX2") < 1) return "C-MUX2";
      return null;
    }
    case "sf.setup-live":
      return countType(components, "C-REGISTER") >= 1 ? null : "C-REGISTER";
    case "sf.cmp-gt": {
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 1) return "C-AND";
      return null;
    }
    case "sf.pri-enc": {
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 1) return "C-AND";
      if (countType(components, "C-OR") < 1) return "C-OR";
      return null;
    }
    case "sf.seq-10": {
      if (countType(components, "C-REGISTER") < 1) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 1) return "C-AND";
      return null;
    }
    case "sf.alu-bit": {
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      if (countType(components, "C-MUX2") < 1) return "C-MUX2";
      return null;
    }
    case "sf.traffic": {
      if (countType(components, "C-NOT") < 2) return "C-NOT";
      if (countType(components, "C-AND") < 2) return "C-AND";
      return null;
    }
    case "sf.jk-ff": {
      if (components.some((c) => c.typeId === "C-JKFF")) return null;
      if (countType(components, "C-REGISTER") < 1) return "C-REGISTER";
      if (countType(components, "C-NOT") < 2) return "C-NOT";
      if (countType(components, "C-AND") < 2) return "C-AND";
      if (countType(components, "C-OR") < 1) return "C-OR";
      return null;
    }
    case "sf.counter4": {
      if (countType(components, "C-REGISTER") < 4) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      return null;
    }
    case "sf.counter2": {
      if (countType(components, "C-REGISTER") < 2) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      return null;
    }
    case "sf.edge-rise": {
      if (countType(components, "C-REGISTER") < 1) return "C-REGISTER";
      if (countType(components, "C-NOT") < 1) return "C-NOT";
      if (countType(components, "C-AND") < 1) return "C-AND";
      return null;
    }
    case "sf.reg-hold":
      return countType(components, "C-REGISTER") >= 1 ? null : "C-REGISTER";
    case "sf.shift-reg":
      return countType(components, "C-REGISTER") >= 2 ? null : "C-REGISTER";
    case "sf.fsm-toggle": {
      if (countType(components, "C-XOR") < 1) return "C-XOR";
      if (countType(components, "C-REGISTER") < 1) return "C-REGISTER";
      return null;
    }
    case "sf.gate1-boss": {
      const hasNand = countType(components, "C-NAND") >= 1;
      const hasAndNot = countType(components, "C-AND") >= 1 && countType(components, "C-NOT") >= 1;
      if (hasNand || hasAndNot) return null;
      if (countType(components, "C-AND") >= 1) return "C-NOT";
      return "C-NAND";
    }
    case "sf.forward-mux":
    case "sf.wb-mux":
      return countType(components, "C-MUX2") >= 1 ? null : "C-MUX2";
    case "sf.load-use-stall":
    case "sf.ready-valid":
    case "sf.tag-hit":
      return countType(components, "C-AND") >= 1 ? null : "C-AND";
    case "sf.stall-tax":
      return countType(components, "C-OR") >= 1 ? null : "C-OR";
    case "sf.two-ff":
      return countType(components, "C-REGISTER") >= 2 ? null : "C-REGISTER";
    case "sf.meta-sync":
      // closed-tool oral desk — no place target
      return null;
    case "sf.rv32i-build":
      // scaffold uses CODE blocks for PC/IMEM/RF/ALU/DMEM/WB — prefer CODE if none
      return countType(components, "C-CODE") >= 4 ? null : "C-CODE";
    case "sf.rv32i-sum":
      // Core lab run — optional factory CODE
      return countType(components, "C-CODE") >= 1 ? null : "C-CODE";
    default:
      return null;
  }
}

/** True when seed I/O is present but the taught device is still missing. */
export function scaffoldMissingTaughtGate(
  mission: Mission | null | undefined,
  components: { typeId: string }[],
): boolean {
  if (!mission) return false;
  if (
    mission.id === "sf.not" ||
    mission.id === "sf.inverter" ||
    mission.id === "sf.blink" ||
    mission.id === "sf.first-light" ||
    mission.id === "sf.cmos-inv"
  ) {
    return countType(components, "C-NOT") < 1;
  }
  if (mission.id === "sf.and") return !hasAndFamily(components);
  if (mission.id === "sf.mux21") {
    const hasMux =
      components.some((c) => c.typeId === "C-MUX2") ||
      components.some((c) => c.typeId === "C-CODE") ||
      components.filter((c) =>
        ["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-XOR"].includes(c.typeId),
      ).length >= 2;
    return !hasMux;
  }
  if (mission.id === "sf.half-add") {
    const hasXor = components.some((c) => c.typeId === "C-XOR");
    return !hasXor || !hasAndFamily(components);
  }
  if (mission.id === "sf.full-add") {
    return !fullAddScaffoldReady(components);
  }
  if (mission.id === "sf.cmp-eq") {
    if (countType(components, "C-XNOR") >= 1) return false;
    return countType(components, "C-XOR") < 1 || countType(components, "C-NOT") < 1;
  }
  if (mission.id === "sf.timing-delay") {
    return countType(components, "C-NOT") < 1;
  }
  if (mission.id === "sf.sr-nor") {
    return countType(components, "C-NOR") < 2;
  }
  if (mission.id === "sf.edge-rise") {
    return (
      countType(components, "C-REGISTER") < 1 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 1
    );
  }
  if (mission.id === "sf.counter2") {
    return (
      countType(components, "C-REGISTER") < 2 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-XOR") < 1
    );
  }
  if (mission.id === "sf.counter4") {
    return (
      countType(components, "C-REGISTER") < 4 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-XOR") < 1
    );
  }
  if (mission.id === "sf.jk-ff") {
    return (
      countType(components, "C-REGISTER") < 1 ||
      countType(components, "C-NOT") < 2 ||
      countType(components, "C-AND") < 2 ||
      countType(components, "C-OR") < 1
    );
  }
  if (mission.id === "sf.traffic") {
    return countType(components, "C-NOT") < 2 || countType(components, "C-AND") < 2;
  }
  if (mission.id === "sf.dec24") {
    return countType(components, "C-NOT") < 2 || countType(components, "C-AND") < 4;
  }
  if (mission.id === "sf.alu-bit") {
    return countType(components, "C-XOR") < 1 || countType(components, "C-MUX2") < 1;
  }
  if (mission.id === "sf.seq-10") {
    return (
      countType(components, "C-REGISTER") < 1 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 1
    );
  }
  if (mission.id === "sf.pri-enc") {
    return (
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 1 ||
      countType(components, "C-OR") < 1
    );
  }
  if (mission.id === "sf.cmp-gt") {
    return countType(components, "C-NOT") < 1 || countType(components, "C-AND") < 1;
  }
  if (mission.id === "sf.rom-lut") {
    const hasXor = countType(components, "C-XOR") >= 1;
    const hasCode = countType(components, "C-CODE") >= 1;
    return !(hasXor || hasCode);
  }
  if (mission.id === "sf.rv-decode") {
    return (
      countType(components, "C-XOR") < 1 ||
      countType(components, "C-OR") < 1 ||
      countType(components, "C-MUX2") < 1
    );
  }
  if (mission.id === "sf.setup-live") {
    return countType(components, "C-REGISTER") < 1;
  }
  if (mission.id === "sf.mem-bit") {
    return (
      countType(components, "C-REGISTER") < 1 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 2 ||
      countType(components, "C-OR") < 1
    );
  }
  if (mission.id === "sf.ring3" || mission.id === "sf.uart-shift") {
    return countType(components, "C-REGISTER") < 3;
  }
  if (mission.id === "sf.gray2") {
    return countType(components, "C-REGISTER") < 2 || countType(components, "C-NOT") < 1;
  }
  if (mission.id === "sf.regfile2") {
    return (
      countType(components, "C-REGISTER") < 2 ||
      countType(components, "C-MUX2") < 1 ||
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 2
    );
  }
  if (mission.id === "sf.reg-w4") {
    return countType(components, "C-REGISTER") < 4 || countType(components, "C-MUX2") < 3;
  }
  if (mission.id === "sf.alu-w4" || mission.id === "sf.add-w4" || mission.id === "sf.alu-w8") {
    return countType(components, "C-CODE") < 1;
  }
  if (mission.id === "sf.pla-sop" || mission.id === "sf.mutex-light" || mission.id === "sf.add2") {
    const hasCode = countType(components, "C-CODE") >= 1;
    const hasGates =
      countType(components, "C-AND") +
        countType(components, "C-OR") +
        countType(components, "C-XOR") >=
      2;
    return !hasCode && !hasGates;
  }
  if (mission.id === "sf.branch-pc") {
    return countType(components, "C-MUX2") < 1;
  }
  if (mission.id === "sf.shift2") {
    return (
      countType(components, "C-NOT") < 1 ||
      countType(components, "C-AND") < 1 ||
      countType(components, "C-MUX2") < 1
    );
  }
  if (mission.id === "sf.alu-or") {
    return (
      countType(components, "C-XOR") < 1 ||
      countType(components, "C-OR") < 1 ||
      countType(components, "C-MUX2") < 1
    );
  }
  if (mission.id === "sf.or-cover") {
    return countType(components, "C-OR") < 1;
  }
  if (mission.id === "sf.reg-hold") {
    return countType(components, "C-REGISTER") < 1;
  }
  if (mission.id === "sf.shift-reg") {
    return countType(components, "C-REGISTER") < 2;
  }
  if (mission.id === "sf.fsm-toggle") {
    return countType(components, "C-XOR") < 1 || countType(components, "C-REGISTER") < 1;
  }
  if (mission.id === "sf.gate1-boss") {
    const hasNand = countType(components, "C-NAND") >= 1;
    const hasAndNot = countType(components, "C-AND") >= 1 && countType(components, "C-NOT") >= 1;
    return !(hasNand || hasAndNot);
  }
  if (mission.id === "sf.code-and") {
    const code = components.find((c) => c.typeId === "C-CODE") as { code?: string } | undefined;
    if (!code) return true;
    const body = String(code.code || "").toLowerCase();
    return !(/\band\b/.test(body) && /\ba\b/.test(body) && /\bb\b/.test(body));
  }
  if (mission.id === "sf.forward-mux" || mission.id === "sf.wb-mux") {
    return countType(components, "C-MUX2") < 1;
  }
  if (
    mission.id === "sf.load-use-stall" ||
    mission.id === "sf.ready-valid" ||
    mission.id === "sf.tag-hit"
  ) {
    return countType(components, "C-AND") < 1;
  }
  if (mission.id === "sf.stall-tax") {
    return countType(components, "C-OR") < 1;
  }
  if (mission.id === "sf.two-ff") {
    return countType(components, "C-REGISTER") < 2;
  }
  return false;
}

/** Steam review-killer: I/O scaffold with no taught gate after prediction lock / fails. */

/** Missions with a single primary one-click assemble coach (postboss). Hide build-rescue to avoid dual CTAs. */
/** Explicit Gate-1 + path desks that always keep the primary assemble coach chrome. */
const PRIMARY_ASSEMBLE_IDS = new Set<string>([
  "sf.blink",
  "sf.first-light",
  "sf.inverter",
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.cmp-eq",
  "sf.code-and",
  "sf.cmos-inv",
  "sf.or-static",
  "sf.voltage",
  "sf.fsm-door",
  "sf.fsm-toggle",
  "sf.shift-reg",
  "sf.ring3",
  "sf.gate1-boss",
  "sf.reg-hold",
  "sf.timing-delay",
  "sf.rv32i-sum",
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2",
  "sf.tag-hit",
  "sf.ready-valid",
  "sf.handshake",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.forward-mux",
  "sf.load-use-stall",
  "sf.pipe-hazard",
  "sf.stall-tax",
  "sf.cpi-reflect",
  "sf.path-synth",
]);

export function hasPrimaryAssembleCoach(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (PRIMARY_ASSEMBLE_IDS.has(missionId)) return true;
  // Any other living spine commission keeps coach chrome (MIT stranger softlock prevention).
  const m = missionById(missionId);
  return !!m && m.scaffold === "living" && m.kind !== "static_cert";
}

export function needsBuildRescue(opts: {
  mission: Mission | null | undefined;
  components: {
    typeId: string;
    x?: number;
    y?: number;
    label?: string;
    id?: string;
    code?: string;
  }[];
  predictionLocked: boolean;
  failCount?: number;
  wireCount?: number;
  forgeOpened?: boolean;
  implLevel?: string;
  blueprintComplete?: boolean;
  completedIds?: string[];
  coreLabOk?: boolean;
}): boolean {
  if (!opts.mission) return false;
  if (opts.completedIds?.includes(opts.mission.id)) return false;
  // First-light / AND: taught gate placed but wires thin → keep coach
  const mid = opts.mission.id;
  if (mid === "sf.blink" || mid === "sf.first-light" || mid === "sf.inverter") {
    if (
      opts.components.some((c) => c.typeId === "C-INPUT") &&
      opts.components.some((c) => isLampOutputType(c.typeId)) &&
      (!opts.components.some((c) => c.typeId === "C-NOT") || (opts.wireCount ?? 0) < 2)
    ) {
      return true;
    }
  }
  if (mid === "sf.and") {
    if (
      opts.components.filter((c) => c.typeId === "C-INPUT").length >= 2 &&
      opts.components.some((c) => isLampOutputType(c.typeId)) &&
      (!opts.components.some((c) => c.typeId === "C-AND") || (opts.wireCount ?? 0) < 3)
    )
      return true;
  }
  if (mid === "sf.mux21") {
    if (
      opts.components.filter((c) => c.typeId === "C-INPUT").length >= 3 &&
      opts.components.some((c) => isLampOutputType(c.typeId)) &&
      (!opts.components.some((c) => c.typeId === "C-MUX2") || (opts.wireCount ?? 0) < 4)
    )
      return true;
  }
  if (mid === "sf.half-add") {
    if (
      opts.components.filter((c) => c.typeId === "C-INPUT").length >= 2 &&
      opts.components.filter((c) => isLampOutputType(c.typeId)).length >= 2 &&
      (!opts.components.some((c) => c.typeId === "C-XOR") ||
        !opts.components.some((c) => c.typeId === "C-AND") ||
        (opts.wireCount ?? 0) < 6)
    )
      return true;
  }
  if (
    mid === "sf.and" &&
    opts.components.some((c) => c.typeId === "C-AND") &&
    opts.components.filter((c) => c.typeId === "C-INPUT").length >= 2 &&
    opts.components.some((c) => isLampOutputType(c.typeId)) &&
    (opts.wireCount ?? 0) < 3
  ) {
    return true;
  }
  if (
    mid === "sf.mux21" &&
    opts.components.some((c) => c.typeId === "C-MUX2") &&
    opts.components.filter((c) => c.typeId === "C-INPUT").length >= 3 &&
    opts.components.some((c) => isLampOutputType(c.typeId)) &&
    (opts.wireCount ?? 0) < 4
  ) {
    return true;
  }
  if (
    mid === "sf.half-add" &&
    opts.components.some((c) => c.typeId === "C-XOR") &&
    opts.components.some((c) => c.typeId === "C-AND") &&
    opts.components.filter((c) => c.typeId === "C-INPUT").length >= 2 &&
    opts.components.filter((c) => isLampOutputType(c.typeId)).length >= 2 &&
    (opts.wireCount ?? 0) < 6
  ) {
    return true;
  }
  if (mid === "sf.full-add") {
    const xors = opts.components.filter((c) => c.typeId === "C-XOR").length;
    const ands = opts.components.filter((c) => c.typeId === "C-AND").length;
    const ors = opts.components.filter((c) => c.typeId === "C-OR").length;
    const incomplete = xors < 2 || ands < 2 || ors < 1;
    const thin = (opts.wireCount ?? 0) < 10;
    if (incomplete || thin) return true;
  }
  if (mid === "sf.cmp-eq") {
    const hasXnor = opts.components.some((c) => c.typeId === "C-XNOR");
    const hasXor = opts.components.some((c) => c.typeId === "C-XOR");
    const hasNot = opts.components.some((c) => c.typeId === "C-NOT");
    if (hasXnor && (opts.wireCount ?? 0) < 3) return true;
    if (hasXor && hasNot && (opts.wireCount ?? 0) < 4) return true;
    if (!hasXnor && (!hasXor || !hasNot)) return true; // keep coach while placing equality
  }
  if (mid === "sf.code-and") {
    const code = opts.components.find((c) => c.typeId === "C-CODE") as
      { typeId: string; code?: string } | undefined;
    if (!code) return true;
    const body = String(code.code || "").toLowerCase();
    const hasAnd = body.includes(" and ") || body.includes("&&") || /y\s*=\s*a\s*&\s*b/.test(body);
    if (!(hasAnd && body.includes("a") && body.includes("b"))) return true;
  }
  if (mid === "sf.cmos-inv") {
    const hasNot = opts.components.some((c) => c.typeId === "C-NOT");
    if (!hasNot) return true;
    if (!opts.forgeOpened && opts.implLevel !== "cmos") return true;
    if ((opts.wireCount ?? 0) < 2) return true;
  }
  if (opts.mission.scaffold === "blueprint" || opts.mission.kind === "static_cert") {
    // Keep coach until blueprint transfer is marked complete (session/parent)
    if (!opts.blueprintComplete) return true;
  }
  if (mid === "sf.fsm-toggle") {
    const hasXor = opts.components.some((c) => c.typeId === "C-XOR");
    const hasReg = opts.components.some((c) => c.typeId === "C-REGISTER");
    if (!hasXor || !hasReg) return true;
    if ((opts.wireCount ?? 0) < 5) return true;
  }
  if (mid === "sf.shift-reg") {
    const regs = opts.components.filter((c) => c.typeId === "C-REGISTER").length;
    if (regs < 2) return true;
    if ((opts.wireCount ?? 0) < 6) return true;
  }
  if (mid === "sf.gate1-boss") {
    const hasNand = opts.components.some((c) => c.typeId === "C-NAND");
    const hasAndNot =
      opts.components.some((c) => c.typeId === "C-AND") &&
      opts.components.some((c) => c.typeId === "C-NOT");
    if (!hasNand && !hasAndNot) return true;
    if ((opts.wireCount ?? 0) < 3) return true;
  }
  if (mid === "sf.reg-hold") {
    if (!opts.components.some((c) => c.typeId === "C-REGISTER")) return true;
    if ((opts.wireCount ?? 0) < 3) return true;
  }
  if (mid === "sf.timing-delay") {
    if (!opts.components.some((c) => c.typeId === "C-NOT")) return true;
    if ((opts.wireCount ?? 0) < 2) return true;
  }
  if (mid === "sf.rv32i-sum") {
    // Keep coach until core lab sum3 is marked (caller passes coreLabOk)
    if (!opts.coreLabOk) return true;
  }
  if (mid === "sf.alu-or") {
    const x = opts.components.some((c) => c.typeId === "C-XOR");
    const o = opts.components.some((c) => c.typeId === "C-OR");
    const m = opts.components.some((c) => c.typeId === "C-MUX2");
    if (!x || !o || !m) return true;
    if ((opts.wireCount ?? 0) < 8) return true;
  }
  if (mid === "sf.or-cover") {
    if (
      opts.components.filter((c) => c.typeId === "C-INPUT").length >= 2 &&
      opts.components.some((c) => isLampOutputType(c.typeId)) &&
      (!opts.components.some((c) => c.typeId === "C-OR") || (opts.wireCount ?? 0) < 3)
    )
      return true;
  }
  if (mid === "sf.forward-mux" || mid === "sf.wb-mux") {
    if (!opts.components.some((c) => c.typeId === "C-MUX2") || (opts.wireCount ?? 0) < 4)
      return true;
  }
  if (mid === "sf.load-use-stall" || mid === "sf.ready-valid" || mid === "sf.tag-hit") {
    if (!opts.components.some((c) => c.typeId === "C-AND") || (opts.wireCount ?? 0) < 3)
      return true;
  }
  if (mid === "sf.stall-tax") {
    if (!opts.components.some((c) => c.typeId === "C-OR") || (opts.wireCount ?? 0) < 3) return true;
  }
  if (mid === "sf.two-ff") {
    if (
      opts.components.filter((c) => c.typeId === "C-REGISTER").length < 2 ||
      (opts.wireCount ?? 0) < 4
    )
      return true;
  }
  if (mid === "sf.kmap2") {
    if (!opts.blueprintComplete) return true;
  }
  if (mid === "sf.pla-sop") {
    if (needsPlaSopFix(opts.components)) return true;
  }
  if (mid === "sf.shift2") {
    const n = opts.components.some((c) => c.typeId === "C-NOT");
    const a = opts.components.some((c) => c.typeId === "C-AND");
    const m = opts.components.some((c) => c.typeId === "C-MUX2");
    if (!n || !a || !m) return true;
    if ((opts.wireCount ?? 0) < 8) return true;
  }
  if (mid === "sf.counter4") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 4) return true;
    if ((opts.wireCount ?? 0) < 20) return true;
  }
  if (mid === "sf.gray2") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
    if ((opts.wireCount ?? 0) < 7) return true;
  }
  if (mid === "sf.gray2") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
    if ((opts.wireCount ?? 0) < 7) return true;
  }
  if (mid === "sf.setup-hold") {
    if (!opts.blueprintComplete) return true;
  }
  if (mid === "sf.uart-shift") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 3) return true;
    if ((opts.wireCount ?? 0) < 9) return true;
  }
  if (mid === "sf.alu-w4" || mid === "sf.add-w4" || mid === "sf.alu-w8") {
    if (needsWidthCodeFix(mid, opts.components)) return true;
  }
  if (mid === "sf.reg-w4") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 4) return true;
    if ((opts.wireCount ?? 0) < 40) return true;
  }
  if (mid === "sf.datapath1" || mid === "sf.handshake") {
    if (!opts.blueprintComplete) return true;
  }
  if (mid === "sf.branch-pc") {
    if (!opts.components.some((c) => c.typeId === "C-MUX2")) return true;
    if ((opts.wireCount ?? 0) < 4) return true;
  }
  if (mid === "sf.regfile2") {
    if (opts.components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
    if ((opts.wireCount ?? 0) < 20) return true;
  }
  if (!scaffoldMissingTaughtGate(opts.mission, opts.components)) return false;
  if (opts.predictionLocked) return true;
  if ((opts.failCount ?? 0) >= 1) return true;
  // also before lock so first-hour sees armed place tool
  if (opts.mission.requirePrediction) return true;
  return false;
}

/** After placing the taught device, arm wire tool (Steam first-wire friction). */
export function shouldArmWireAfterPlace(
  mission: Mission | null | undefined,
  placedTypeId: string,
  componentsAfterPlace: { typeId: string }[] = [],
): boolean {
  if (!mission) return false;
  const board = componentsAfterPlace.length > 0 ? componentsAfterPlace : [{ typeId: placedTypeId }];

  if (
    mission.id === "sf.not" ||
    mission.id === "sf.inverter" ||
    mission.id === "sf.blink" ||
    mission.id === "sf.first-light" ||
    mission.id === "sf.cmos-inv"
  ) {
    return countType(board, "C-NOT") >= 1 && placedTypeId === "C-NOT";
  }
  if (mission.id === "sf.and") {
    return countType(board, "C-AND") >= 1 && placedTypeId === "C-AND";
  }
  if (mission.id === "sf.fsm-toggle") {
    return (
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-REGISTER") >= 1 &&
      (placedTypeId === "C-XOR" || placedTypeId === "C-REGISTER")
    );
  }
  if (mission.id === "sf.shift-reg") {
    return countType(board, "C-REGISTER") >= 2 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.gate1-boss") {
    const hasNand = countType(board, "C-NAND") >= 1;
    const hasAndNot = countType(board, "C-AND") >= 1 && countType(board, "C-NOT") >= 1;
    return (
      (hasNand || hasAndNot) &&
      (placedTypeId === "C-NAND" || placedTypeId === "C-NOT" || placedTypeId === "C-AND")
    );
  }
  if (mission.id === "sf.reg-hold") {
    return countType(board, "C-REGISTER") >= 1 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.mux21") {
    return (
      (countType(board, "C-MUX2") >= 1 && placedTypeId === "C-MUX2") ||
      (countType(board, "C-AND") + countType(board, "C-OR") + countType(board, "C-NOT") >= 2 &&
        ["C-AND", "C-OR", "C-NOT", "C-MUX2"].includes(placedTypeId))
    );
  }

  // Half-adder: never arm wire on the first gate (XOR); only after AND family exists
  if (mission.id === "sf.half-add") {
    const hasXor = board.some((c) => c.typeId === "C-XOR");
    const hasAnd = hasAndFamily(board);
    return hasXor && hasAnd && (placedTypeId === "C-AND" || placedTypeId === "C-NAND");
  }

  // Full-adder: wire only once 2×XOR + 2×AND + OR are on the board
  if (mission.id === "sf.full-add") {
    return fullAddScaffoldReady(board) && ["C-OR", "C-AND", "C-XOR"].includes(placedTypeId);
  }

  if (mission.id === "sf.cmp-eq") {
    if (countType(board, "C-XNOR") >= 1 && placedTypeId === "C-XNOR") return true;
    return (
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-NOT") >= 1 &&
      (placedTypeId === "C-NOT" || placedTypeId === "C-XOR")
    );
  }
  if (mission.id === "sf.timing-delay") {
    return countType(board, "C-NOT") >= 1 && placedTypeId === "C-NOT";
  }
  if (mission.id === "sf.alu-or") {
    return (
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-OR") >= 1 &&
      countType(board, "C-MUX2") >= 1 &&
      (placedTypeId === "C-XOR" || placedTypeId === "C-OR" || placedTypeId === "C-MUX2")
    );
  }
  if (mission.id === "sf.or-cover") {
    return countType(board, "C-OR") >= 1 && placedTypeId === "C-OR";
  }
  if (mission.id === "sf.forward-mux" || mission.id === "sf.wb-mux") {
    return countType(board, "C-MUX2") >= 1 && placedTypeId === "C-MUX2";
  }
  if (
    mission.id === "sf.load-use-stall" ||
    mission.id === "sf.ready-valid" ||
    mission.id === "sf.tag-hit"
  ) {
    return countType(board, "C-AND") >= 1 && placedTypeId === "C-AND";
  }
  if (mission.id === "sf.stall-tax") {
    return countType(board, "C-OR") >= 1 && placedTypeId === "C-OR";
  }
  if (mission.id === "sf.two-ff") {
    return countType(board, "C-REGISTER") >= 2 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.sr-nor") {
    return countType(board, "C-NOR") >= 2 && placedTypeId === "C-NOR";
  }
  if (mission.id === "sf.edge-rise") {
    const ready =
      countType(board, "C-REGISTER") >= 1 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 1;
    return ready && ["C-AND", "C-NOT", "C-REGISTER"].includes(placedTypeId);
  }
  if (mission.id === "sf.counter2") {
    const ready =
      countType(board, "C-REGISTER") >= 2 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-XOR") >= 1;
    return ready && ["C-REGISTER", "C-NOT", "C-XOR"].includes(placedTypeId);
  }
  if (mission.id === "sf.counter4") {
    const ready =
      countType(board, "C-REGISTER") >= 4 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-XOR") >= 1;
    return ready && ["C-REGISTER", "C-NOT", "C-XOR", "C-AND"].includes(placedTypeId);
  }
  if (mission.id === "sf.jk-ff") {
    const ready =
      countType(board, "C-REGISTER") >= 1 &&
      countType(board, "C-NOT") >= 2 &&
      countType(board, "C-AND") >= 2 &&
      countType(board, "C-OR") >= 1;
    return ready && ["C-REGISTER", "C-NOT", "C-AND", "C-OR"].includes(placedTypeId);
  }
  if (mission.id === "sf.traffic") {
    const ready = countType(board, "C-NOT") >= 2 && countType(board, "C-AND") >= 2;
    return ready && (placedTypeId === "C-NOT" || placedTypeId === "C-AND");
  }
  if (mission.id === "sf.dec24") {
    const ready = countType(board, "C-NOT") >= 2 && countType(board, "C-AND") >= 4;
    return ready && (placedTypeId === "C-NOT" || placedTypeId === "C-AND");
  }
  if (mission.id === "sf.alu-bit") {
    const ready = countType(board, "C-XOR") >= 1 && countType(board, "C-MUX2") >= 1;
    return ready && (placedTypeId === "C-XOR" || placedTypeId === "C-MUX2");
  }
  if (mission.id === "sf.seq-10") {
    const ready =
      countType(board, "C-REGISTER") >= 1 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 1;
    return ready && ["C-REGISTER", "C-NOT", "C-AND"].includes(placedTypeId);
  }
  if (mission.id === "sf.pri-enc") {
    const ready =
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 1 &&
      countType(board, "C-OR") >= 1;
    return ready && ["C-NOT", "C-AND", "C-OR"].includes(placedTypeId);
  }
  if (mission.id === "sf.cmp-gt") {
    const ready = countType(board, "C-NOT") >= 1 && countType(board, "C-AND") >= 1;
    return ready && (placedTypeId === "C-NOT" || placedTypeId === "C-AND");
  }
  if (mission.id === "sf.rom-lut") {
    const ready = countType(board, "C-XOR") >= 1 || countType(board, "C-CODE") >= 1;
    return ready && (placedTypeId === "C-XOR" || placedTypeId === "C-CODE");
  }
  if (mission.id === "sf.rv-decode") {
    const ready =
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-OR") >= 1 &&
      countType(board, "C-MUX2") >= 1;
    return ready && ["C-XOR", "C-OR", "C-MUX2"].includes(placedTypeId);
  }
  if (mission.id === "sf.setup-live") {
    return countType(board, "C-REGISTER") >= 1 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.mem-bit") {
    const ready =
      countType(board, "C-REGISTER") >= 1 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 2 &&
      countType(board, "C-OR") >= 1;
    return ready && ["C-REGISTER", "C-NOT", "C-AND", "C-OR"].includes(placedTypeId);
  }
  if (mission.id === "sf.ring3" || mission.id === "sf.uart-shift") {
    return countType(board, "C-REGISTER") >= 3 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.gray2") {
    const ready = countType(board, "C-REGISTER") >= 2 && countType(board, "C-NOT") >= 1;
    return ready && ["C-REGISTER", "C-NOT"].includes(placedTypeId);
  }
  if (mission.id === "sf.regfile2") {
    const ready =
      countType(board, "C-REGISTER") >= 2 &&
      countType(board, "C-MUX2") >= 1 &&
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 2;
    return ready && ["C-REGISTER", "C-MUX2", "C-NOT", "C-AND"].includes(placedTypeId);
  }
  if (mission.id === "sf.reg-w4") {
    const ready = countType(board, "C-REGISTER") >= 4 && countType(board, "C-MUX2") >= 3;
    return ready && ["C-REGISTER", "C-MUX2"].includes(placedTypeId);
  }
  if (mission.id === "sf.alu-w4" || mission.id === "sf.add-w4" || mission.id === "sf.alu-w8") {
    return countType(board, "C-CODE") >= 1 && placedTypeId === "C-CODE";
  }
  if (mission.id === "sf.pla-sop" || mission.id === "sf.mutex-light" || mission.id === "sf.add2") {
    return (
      (countType(board, "C-CODE") >= 1 && placedTypeId === "C-CODE") ||
      (countType(board, "C-AND") + countType(board, "C-OR") + countType(board, "C-XOR") >= 2 &&
        ["C-AND", "C-OR", "C-XOR", "C-CODE"].includes(placedTypeId))
    );
  }
  if (mission.id === "sf.branch-pc") {
    return countType(board, "C-MUX2") >= 1 && placedTypeId === "C-MUX2";
  }
  if (mission.id === "sf.shift2") {
    const ready =
      countType(board, "C-NOT") >= 1 &&
      countType(board, "C-AND") >= 1 &&
      countType(board, "C-MUX2") >= 1;
    return ready && ["C-NOT", "C-AND", "C-MUX2"].includes(placedTypeId);
  }
  if (mission.id === "sf.alu-or") {
    const ready =
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-OR") >= 1 &&
      countType(board, "C-MUX2") >= 1;
    return ready && ["C-XOR", "C-OR", "C-MUX2"].includes(placedTypeId);
  }
  if (mission.id === "sf.or-cover") {
    return countType(board, "C-OR") >= 1 && placedTypeId === "C-OR";
  }
  if (mission.id === "sf.reg-hold") {
    return countType(board, "C-REGISTER") >= 1 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.shift-reg") {
    return countType(board, "C-REGISTER") >= 2 && placedTypeId === "C-REGISTER";
  }
  if (mission.id === "sf.fsm-toggle") {
    return (
      countType(board, "C-XOR") >= 1 &&
      countType(board, "C-REGISTER") >= 1 &&
      (placedTypeId === "C-REGISTER" || placedTypeId === "C-XOR")
    );
  }
  if (mission.id === "sf.gate1-boss") {
    const hasNand = countType(board, "C-NAND") >= 1;
    const hasAndNot = countType(board, "C-AND") >= 1 && countType(board, "C-NOT") >= 1;
    return (hasNand || hasAndNot) && ["C-NAND", "C-NOT", "C-AND"].includes(placedTypeId);
  }

  // Single-device labs: arm wire only when this place completed the scaffold
  if (recommendedPlaceType(mission, board) != null) return false;
  if (placedTypeId === "C-INPUT" || isLampOutputType(placedTypeId)) return false;
  const logic = ["C-AND", "C-OR", "C-NOT", "C-NAND", "C-NOR", "C-XOR", "C-MUX2", "C-CODE"];
  return logic.includes(placedTypeId);
}

/** MIT integrity: structure-ok alone must not award clear when prediction is required. */
export function canAwardMissionClear(opts: {
  requirePrediction?: boolean;
  scaffold?: string;
  kind?: string;
  predictionLocked: boolean;
  structureOk: boolean;
}): boolean {
  if (!opts.structureOk) return false;
  if (opts.scaffold === "blueprint" || opts.kind === "static_cert") {
    return opts.predictionLocked || !opts.requirePrediction;
  }
  if (opts.requirePrediction && !opts.predictionLocked) return false;
  return true;
}

/** Drop duplicate pointerdown+mousedown place within the same click (Steam Deck / browser). */
export function shouldAcceptPlaceGesture(nowMs: number, lastMs: number, gapMs = 40): boolean {
  return nowMs - lastMs >= gapMs;
}

/** CMOS mission clear requires forge open (or impl level already cmos). */
export function cmosInvInspectSatisfied(opts: {
  structureOk: boolean;
  forgeOpened: boolean;
  implLevel?: string;
}): boolean {
  if (!opts.structureOk) return false;
  if (opts.forgeOpened) return true;
  if (opts.implLevel === "cmos") return true;
  return false;
}

/** Larger magnet on first capsules — Steam pin-click friction killer. */
export function wireMagnetPx(missionId: string | null | undefined, base = 26): number {
  if (!missionId) return base;
  const early = new Set([
    "sf.blink",
    "sf.not",
    "sf.inverter",
    "sf.first-light",
    "sf.and",
    "sf.or",
    "sf.mux21",
    "sf.half-add",
  ]);
  return early.has(missionId) ? Math.max(base, 40) : base;
}

/** Pin centers used for first-light auto-bridge (catalog geometry). */
function pinCenter(
  c: { typeId: string; x: number; y: number },
  which: "out" | "in",
): { x: number; y: number } {
  if (c.typeId === "C-INPUT") return { x: c.x + 28, y: c.y + 14 };
  if (c.typeId === "C-OUTPUT" || c.typeId === "C-LED" || c.typeId === "C-PIXEL")
    return { x: c.x + 0, y: c.y + 14 };
  if (c.typeId === "C-NOT") {
    return which === "in" ? { x: c.x + 0, y: c.y + 14 } : { x: c.x + 40, y: c.y + 14 };
  }
  // generic gate: left in / right out @ mid
  return which === "in" ? { x: c.x, y: c.y + 14 } : { x: c.x + 40, y: c.y + 14 };
}

export type WireBridgeComp = { id: string; typeId: string; x: number; y: number; label?: string };
export type WireBridgeWire = { points: number[] };

/** True when blink board has NOT but fewer than 2 nets — stranger wire cliff. */
export function needsFirstLightWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (
    missionId !== "sf.blink" &&
    missionId !== "sf.first-light" &&
    missionId !== "sf.inverter" &&
    missionId !== "sf.cmos-inv" &&
    missionId !== "sf.timing-delay"
  ) {
    return false;
  }
  const hasIn = components.some((c) => c.typeId === "C-INPUT" && (c.label === "A" || !c.label));
  const hasOut = components.some(
    (c) => isLampOutputType(c.typeId) && (c.label === "Y" || !c.label),
  );
  const nots = components.filter((c) => c.typeId === "C-NOT");
  if (!hasIn || !hasOut || nots.length < 1) return false;
  // 2 pin-to-pin segments expected; allow any wires but treat <2 as incomplete
  return wires.length < 2;
}

/**
 * Build A→NOT.in and NOT.out→Y orthogonal segments.
 * Pure geometry — caller applies via addWire.
 */
export function firstLightBridgeSegments(
  components: WireBridgeComp[],
): { aToNot: { x: number; y: number }[]; notToY: { x: number; y: number }[] } | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const nots = components.filter((c) => c.typeId === "C-NOT");
  if (!inputs.length || !outputs.length || !nots.length) return null;
  const a =
    inputs.find((c) => (c.label || "").toUpperCase() === "A") ??
    inputs.slice().sort((p, q) => p.x - q.x)[0];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  if (!a || !y) return null;
  // prefer NOT between A and Y in x
  const midX = (a.x + y.x) / 2;
  const n = nots.slice().sort((p, q) => Math.abs(p.x + 20 - midX) - Math.abs(q.x + 20 - midX))[0];
  if (!n) return null;
  const aOut = pinCenter(a, "out");
  const nIn = pinCenter(n, "in");
  const nOut = pinCenter(n, "out");
  const yIn = pinCenter(y, "in");
  // elbow if needed
  const aToNot = Math.abs(aOut.y - nIn.y) < 1 ? [aOut, nIn] : [aOut, { x: nIn.x, y: aOut.y }, nIn];
  const notToY = Math.abs(nOut.y - yIn.y) < 1 ? [nOut, yIn] : [nOut, { x: yIn.x, y: nOut.y }, yIn];
  return { aToNot, notToY };
}

export function needsAndWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.and") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (inputs.length < 2 || outs.length < 1 || ands.length < 1) return false;
  return wires.length < 3;
}

/** A→AND.a, B→AND.b, AND.y→Y */
export function andBridgeSegments(components: WireBridgeComp[]): {
  aToAnd: { x: number; y: number }[];
  bToAnd: { x: number; y: number }[];
  andToY: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (inputs.length < 2 || !outputs.length || !ands.length) return null;
  const byLabel = (lab: string) => inputs.find((c) => (c.label || "").toUpperCase() === lab);
  const a = byLabel("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0];
  const b = byLabel("B") ?? inputs.filter((c) => c.id !== a?.id).sort((p, q) => p.y - q.y)[0];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  const g = ands.slice().sort((p, q) => p.x - q.x)[0];
  if (!a || !b || !y || !g) return null;
  const aOut = { x: a.x + 28, y: a.y + 14 };
  const bOut = { x: b.x + 28, y: b.y + 14 };
  const gA = { x: g.x + 0, y: g.y + 12 };
  const gB = { x: g.x + 0, y: g.y + 28 };
  const gY = { x: g.x + 48, y: g.y + 20 };
  const yIn = { x: y.x + 0, y: y.y + 14 };
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    aToAnd: elbow(aOut, gA),
    bToAnd: elbow(bOut, gB),
    andToY: elbow(gY, yIn),
  };
}

export function needsMuxWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.mux21") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  const mux = components.filter((c) => c.typeId === "C-MUX2");
  if (inputs.length < 3 || outs.length < 1 || mux.length < 1) return false;
  return wires.length < 4;
}

/** A/B/S → MUX2, MUX.y → Y */
export function muxBridgeSegments(components: WireBridgeComp[]): {
  aToM: { x: number; y: number }[];
  bToM: { x: number; y: number }[];
  sToM: { x: number; y: number }[];
  mToY: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const muxes = components.filter((c) => c.typeId === "C-MUX2");
  if (inputs.length < 3 || !outputs.length || !muxes.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0];
  const b = lab("B") ?? sorted.find((c) => c.id !== a?.id) ?? sorted[1];
  const s = lab("S") ?? sorted.find((c) => c.id !== a?.id && c.id !== b?.id) ?? sorted[2];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  const m = muxes.slice().sort((p, q) => p.x - q.x)[0];
  if (!a || !b || !s || !y || !m) return null;
  const outPin = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const mA = { x: m.x + 0, y: m.y + 10 };
  const mB = { x: m.x + 0, y: m.y + 22 };
  const mS = { x: m.x + 0, y: m.y + 34 };
  const mY = { x: m.x + 52, y: m.y + 22 };
  const yIn = { x: y.x + 0, y: y.y + 14 };
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    aToM: elbow(outPin(a), mA),
    bToM: elbow(outPin(b), mB),
    sToM: elbow(outPin(s), mS),
    mToY: elbow(mY, yIn),
  };
}

export function needsHalfAddWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.half-add") return false;
  const hasXor = components.some((c) => c.typeId === "C-XOR");
  const hasAnd = components.some((c) => c.typeId === "C-AND");
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (!hasXor || !hasAnd || inputs.length < 2 || outs.length < 2) return false;
  return wires.length < 6;
}

/** Fan-out A/B to XOR+AND, XOR→Sum, AND→Carry */
export function halfAddBridgeSegments(components: WireBridgeComp[]): {
  aToXor: { x: number; y: number }[];
  bToXor: { x: number; y: number }[];
  aToAnd: { x: number; y: number }[];
  bToAnd: { x: number; y: number }[];
  xorToSum: { x: number; y: number }[];
  andToCarry: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const xors = components.filter((c) => c.typeId === "C-XOR");
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (inputs.length < 2 || outputs.length < 2 || !xors.length || !ands.length) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const sortedIn = inputs.slice().sort((p, q) => p.y - q.y);
  const a = labI("A") ?? sortedIn[0];
  const b = labI("B") ?? sortedIn.find((c) => c.id !== a?.id) ?? sortedIn[1];
  const sum = labO("SUM") ?? outputs.slice().sort((p, q) => p.y - q.y)[0];
  const carry =
    labO("CARRY") ?? outputs.filter((c) => c.id !== sum?.id).sort((p, q) => p.y - q.y)[0];
  const xor = xors.slice().sort((p, q) => p.y - q.y)[0];
  const and = ands.slice().sort((p, q) => p.y - q.y)[0];
  if (!a || !b || !sum || !carry || !xor || !and) return null;
  const outPin = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  // gate pins: A(0,12) B(0,28) Y(48,20) — XOR may be width 48
  const gInA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const gInB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const gOut = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    aToXor: elbow(outPin(a), gInA(xor)),
    bToXor: elbow(outPin(b), gInB(xor)),
    aToAnd: elbow(outPin(a), gInA(and)),
    bToAnd: elbow(outPin(b), gInB(and)),
    xorToSum: elbow(gOut(xor), yIn(sum)),
    andToCarry: elbow(gOut(and), yIn(carry)),
  };
}

export type FullAdderPlace = { typeId: string; x: number; y: number; key: string };
export type FullAdderPlan = {
  places: FullAdderPlace[];
  wires: { x: number; y: number }[][];
};

/** Classic two half-adders + OR. Positions match full-add seed I/O. */
export function fullAdderTextbookPlan(components: WireBridgeComp[]): FullAdderPlan | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || outputs.length < 2) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const sortedIn = inputs.slice().sort((p, q) => p.y - q.y);
  const a = labI("A") ?? sortedIn[0];
  const b = labI("B") ?? sortedIn[1];
  const cin = labI("CIN") ?? sortedIn[2];
  const sortedOut = outputs.slice().sort((p, q) => p.y - q.y);
  const sum = labO("SUM") ?? sortedOut[0];
  const cout = labO("COUT") ?? sortedOut[1];
  if (!a || !b || !cin || !sum || !cout) return null;

  // Prefer existing gates if learner already placed enough; else textbook coords
  const xors = components
    .filter((c) => c.typeId === "C-XOR")
    .slice()
    .sort((p, q) => p.x - q.x || p.y - q.y);
  const ands = components
    .filter((c) => c.typeId === "C-AND")
    .slice()
    .sort((p, q) => p.x - q.x || p.y - q.y);
  const ors = components.filter((c) => c.typeId === "C-OR");

  const places: FullAdderPlace[] = [];
  const need = (typeId: string, key: string, x: number, y: number, have: number, idx: number) => {
    if (have > idx) return; // use existing
    places.push({ typeId, x, y, key });
  };
  need("C-XOR", "xor1", 280, 150, xors.length, 0);
  need("C-XOR", "xor2", 420, 150, xors.length, 1);
  need("C-AND", "and1", 280, 270, ands.length, 0);
  need("C-AND", "and2", 420, 270, ands.length, 1);
  need("C-OR", "or1", 520, 270, ors.length, 0);

  // Resolved gate anchors after place (existing or planned)
  const xor1 = xors[0] ?? { id: "xor1", typeId: "C-XOR", x: 280, y: 150 };
  const xor2 = xors[1] ?? { id: "xor2", typeId: "C-XOR", x: 420, y: 150 };
  const and1 = ands[0] ?? { id: "and1", typeId: "C-AND", x: 280, y: 270 };
  const and2 = ands[1] ?? { id: "and2", typeId: "C-AND", x: 420, y: 270 };
  const or1 = ors[0] ?? { id: "or1", typeId: "C-OR", x: 520, y: 270 };

  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const gB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const gY = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];

  // Topology: xor1(A,B)->s1; and1(A,B)->c1; xor2(s1,Cin)->Sum; and2(s1,Cin)->c2; or(c1,c2)->Cout
  // Intermediate s1 is xor1.Y — fan to xor2.A and and2.A
  const s1 = gY(xor1);
  const c1 = gY(and1);
  const c2 = gY(and2);
  const wires = [
    elbow(outP(a), gA(xor1)),
    elbow(outP(b), gB(xor1)),
    elbow(outP(a), gA(and1)),
    elbow(outP(b), gB(and1)),
    elbow(s1, gA(xor2)),
    elbow(outP(cin), gB(xor2)),
    elbow(s1, gA(and2)),
    elbow(outP(cin), gB(and2)),
    elbow(gY(xor2), yIn(sum)),
    elbow(c1, gA(or1)),
    elbow(c2, gB(or1)),
    elbow(gY(or1), yIn(cout)),
  ];
  return { places, wires };
}

export function needsFullAddAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.full-add") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT").length;
  const outs = components.filter((c) => isLampOutputType(c.typeId)).length;
  if (inputs < 3 || outs < 2) return false;
  const xors = components.filter((c) => c.typeId === "C-XOR").length;
  const ands = components.filter((c) => c.typeId === "C-AND").length;
  const ors = components.filter((c) => c.typeId === "C-OR").length;
  if (xors < 2 || ands < 2 || ors < 1) return true;
  return wires.length < 10;
}

export function needsCmpEqWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.cmp-eq") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outs.length < 1) return false;
  if (components.some((c) => c.typeId === "C-XNOR")) return wires.length < 3;
  const hasXor = components.some((c) => c.typeId === "C-XOR");
  const hasNot = components.some((c) => c.typeId === "C-NOT");
  if (!hasXor || !hasNot) return false;
  return wires.length < 4;
}

/** A,B → XOR → NOT → Y (XNOR) */
export function cmpEqBridgeSegments(components: WireBridgeComp[]): {
  aToXor: { x: number; y: number }[];
  bToXor: { x: number; y: number }[];
  xorToNot: { x: number; y: number }[];
  notToY: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0];
  const b = lab("B") ?? sorted.find((c) => c.id !== a!.id) ?? sorted[1];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  if (!a || !b || !y) return null;

  // Direct equality gate
  const xnors = components.filter((c) => c.typeId === "C-XNOR");
  if (xnors.length) {
    const g = xnors.slice().sort((p, q) => p.x - q.x)[0]!;
    const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
    const gA = (g0: WireBridgeComp) => ({ x: g0.x + 0, y: g0.y + 12 });
    const gB = (g0: WireBridgeComp) => ({ x: g0.x + 0, y: g0.y + 28 });
    const gY = (g0: WireBridgeComp) => ({ x: g0.x + 48, y: g0.y + 20 });
    const yInPt = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
    const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
      Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
    return {
      aToXor: elbow(outP(a), gA(g)),
      bToXor: elbow(outP(b), gB(g)),
      xorToNot: [],
      notToY: elbow(gY(g), yInPt(y)),
    };
  }

  const xors = components.filter((c) => c.typeId === "C-XOR");
  const nots = components.filter((c) => c.typeId === "C-NOT");
  if (!xors.length || !nots.length) return null;
  const xor = xors.slice().sort((p, q) => p.x - q.x)[0]!;
  const nt = nots.slice().sort((p, q) => p.x - q.x)[0]!;
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const gB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const gY = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const nIn = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 14 });
  const nOut = (g: WireBridgeComp) => ({ x: g.x + 40, y: g.y + 14 });
  const yInPt = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    aToXor: elbow(outP(a), gA(xor)),
    bToXor: elbow(outP(b), gB(xor)),
    xorToNot: elbow(gY(xor), nIn(nt)),
    notToY: elbow(nOut(nt), yInPt(y)),
  };
}

export type CodeComp = WireBridgeComp & { code?: string };

export function codeAndBodyOk(code: string | undefined | null): boolean {
  const body = String(code || "").toLowerCase();
  const hasAnd = body.includes(" and ") || body.includes("&&") || /y\s*=\s*a\s*&\s*b/.test(body);
  return hasAnd && body.includes("a") && body.includes("b");
}

export function needsCodeAndFix(components: CodeComp[]): boolean {
  const code = components.find((c) => c.typeId === "C-CODE");
  if (!code) return true;
  return !codeAndBodyOk(code.code);
}

export const ADD2_SOLUTION = `# ports: in a0, in a1, in b0, in b1, out s0, out s1, out cout
# half then full: s0 = a0 ^ b0; c0 = a0 & b0; s1 = a1 ^ b1 ^ c0; cout = majority
s0 = a0 ^ b0
c0 = a0 & b0
s1 = a1 ^ b1 ^ c0
cout = (a1 & b1) | (a1 & c0) | (b1 & c0)
`;

export const MUTEX_LIGHT_SOLUTION = `# ports: in g, in y, in r, out safe
# exactly one of g,y,r is 1
safe = (g & ~y & ~r) | (~g & y & ~r) | (~g & ~y & r)
`;

export const PLA_SOP_SOLUTION =
  "def block(a, b, c) -> (y):\n  y = (a and b) or (a and c) or (b and c)\n";

export function plaSopBodyOk(code: string | undefined): boolean {
  return plaSopBodyOkImpl(code);
}
export {
  mutexLightBodyOk,
  add2BodyOk,
  aluWidthBodyOk,
  addWidthBodyOk,
  codeBlockSource,
} from "./codeLabBody";

export function needsPlaSopFix(components: { typeId: string; code?: string }[]): boolean {
  const code = components.find((c) => c.typeId === "C-CODE");
  if (!code) return true;
  return !plaSopBodyOk(code.code);
}

export const CODE_AND_SOLUTION = "def block(a, b) -> (y):\n  y = a and b\n";

export function needsCmosOpen(opts: {
  missionId: string | null | undefined;
  components: WireBridgeComp[];
  wires: WireBridgeWire[];
  forgeOpened: boolean;
  implLevel?: string;
}): boolean {
  if (opts.missionId !== "sf.cmos-inv") return false;
  if (opts.forgeOpened || opts.implLevel === "cmos") return false;
  const hasNot = opts.components.some((c) => c.typeId === "C-NOT");
  const hasIn = opts.components.some((c) => c.typeId === "C-INPUT");
  const hasOut = opts.components.some((c) => isLampOutputType(c.typeId));
  if (!hasNot || !hasIn || !hasOut) return false;
  // structure present (wires optional if still placing)
  return true;
}

export function needsFsmToggleWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.fsm-toggle") return false;
  const hasXor = components.some((c) => c.typeId === "C-XOR");
  const hasReg = components.some((c) => c.typeId === "C-REGISTER");
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (!hasXor || !hasReg || inputs.length < 2 || outs.length < 1) return false;
  return wires.length < 5;
}

/**
 * T-FF: D = T⊕Q into REGISTER; CLK on edge; Q out + feedback to XOR.
 * Pin geometry: XOR gate A/B/Y; REG D/CLK/Q.
 */
export function fsmToggleBridgeSegments(components: WireBridgeComp[]): {
  tToXor: { x: number; y: number }[];
  qToXor: { x: number; y: number }[];
  xorToD: { x: number; y: number }[];
  clkToReg: { x: number; y: number }[];
  qToOut: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const xors = components.filter((c) => c.typeId === "C-XOR");
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  if (inputs.length < 2 || !outputs.length || !xors.length || !regs.length) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sortedIn = inputs.slice().sort((p, q) => p.y - q.y);
  const tIn = labI("T") ?? sortedIn[0];
  const clk = labI("CLK") ?? sortedIn[sortedIn.length - 1];
  const qOut =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  const xor = xors.slice().sort((p, q) => p.x - q.x)[0];
  const reg = regs.slice().sort((p, q) => p.x - q.x)[0];
  if (!tIn || !clk || !qOut || !xor || !reg) return null;
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const xA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const xB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const xY = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const rD = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const rClk = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const rQ = (g: WireBridgeComp) => ({ x: g.x + 56, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  const q = rQ(reg);
  return {
    tToXor: elbow(outP(tIn), xA(xor)),
    qToXor: elbow(q, xB(xor)),
    xorToD: elbow(xY(xor), rD(reg)),
    clkToReg: elbow(outP(clk), rClk(reg)),
    qToOut: elbow(q, yIn(qOut)),
  };
}

export function needsShiftRegWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.shift-reg") return false;
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (regs.length < 2 || inputs.length < 2 || outs.length < 2) return false;
  return wires.length < 6;
}

/** D→r0→r1, shared CLK, Q0/Q1 probes. */
export function shiftRegBridgeSegments(components: WireBridgeComp[]): {
  dToR0: { x: number; y: number }[];
  clkToR0: { x: number; y: number }[];
  clkToR1: { x: number; y: number }[];
  r0ToR1: { x: number; y: number }[];
  r0ToQ0: { x: number; y: number }[];
  r1ToQ1: { x: number; y: number }[];
  r0Id: string;
  r1Id: string;
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const regs = components
    .filter((c) => c.typeId === "C-REGISTER")
    .slice()
    .sort((p, q) => p.x - q.x || p.y - q.y);
  if (inputs.length < 2 || outputs.length < 2 || regs.length < 2) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const sortedIn = inputs.slice().sort((p, q) => p.y - q.y);
  const d = labI("D") ?? sortedIn[0];
  const clk = labI("CLK") ?? sortedIn[sortedIn.length - 1];
  const sortedOut = outputs.slice().sort((p, q) => p.y - q.y);
  const q0 = labO("Q0") ?? sortedOut[0];
  const q1 = labO("Q1") ?? sortedOut[1];
  const r0 = regs[0];
  const r1 = regs[1];
  if (!d || !clk || !q0 || !q1 || !r0 || !r1) return null;
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const rD = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const rClk = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const rQ = (g: WireBridgeComp) => ({ x: g.x + 56, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    dToR0: elbow(outP(d), rD(r0)),
    clkToR0: elbow(outP(clk), rClk(r0)),
    clkToR1: elbow(outP(clk), rClk(r1)),
    r0ToR1: elbow(rQ(r0), rD(r1)),
    r0ToQ0: elbow(rQ(r0), yIn(q0)),
    r1ToQ1: elbow(rQ(r1), yIn(q1)),
    r0Id: r0.id,
    r1Id: r1.id,
  };
}

export function needsGate1BossWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.gate1-boss") return false;
  const hasNand = components.some((c) => c.typeId === "C-NAND");
  const hasAndNot =
    components.some((c) => c.typeId === "C-AND") && components.some((c) => c.typeId === "C-NOT");
  if (!hasNand && !hasAndNot) return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outs.length < 1) return false;
  // NAND path: 3 nets; AND+NOT needs more — still coach until 3+
  return wires.length < 3;
}

/** Prefer single NAND: A,B → NAND → Y */
export function gate1BossNandBridgeSegments(components: WireBridgeComp[]): {
  aToN: { x: number; y: number }[];
  bToN: { x: number; y: number }[];
  nToY: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const nands = components.filter((c) => c.typeId === "C-NAND");
  if (inputs.length < 2 || !outputs.length || !nands.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0];
  const b = lab("B") ?? sorted.find((c) => c.id !== a?.id) ?? sorted[1];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  const n = nands.slice().sort((p, q) => p.x - q.x)[0];
  if (!a || !b || !y || !n) return null;
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const gB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const gY = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    aToN: elbow(outP(a), gA(n)),
    bToN: elbow(outP(b), gB(n)),
    nToY: elbow(gY(n), yIn(y)),
  };
}

export function needsRegHoldWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.reg-hold") return false;
  if (!components.some((c) => c.typeId === "C-REGISTER")) return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outs.length < 1) return false;
  return wires.length < 3;
}

export function regHoldBridgeSegments(components: WireBridgeComp[]): {
  dToReg: { x: number; y: number }[];
  clkToReg: { x: number; y: number }[];
  qToOut: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  if (inputs.length < 2 || !outputs.length || !regs.length) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const d = labI("D") ?? sorted[0];
  const clk = labI("CLK") ?? sorted[sorted.length - 1];
  const q =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  const reg = regs.slice().sort((p, q) => p.x - q.x)[0];
  if (!d || !clk || !q || !reg) return null;
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const rD = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const rClk = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const rQ = (g: WireBridgeComp) => ({ x: g.x + 56, y: g.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    dToReg: elbow(outP(d), rD(reg)),
    clkToReg: elbow(outP(clk), rClk(reg)),
    qToOut: elbow(rQ(reg), yIn(q)),
  };
}

export function needsCoreLabSum(missionId: string | null | undefined, coreLabOk: boolean): boolean {
  return missionId === "sf.rv32i-sum" && !coreLabOk;
}

/** OR-cover living lab: single OR replaces three minterms (A∨B). */
export function needsOrCoverWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.or-cover") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  const ors = components.filter((c) => c.typeId === "C-OR");
  if (inputs.length < 2 || outs.length < 1 || ors.length < 1) return false;
  return wires.length < 3;
}

/** A→OR.a, B→OR.b, OR.y→Y */
export function orCoverBridgeSegments(components: WireBridgeComp[]): {
  aToOr: { x: number; y: number }[];
  bToOr: { x: number; y: number }[];
  orToY: { x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const ors = components.filter((c) => c.typeId === "C-OR");
  if (inputs.length < 2 || !outputs.length || !ors.length) return null;
  const byLabel = (lab: string) => inputs.find((c) => (c.label || "").toUpperCase() === lab);
  const a = byLabel("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b =
    byLabel("B") ??
    inputs
      .filter((c) => c.id !== a.id)
      .slice()
      .sort((p, q) => p.y - q.y)[0]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const or = ors[0]!;
  const pin = (c: WireBridgeComp, dx: number, dy: number) => ({ x: c.x + dx, y: c.y + dy });
  return {
    aToOr: [pin(a, 48, 16), pin(or, 0, 12)],
    bToOr: [pin(b, 48, 16), pin(or, 0, 28)],
    orToY: [pin(or, 48, 20), pin(y, 0, 16)],
  };
}

export function needsOrCoverAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.or-cover") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-OR")) return true;
  return wires.length < 3;
}

export function orCoverTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const byLabel = (lab: string) => inputs.find((c) => (c.label || "").toUpperCase() === lab);
  const a = byLabel("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b =
    byLabel("B") ??
    inputs
      .filter((c) => c.id !== a.id)
      .slice()
      .sort((p, q) => p.y - q.y)[0]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const ors = components.filter((c) => c.typeId === "C-OR");
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!ors.length) places.push({ typeId: "C-OR", x: 300, y: 180 });
  const or = ors[0] ?? { id: "or", typeId: "C-OR", x: 300, y: 180 };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  const wires = [
    [pin(a, 48, 16), pin(or, 0, 12)],
    [pin(b, 48, 16), pin(or, 0, 28)],
    [pin(or, 48, 20), pin(y, 0, 16)],
  ];
  return { places, wires };
}

/** Label-aware 2-input gate bridge for living spine lamps (AND/OR desks). */
export type BinarySpineSpec = {
  missionId: string;
  gateType: "C-AND" | "C-OR";
  aLabel: string;
  bLabel: string;
  yLabel: string;
};

const BINARY_SPINE: BinarySpineSpec[] = [
  {
    missionId: "sf.load-use-stall",
    gateType: "C-AND",
    aLabel: "LOAD",
    bLabel: "USE",
    yLabel: "BUBBLE",
  },
  {
    missionId: "sf.ready-valid",
    gateType: "C-AND",
    aLabel: "VALID",
    bLabel: "READY",
    yLabel: "FIRE",
  },
  { missionId: "sf.tag-hit", gateType: "C-AND", aLabel: "TAG_EQ", bLabel: "VALID", yLabel: "HIT" },
  { missionId: "sf.stall-tax", gateType: "C-OR", aLabel: "LU", bLabel: "BR", yLabel: "EXTRA" },
];

export function binarySpineSpec(missionId: string | null | undefined): BinarySpineSpec | null {
  if (!missionId) return null;
  return BINARY_SPINE.find((s) => s.missionId === missionId) ?? null;
}

export function needsBinarySpineWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  const spec = binarySpineSpec(missionId);
  if (!spec) return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  const gates = components.filter((c) => c.typeId === spec.gateType);
  if (inputs.length < 2 || outs.length < 1 || gates.length < 1) return false;
  return wires.length < 3;
}

export function needsBinarySpineAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  const spec = binarySpineSpec(missionId);
  if (!spec) return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === spec.gateType)) return true;
  return wires.length < 3;
}

export function binarySpineBridgeSegments(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
): {
  aToG: { x: number; y: number }[];
  bToG: { x: number; y: number }[];
  gToY: { x: number; y: number }[];
} | null {
  const spec = binarySpineSpec(missionId);
  if (!spec) return null;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  const gates = components.filter((c) => c.typeId === spec.gateType);
  if (inputs.length < 2 || !outputs.length || !gates.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab(spec.aLabel) ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b =
    lab(spec.bLabel) ??
    inputs
      .filter((c) => c.id !== a.id)
      .slice()
      .sort((p, q) => p.y - q.y)[0]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === spec.yLabel) ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const g = gates[0]!;
  const pin = (c: WireBridgeComp, dx: number, dy: number) => ({ x: c.x + dx, y: c.y + dy });
  return {
    aToG: [pin(a, 48, 16), pin(g, 0, 12)],
    bToG: [pin(b, 48, 16), pin(g, 0, 28)],
    gToY: [pin(g, 48, 20), pin(y, 0, 16)],
  };
}

export function binarySpineTextbookPlan(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
  gateType: "C-AND" | "C-OR";
  yLabel: string;
} | null {
  const spec = binarySpineSpec(missionId);
  if (!spec) return null;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab(spec.aLabel) ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b =
    lab(spec.bLabel) ??
    inputs
      .filter((c) => c.id !== a.id)
      .slice()
      .sort((p, q) => p.y - q.y)[0]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === spec.yLabel) ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const gates = components.filter((c) => c.typeId === spec.gateType);
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!gates.length) {
    places.push({
      typeId: spec.gateType,
      x: Math.round((a.x + y.x) / 2),
      y: Math.round((a.y + b.y) / 2),
    });
  }
  const g = gates[0] ?? {
    id: "g",
    typeId: spec.gateType,
    x: Math.round((a.x + y.x) / 2),
    y: Math.round((a.y + b.y) / 2),
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(g, 0, 12)],
      [pin(b, 48, 16), pin(g, 0, 28)],
      [pin(g, 48, 20), pin(y, 0, 16)],
    ],
    gateType: spec.gateType,
    yLabel: spec.yLabel,
  };
}

/** Label-aware 2:1 mux desks (forward / writeback). */
export type MuxSpineSpec = {
  missionId: string;
  d0: string;
  d1: string;
  sel: string;
  y: string;
};

const MUX_SPINE: MuxSpineSpec[] = [
  { missionId: "sf.forward-mux", d0: "RF", d1: "EX", sel: "FWD", y: "Y" },
  { missionId: "sf.wb-mux", d0: "ALU", d1: "MEM", sel: "MEMTOREG", y: "WD" },
];

export function muxSpineSpec(missionId: string | null | undefined): MuxSpineSpec | null {
  if (!missionId) return null;
  return MUX_SPINE.find((s) => s.missionId === missionId) ?? null;
}

export function needsMuxSpineWireBridge(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  const spec = muxSpineSpec(missionId);
  if (!spec) return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  const muxes = components.filter((c) => c.typeId === "C-MUX2");
  if (inputs.length < 3 || outs.length < 1 || muxes.length < 1) return false;
  return wires.length < 4;
}

export function needsMuxSpineAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  const spec = muxSpineSpec(missionId);
  if (!spec) return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-MUX2")) return true;
  return wires.length < 4;
}

export function muxSpineTextbookPlan(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
  yLabel: string;
} | null {
  const spec = muxSpineSpec(missionId);
  if (!spec) return null;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const d0 = lab(spec.d0) ?? sorted[0]!;
  const d1 = lab(spec.d1) ?? sorted[1]!;
  const sel = lab(spec.sel) ?? sorted[2]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === spec.y) ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const muxes = components.filter((c) => c.typeId === "C-MUX2");
  const places: { typeId: string; x: number; y: number }[] = [];
  const mx = Math.round((d0.x + y.x) / 2);
  const my = Math.round((d0.y + d1.y) / 2);
  if (!muxes.length) places.push({ typeId: "C-MUX2", x: mx, y: my });
  const mux = muxes[0] ?? { id: "mux", typeId: "C-MUX2", x: mx, y: my };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(d0, 48, 16), pin(mux, 0, 10)],
      [pin(d1, 48, 16), pin(mux, 0, 30)],
      [pin(sel, 48, 16), pin(mux, 16, 48)],
      [pin(mux, 56, 20), pin(y, 0, 16)],
    ],
    yLabel: spec.y,
  };
}

export function needsTwoFfAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.two-ff") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 1) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
  return wires.length < 5;
}

export function twoFfTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outputs.length < 1) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const asyncIn = lab("ASYNC") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const outs = outputs.slice().sort((p, q) => p.y - q.y);
  const s1 = outputs.find((c) => (c.label || "").toUpperCase() === "S1") ?? outs[0]!;
  const sync = outputs.find((c) => (c.label || "").toUpperCase() === "SYNC") ?? outs[1] ?? outs[0]!;
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  const places: { typeId: string; x: number; y: number }[] = [];
  if (regs.length < 1) places.push({ typeId: "C-REGISTER", x: 320, y: 160 });
  if (regs.length < 2) places.push({ typeId: "C-REGISTER", x: 460, y: 160 });
  const r0 = regs[0] ?? { id: "r0", typeId: "C-REGISTER", x: 320, y: 160 };
  const r1 = regs[1] ?? { id: "r1", typeId: "C-REGISTER", x: 460, y: 160 };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(asyncIn, 48, 16), pin(r0, 0, 16)],
      [pin(clk, 48, 16), pin(r0, 0, 36)],
      [pin(clk, 48, 16), pin(r1, 0, 36)],
      [pin(r0, 56, 16), pin(r1, 0, 16)],
      [pin(r0, 56, 16), pin(s1, 0, 16)],
      [pin(r1, 56, 16), pin(sync, 0, 16)],
    ],
  };
}

/** Rising-edge detect: Y = A ∧ ¬Q, Q = A delayed on CLK. */
export function needsEdgeRiseAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.edge-rise") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  const reg = components.some((c) => c.typeId === "C-REGISTER");
  const nt = components.some((c) => c.typeId === "C-NOT");
  const an = components.some((c) => c.typeId === "C-AND");
  if (!reg || !nt || !an) return true;
  return wires.length < 5;
}

export function edgeRiseTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-REGISTER"))
    places.push({ typeId: "C-REGISTER", x: 300, y: 180 });
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 440, y: 260 });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: 560, y: 180 });
  const reg = components.find((c) => c.typeId === "C-REGISTER") ?? {
    id: "r",
    typeId: "C-REGISTER",
    x: 300,
    y: 180,
  };
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 440,
    y: 260,
  };
  const an = components.find((c) => c.typeId === "C-AND") ?? {
    id: "g",
    typeId: "C-AND",
    x: 560,
    y: 180,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(reg, 0, 16)],
      [pin(clk, 48, 16), pin(reg, 0, 36)],
      [pin(reg, 56, 16), pin(nt, 0, 16)],
      [pin(a, 48, 16), pin(an, 0, 12)],
      [pin(nt, 48, 16), pin(an, 0, 28)],
      [pin(an, 48, 20), pin(y, 0, 16)],
    ],
  };
}

/** NOR SR latch: two NORs, S sets Q, R resets Q. */
export function needsSrNorAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.sr-nor") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (components.filter((c) => c.typeId === "C-NOR").length < 2) return true;
  return wires.length < 5;
}

export function srNorTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const s = lab("S") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const r = lab("R") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const q =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const nors = components.filter((c) => c.typeId === "C-NOR");
  const places: { typeId: string; x: number; y: number }[] = [];
  if (nors.length < 1) places.push({ typeId: "C-NOR", x: 320, y: 160 });
  if (nors.length < 2) places.push({ typeId: "C-NOR", x: 320, y: 280 });
  const nq = nors[0] ?? { id: "nq", typeId: "C-NOR", x: 320, y: 160 };
  const nqb = nors[1] ?? { id: "nqb", typeId: "C-NOR", x: 320, y: 280 };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(r, 48, 16), pin(nq, 0, 12)],
      [pin(s, 48, 16), pin(nqb, 0, 12)],
      [pin(nq, 48, 20), pin(nqb, 0, 28)],
      [pin(nqb, 48, 20), pin(nq, 0, 28)],
      [pin(nq, 48, 20), pin(q, 0, 16)],
    ],
  };
}

/** 2-bit up-counter: D0=¬Q0, D1=Q0⊕Q1, shared CLK. */
export function needsCounter2Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.counter2") return false;
  if (!components.some((c) => c.typeId === "C-INPUT")) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 2) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (!components.some((c) => c.typeId === "C-XOR")) return true;
  return wires.length < 8;
}

export function counter2TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (!inputs.length || outputs.length < 2) return null;
  const clk =
    inputs.find((c) => (c.label || "").toUpperCase() === "CLK") ??
    inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const outs = outputs.slice().sort((p, q) => p.y - q.y);
  const q0 = outputs.find((c) => (c.label || "").toUpperCase() === "Q0") ?? outs[0]!;
  const q1 = outputs.find((c) => (c.label || "").toUpperCase() === "Q1") ?? outs[1]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  if (regs.length < 1) places.push({ typeId: "C-REGISTER", x: 360, y: 150 });
  if (regs.length < 2) places.push({ typeId: "C-REGISTER", x: 360, y: 280 });
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 240, y: 150 });
  if (!components.some((c) => c.typeId === "C-XOR"))
    places.push({ typeId: "C-XOR", x: 240, y: 280 });
  const r0 = regs[0] ?? { id: "r0", typeId: "C-REGISTER", x: 360, y: 150 };
  const r1 = regs[1] ?? { id: "r1", typeId: "C-REGISTER", x: 360, y: 280 };
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 240,
    y: 150,
  };
  const xr = components.find((c) => c.typeId === "C-XOR") ?? {
    id: "x",
    typeId: "C-XOR",
    x: 240,
    y: 280,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(clk, 48, 16), pin(r0, 0, 36)],
      [pin(clk, 48, 16), pin(r1, 0, 36)],
      [pin(r0, 56, 16), pin(nt, 0, 16)],
      [pin(nt, 48, 16), pin(r0, 0, 16)],
      [pin(r0, 56, 16), pin(xr, 0, 12)],
      [pin(r1, 56, 16), pin(xr, 0, 28)],
      [pin(xr, 48, 20), pin(r1, 0, 16)],
      [pin(r0, 56, 16), pin(q0, 0, 16)],
      [pin(r1, 56, 16), pin(q1, 0, 16)],
    ],
  };
}

/** 1-bit GT: Y = A ∧ ¬B */
export function needsCmpGtAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.cmp-gt") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (!components.some((c) => c.typeId === "C-AND")) return true;
  return wires.length < 4;
}

export function cmpGtTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b = lab("B") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 320, y: 260 });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: 460, y: 200 });
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 320,
    y: 260,
  };
  const an = components.find((c) => c.typeId === "C-AND") ?? {
    id: "g",
    typeId: "C-AND",
    x: 460,
    y: 200,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(b, 48, 16), pin(nt, 0, 16)],
      [pin(a, 48, 16), pin(an, 0, 12)],
      [pin(nt, 48, 16), pin(an, 0, 28)],
      [pin(an, 48, 20), pin(y, 0, 16)],
    ],
  };
}

/** Setup-live / reg capture: D+CLK into REGISTER → Q */
export function needsSetupLiveAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.setup-live" && missionId !== "sf.reg-hold") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-REGISTER")) return true;
  return wires.length < 3;
}

export function setupLiveTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const d = lab("D") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const q =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-REGISTER")) {
    places.push({
      typeId: "C-REGISTER",
      x: Math.round((d.x + q.x) / 2),
      y: Math.round((d.y + clk.y) / 2),
    });
  }
  const reg = components.find((c) => c.typeId === "C-REGISTER") ?? {
    id: "r",
    typeId: "C-REGISTER",
    x: Math.round((d.x + q.x) / 2),
    y: Math.round((d.y + clk.y) / 2),
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(d, 48, 16), pin(reg, 0, 16)],
      [pin(clk, 48, 16), pin(reg, 0, 36)],
      [pin(reg, 56, 16), pin(q, 0, 16)],
    ],
  };
}

/** Mealy 10 detector: Y = prev ∧ ¬A, prev = A delayed */
export function needsSeq10Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.seq-10") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-REGISTER")) return true;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (!components.some((c) => c.typeId === "C-AND")) return true;
  return wires.length < 5;
}

export function seq10TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  // Same skeleton as edge-rise but Y = prev ∧ ¬A (falling 1→0 / pattern 10)
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-REGISTER"))
    places.push({ typeId: "C-REGISTER", x: 300, y: 180 });
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 440, y: 120 });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: 560, y: 180 });
  const reg = components.find((c) => c.typeId === "C-REGISTER") ?? {
    id: "r",
    typeId: "C-REGISTER",
    x: 300,
    y: 180,
  };
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 440,
    y: 120,
  };
  const an = components.find((c) => c.typeId === "C-AND") ?? {
    id: "g",
    typeId: "C-AND",
    x: 560,
    y: 180,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(reg, 0, 16)],
      [pin(clk, 48, 16), pin(reg, 0, 36)],
      [pin(a, 48, 16), pin(nt, 0, 16)],
      [pin(reg, 56, 16), pin(an, 0, 12)],
      [pin(nt, 48, 16), pin(an, 0, 28)],
      [pin(an, 48, 20), pin(y, 0, 16)],
    ],
  };
}

/** ROM LUT / XOR equality of bits: Y = A ⊕ B */
export function needsRomLutAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.rom-lut") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  const hasXor = components.some((c) => c.typeId === "C-XOR");
  const hasCode = components.some((c) => c.typeId === "C-CODE");
  if (!hasXor && !hasCode) return true;
  return wires.length < 3;
}

export function romLutTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = lab("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b = lab("B") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (
    !components.some((c) => c.typeId === "C-XOR") &&
    !components.some((c) => c.typeId === "C-CODE")
  ) {
    places.push({
      typeId: "C-XOR",
      x: Math.round((a.x + y.x) / 2),
      y: Math.round((a.y + b.y) / 2),
    });
  }
  const g = components.find((c) => c.typeId === "C-XOR") ??
    components.find((c) => c.typeId === "C-CODE") ?? {
      id: "x",
      typeId: "C-XOR",
      x: Math.round((a.x + y.x) / 2),
      y: Math.round((a.y + b.y) / 2),
    };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(g, 0, 12)],
      [pin(b, 48, 16), pin(g, 0, 28)],
      [pin(g, 48, 20), pin(y, 0, 16)],
    ],
  };
}

/** Priority encoder: Y1=A, Y0=¬A∧B, V=A∨B */
export function needsPriEncAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.pri-enc") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 3) return false;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (!components.some((c) => c.typeId === "C-AND")) return true;
  if (!components.some((c) => c.typeId === "C-OR")) return true;
  return wires.length < 7;
}

export function priEncTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outputs.length < 3) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = labI("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b = labI("B") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const outs = outputs.slice().sort((p, q) => p.y - q.y);
  const y1 = labO("Y1") ?? outs[0]!;
  const y0 = labO("Y0") ?? outs[1]!;
  const v = labO("V") ?? outs[2]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 300, y: 260 });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: 440, y: 260 });
  if (!components.some((c) => c.typeId === "C-OR")) places.push({ typeId: "C-OR", x: 440, y: 340 });
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 300,
    y: 260,
  };
  const an = components.find((c) => c.typeId === "C-AND") ?? {
    id: "g",
    typeId: "C-AND",
    x: 440,
    y: 260,
  };
  const or = components.find((c) => c.typeId === "C-OR") ?? {
    id: "o",
    typeId: "C-OR",
    x: 440,
    y: 340,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(y1, 0, 16)],
      [pin(a, 48, 16), pin(nt, 0, 16)],
      [pin(nt, 48, 16), pin(an, 0, 12)],
      [pin(b, 48, 16), pin(an, 0, 28)],
      [pin(an, 48, 20), pin(y0, 0, 16)],
      [pin(a, 48, 16), pin(or, 0, 12)],
      [pin(b, 48, 16), pin(or, 0, 28)],
      [pin(or, 48, 20), pin(v, 0, 16)],
    ],
  };
}

/** 2-to-4 decoder one-hot */
export function needsDec24Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.dec24") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 4) return false;
  if (components.filter((c) => c.typeId === "C-NOT").length < 2) return true;
  if (components.filter((c) => c.typeId === "C-AND").length < 4) return true;
  return wires.length < 12;
}

export function dec24TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outputs.length < 4) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const a = labI("A") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const b = labI("B") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const outs = outputs.slice().sort((p, q) => p.y - q.y);
  const y0 = labO("Y0") ?? outs[0]!;
  const y1 = labO("Y1") ?? outs[1]!;
  const y2 = labO("Y2") ?? outs[2]!;
  const y3 = labO("Y3") ?? outs[3]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const nots = components.filter((c) => c.typeId === "C-NOT");
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (nots.length < 1) places.push({ typeId: "C-NOT", x: 260, y: 160 });
  if (nots.length < 2) places.push({ typeId: "C-NOT", x: 260, y: 280 });
  for (let i = ands.length; i < 4; i++) places.push({ typeId: "C-AND", x: 420, y: 120 + i * 80 });
  const na = nots[0] ?? { id: "na", typeId: "C-NOT", x: 260, y: 160 };
  const nb = nots[1] ?? { id: "nb", typeId: "C-NOT", x: 260, y: 280 };
  const g0 = ands[0] ?? { id: "g0", typeId: "C-AND", x: 420, y: 120 };
  const g1 = ands[1] ?? { id: "g1", typeId: "C-AND", x: 420, y: 200 };
  const g2 = ands[2] ?? { id: "g2", typeId: "C-AND", x: 420, y: 280 };
  const g3 = ands[3] ?? { id: "g3", typeId: "C-AND", x: 420, y: 360 };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(na, 0, 16)],
      [pin(b, 48, 16), pin(nb, 0, 16)],
      [pin(na, 48, 16), pin(g0, 0, 12)],
      [pin(nb, 48, 16), pin(g0, 0, 28)],
      [pin(a, 48, 16), pin(g1, 0, 12)],
      [pin(nb, 48, 16), pin(g1, 0, 28)],
      [pin(na, 48, 16), pin(g2, 0, 12)],
      [pin(b, 48, 16), pin(g2, 0, 28)],
      [pin(a, 48, 16), pin(g3, 0, 12)],
      [pin(b, 48, 16), pin(g3, 0, 28)],
      [pin(g0, 48, 20), pin(y0, 0, 16)],
      [pin(g1, 48, 20), pin(y1, 0, 16)],
      [pin(g2, 48, 20), pin(y2, 0, 16)],
      [pin(g3, 48, 20), pin(y3, 0, 16)],
    ],
  };
}

/** Bit cell with write enable: D=(WE∧Din)∨(¬WE∧Q) into REGISTER */
export function needsMemBitAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.mem-bit") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-REGISTER")) return true;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (components.filter((c) => c.typeId === "C-AND").length < 2) return true;
  if (!components.some((c) => c.typeId === "C-OR")) return true;
  return wires.length < 8;
}

export function memBitTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const d = lab("D") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const we = lab("WE") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[2]!;
  const q =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 280, y: 240 });
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (ands.length < 1) places.push({ typeId: "C-AND", x: 400, y: 160 });
  if (ands.length < 2) places.push({ typeId: "C-AND", x: 400, y: 280 });
  if (!components.some((c) => c.typeId === "C-OR")) places.push({ typeId: "C-OR", x: 520, y: 200 });
  if (!components.some((c) => c.typeId === "C-REGISTER"))
    places.push({ typeId: "C-REGISTER", x: 640, y: 200 });
  const nt = components.find((c) => c.typeId === "C-NOT") ?? {
    id: "n",
    typeId: "C-NOT",
    x: 280,
    y: 240,
  };
  const a0 = ands[0] ?? { id: "a0", typeId: "C-AND", x: 400, y: 160 };
  const a1 = ands[1] ?? { id: "a1", typeId: "C-AND", x: 400, y: 280 };
  const or = components.find((c) => c.typeId === "C-OR") ?? {
    id: "o",
    typeId: "C-OR",
    x: 520,
    y: 200,
  };
  const reg = components.find((c) => c.typeId === "C-REGISTER") ?? {
    id: "r",
    typeId: "C-REGISTER",
    x: 640,
    y: 200,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(we, 48, 16), pin(a0, 0, 12)],
      [pin(d, 48, 16), pin(a0, 0, 28)],
      [pin(we, 48, 16), pin(nt, 0, 16)],
      [pin(nt, 48, 16), pin(a1, 0, 12)],
      [pin(reg, 56, 16), pin(a1, 0, 28)],
      [pin(a0, 48, 20), pin(or, 0, 12)],
      [pin(a1, 48, 20), pin(or, 0, 28)],
      [pin(or, 48, 20), pin(reg, 0, 16)],
      [pin(clk, 48, 16), pin(reg, 0, 36)],
      [pin(reg, 56, 16), pin(q, 0, 16)],
    ],
  };
}

/** 1-bit ALU slice: Y = OP ? B : (A ⊕ B) */
export function needsAluBitAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.alu-bit") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-XOR")) return true;
  if (!components.some((c) => c.typeId === "C-MUX2")) return true;
  return wires.length < 5;
}

export function aluBitTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0]!;
  const b = lab("B") ?? sorted[1]!;
  const op = lab("OP") ?? sorted[2]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!components.some((c) => c.typeId === "C-XOR"))
    places.push({ typeId: "C-XOR", x: 300, y: 180 });
  if (!components.some((c) => c.typeId === "C-MUX2"))
    places.push({ typeId: "C-MUX2", x: 460, y: 220 });
  const xr = components.find((c) => c.typeId === "C-XOR") ?? {
    id: "x",
    typeId: "C-XOR",
    x: 300,
    y: 180,
  };
  const mx = components.find((c) => c.typeId === "C-MUX2") ?? {
    id: "m",
    typeId: "C-MUX2",
    x: 460,
    y: 220,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(a, 48, 16), pin(xr, 0, 12)],
      [pin(b, 48, 16), pin(xr, 0, 28)],
      [pin(xr, 48, 20), pin(mx, 0, 10)],
      [pin(b, 48, 16), pin(mx, 0, 30)],
      [pin(op, 48, 16), pin(mx, 16, 48)],
      [pin(mx, 56, 20), pin(y, 0, 16)],
    ],
  };
}

/** JK FF: D=(J∧¬Q)∨(¬K∧Q) into REGISTER */
export function needsJkFfAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.jk-ff") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-REGISTER")) return true;
  if (components.filter((c) => c.typeId === "C-NOT").length < 2) return true;
  if (components.filter((c) => c.typeId === "C-AND").length < 2) return true;
  if (!components.some((c) => c.typeId === "C-OR")) return true;
  return wires.length < 10;
}

export function jkFfTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const j = lab("J") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const k = lab("K") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const clk = lab("CLK") ?? inputs.slice().sort((p, q) => p.y - q.y)[2]!;
  const q =
    outputs.find((c) => (c.label || "").toUpperCase() === "Q") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const nots = components.filter((c) => c.typeId === "C-NOT");
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (nots.length < 1) places.push({ typeId: "C-NOT", x: 300, y: 140 });
  if (nots.length < 2) places.push({ typeId: "C-NOT", x: 300, y: 300 });
  if (ands.length < 1) places.push({ typeId: "C-AND", x: 440, y: 140 });
  if (ands.length < 2) places.push({ typeId: "C-AND", x: 440, y: 300 });
  if (!components.some((c) => c.typeId === "C-OR")) places.push({ typeId: "C-OR", x: 580, y: 200 });
  if (!components.some((c) => c.typeId === "C-REGISTER"))
    places.push({ typeId: "C-REGISTER", x: 720, y: 200 });
  const nq = nots[0] ?? { id: "nq", typeId: "C-NOT", x: 300, y: 140 };
  const nk = nots[1] ?? { id: "nk", typeId: "C-NOT", x: 300, y: 300 };
  const a0 = ands[0] ?? { id: "a0", typeId: "C-AND", x: 440, y: 140 };
  const a1 = ands[1] ?? { id: "a1", typeId: "C-AND", x: 440, y: 300 };
  const or = components.find((c) => c.typeId === "C-OR") ?? {
    id: "o",
    typeId: "C-OR",
    x: 580,
    y: 200,
  };
  const reg = components.find((c) => c.typeId === "C-REGISTER") ?? {
    id: "r",
    typeId: "C-REGISTER",
    x: 720,
    y: 200,
  };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(reg, 56, 16), pin(nq, 0, 16)],
      [pin(j, 48, 16), pin(a0, 0, 12)],
      [pin(nq, 48, 16), pin(a0, 0, 28)],
      [pin(k, 48, 16), pin(nk, 0, 16)],
      [pin(nk, 48, 16), pin(a1, 0, 12)],
      [pin(reg, 56, 16), pin(a1, 0, 28)],
      [pin(a0, 48, 20), pin(or, 0, 12)],
      [pin(a1, 48, 20), pin(or, 0, 28)],
      [pin(or, 48, 20), pin(reg, 0, 16)],
      [pin(clk, 48, 16), pin(reg, 0, 36)],
      [pin(reg, 56, 16), pin(q, 0, 16)],
    ],
  };
}

/** Traffic lamps from Q1Q0: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 */
export function needsTrafficAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.traffic") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 3) return false;
  if (components.filter((c) => c.typeId === "C-NOT").length < 2) return true;
  if (components.filter((c) => c.typeId === "C-AND").length < 2) return true;
  return wires.length < 8;
}

export function trafficTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outputs.length < 3) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const q0 = labI("Q0") ?? inputs.slice().sort((p, q) => p.y - q.y)[0]!;
  const q1 = labI("Q1") ?? inputs.slice().sort((p, q) => p.y - q.y)[1]!;
  const outs = outputs.slice().sort((p, q) => p.y - q.y);
  const g = labO("G") ?? outs[0]!;
  const y = labO("Y") ?? outs[1]!;
  const r = labO("R") ?? outs[2]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const nots = components.filter((c) => c.typeId === "C-NOT");
  const ands = components.filter((c) => c.typeId === "C-AND");
  if (nots.length < 1) places.push({ typeId: "C-NOT", x: 280, y: 160 });
  if (nots.length < 2) places.push({ typeId: "C-NOT", x: 280, y: 280 });
  if (ands.length < 1) places.push({ typeId: "C-AND", x: 420, y: 160 });
  if (ands.length < 2) places.push({ typeId: "C-AND", x: 420, y: 260 });
  const n1 = nots[0] ?? { id: "n1", typeId: "C-NOT", x: 280, y: 160 };
  const n0 = nots[1] ?? { id: "n0", typeId: "C-NOT", x: 280, y: 280 };
  const ag = ands[0] ?? { id: "ag", typeId: "C-AND", x: 420, y: 160 };
  const ay = ands[1] ?? { id: "ay", typeId: "C-AND", x: 420, y: 260 };
  const pin = (c: { x: number; y: number }, dx: number, dy: number) => ({
    x: c.x + dx,
    y: c.y + dy,
  });
  return {
    places,
    wires: [
      [pin(q1, 48, 16), pin(n1, 0, 16)],
      [pin(q0, 48, 16), pin(n0, 0, 16)],
      [pin(n1, 48, 16), pin(ag, 0, 12)],
      [pin(n0, 48, 16), pin(ag, 0, 28)],
      [pin(n1, 48, 16), pin(ay, 0, 12)],
      [pin(q0, 48, 16), pin(ay, 0, 28)],
      [pin(ag, 48, 20), pin(g, 0, 16)],
      [pin(ay, 48, 20), pin(y, 0, 16)],
      [pin(q1, 48, 16), pin(r, 0, 16)],
    ],
  };
}

export function needsAluOrAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.alu-or") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || outs.length < 1) return false;
  const x = components.some((c) => c.typeId === "C-XOR");
  const o = components.some((c) => c.typeId === "C-OR");
  const m = components.some((c) => c.typeId === "C-MUX2");
  if (!x || !o || !m) return true;
  return wires.length < 8;
}

/** Textbook 1-bit ALU: XOR + OR into MUX2 selected by OP. */
export function aluOrTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = labI("A") ?? sorted[0];
  const b = labI("B") ?? sorted[1];
  const op = labI("OP") ?? sorted[2];
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0];
  if (!a || !b || !op || !y) return null;

  const xors = components.filter((c) => c.typeId === "C-XOR");
  const ors = components.filter((c) => c.typeId === "C-OR");
  const muxes = components.filter((c) => c.typeId === "C-MUX2");
  const places: { typeId: string; x: number; y: number }[] = [];
  if (!xors.length) places.push({ typeId: "C-XOR", x: 280, y: 140 });
  if (!ors.length) places.push({ typeId: "C-OR", x: 280, y: 240 });
  if (!muxes.length) places.push({ typeId: "C-MUX2", x: 460, y: 180 });

  const xor = xors[0] ?? { id: "x", typeId: "C-XOR", x: 280, y: 140 };
  const or = ors[0] ?? { id: "o", typeId: "C-OR", x: 280, y: 240 };
  const mux = muxes[0] ?? { id: "m", typeId: "C-MUX2", x: 460, y: 180 };

  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 12 });
  const gB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 28 });
  const gY = (g: WireBridgeComp) => ({ x: g.x + 48, y: g.y + 20 });
  const mA = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 10 });
  const mB = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 22 });
  const mS = (g: WireBridgeComp) => ({ x: g.x + 0, y: g.y + 34 });
  const mY = (g: WireBridgeComp) => ({ x: g.x + 52, y: g.y + 22 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x + 0, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 1 ? [from, to] : [from, { x: to.x, y: from.y }, to];

  const wires = [
    elbow(outP(a), gA(xor)),
    elbow(outP(b), gB(xor)),
    elbow(outP(a), gA(or)),
    elbow(outP(b), gB(or)),
    elbow(gY(xor), mA(mux)),
    elbow(gY(or), mB(mux)),
    elbow(outP(op), mS(mux)),
    elbow(mY(mux), yIn(y)),
  ];
  return { places, wires };
}

export function needsShift2Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.shift2") return false;
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || outs.length < 2) return false;
  const has =
    components.some((c) => c.typeId === "C-NOT") &&
    components.some((c) => c.typeId === "C-AND") &&
    components.some((c) => c.typeId === "C-MUX2");
  if (!has) return true;
  return wires.length < 8;
}

/** 2-bit left shift: Y0 = A0&~S, Y1 = S?A0:A1 (mux). */
/** Proven clear-contract geometry for 2-bit left shift boss. */
export function shift2TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  /** Optional I/O snaps so seed pins match wire endpoints. */
  snaps: { id?: string; label?: string; typeId: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || outputs.length < 2) return null;

  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 260, y: 310 });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: 380, y: 150 });
  if (!components.some((c) => c.typeId === "C-MUX2"))
    places.push({ typeId: "C-MUX2", x: 380, y: 230, label: "y1" });

  const wires: { x: number; y: number }[][] = [
    [
      { x: 128, y: 334 },
      { x: 260, y: 324 },
    ],
    [
      { x: 128, y: 154 },
      { x: 380, y: 162 },
    ],
    [
      { x: 300, y: 324 },
      { x: 380, y: 178 },
    ],
    [
      { x: 128, y: 234 },
      { x: 380, y: 240 },
    ],
    [
      { x: 128, y: 154 },
      { x: 380, y: 252 },
    ],
    [
      { x: 128, y: 334 },
      { x: 380, y: 264 },
    ],
    [
      { x: 428, y: 170 },
      { x: 560, y: 170 },
    ],
    [
      { x: 432, y: 252 },
      { x: 560, y: 250 },
    ],
  ];

  const lab = (list: WireBridgeComp[], L: string) =>
    list.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = [
    { id: lab(inputs, "A0")?.id, label: "A0", typeId: "C-INPUT", x: 100, y: 140 },
    { id: lab(inputs, "A1")?.id, label: "A1", typeId: "C-INPUT", x: 100, y: 220 },
    { id: lab(inputs, "S")?.id, label: "S", typeId: "C-INPUT", x: 100, y: 320 },
    { id: lab(outputs, "Y0")?.id, label: "Y0", typeId: "C-LED", x: 560, y: 156 },
    { id: lab(outputs, "Y1")?.id, label: "Y1", typeId: "C-LED", x: 560, y: 236 },
  ].filter((s): s is { id: string; label: string; typeId: string; x: number; y: number } => !!s.id);

  return { places, wires, snaps };
}

export function needsCounter4Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.counter4") return false;
  if (!components.some((c) => c.typeId === "C-INPUT")) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 4) return false;
  const regs = components.filter((c) => c.typeId === "C-REGISTER").length;
  if (regs < 4) return true;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  if (!components.some((c) => c.typeId === "C-XOR")) return true;
  return wires.length < 20;
}

/** Ripple T-chain 4-bit up-counter — geometry from counter4ClearContract. */
export function counter4TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const clk = components.find(
    (c) => c.typeId === "C-INPUT" && ((c.label || "").toUpperCase() === "CLK" || !c.label),
  );
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (!clk || outs.length < 4) return null;

  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  const regYs = [100, 200, 300, 420];
  for (let i = 0; i < 4; i++) {
    if (regs.length <= i)
      places.push({ typeId: "C-REGISTER", x: 400, y: regYs[i]!, label: `r${i}` });
  }
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 260, y: 100 });
  const xors = components.filter((c) => c.typeId === "C-XOR").length;
  if (xors < 1) places.push({ typeId: "C-XOR", x: 260, y: 200 });
  if (xors < 2) places.push({ typeId: "C-XOR", x: 300, y: 320 });
  if (xors < 3) places.push({ typeId: "C-XOR", x: 340, y: 440 });
  const ands = components.filter((c) => c.typeId === "C-AND").length;
  if (ands < 1) places.push({ typeId: "C-AND", x: 200, y: 300 });
  if (ands < 2) places.push({ typeId: "C-AND", x: 200, y: 420 });
  if (ands < 3) places.push({ typeId: "C-AND", x: 280, y: 440 });

  const pairs: number[][] = [
    [108, 314, 400, 128],
    [108, 314, 400, 228],
    [108, 314, 400, 328],
    [108, 314, 400, 448],
    [300, 114, 400, 112],
    [456, 120, 260, 114],
    [456, 120, 560, 120],
    [456, 120, 260, 212],
    [456, 220, 260, 228],
    [308, 220, 400, 212],
    [456, 220, 560, 220],
    [456, 120, 200, 312],
    [456, 220, 200, 328],
    [248, 320, 300, 332],
    [456, 320, 300, 348],
    [348, 340, 400, 312],
    [456, 320, 560, 320],
    [456, 320, 200, 432],
    [456, 220, 200, 448],
    [248, 440, 280, 452],
    [456, 120, 280, 468],
    [328, 460, 340, 452],
    [456, 440, 340, 468],
    [388, 460, 400, 432],
    [456, 440, 560, 440],
  ];
  const wires = pairs.map((p) => [
    { x: p[0]!, y: p[1]! },
    { x: p[2]!, y: p[3]! },
  ]);

  const labO = (L: string) => outs.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = [
    { id: clk.id, x: 80, y: 300 },
    { id: labO("Q0")?.id, x: 560, y: 106 },
    { id: labO("Q1")?.id, x: 560, y: 206 },
    { id: labO("Q2")?.id, x: 560, y: 306 },
    { id: labO("Q3")?.id, x: 560, y: 426 },
  ].filter((s): s is { id: string; x: number; y: number } => !!s.id);

  return { places, wires, snaps };
}

export function needsRing3Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.ring3") return false;
  if (!components.some((c) => c.typeId === "C-INPUT")) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 3) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 3) return true;
  return wires.length < 9;
}

/** 3-bit one-hot ring: D0=Q2, D1=Q0, D2=Q1 — rotate token on posedge. */
export function ring3TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const clk = components.find(
    (c) => c.typeId === "C-INPUT" && ((c.label || "").toUpperCase() === "CLK" || !c.label),
  );
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (!clk || outs.length < 3) return null;

  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  const regs = components.filter((c) => c.typeId === "C-REGISTER");
  const regYs = [166, 266, 366];
  for (let i = 0; i < 3; i++) {
    if (regs.length <= i) {
      places.push({ typeId: "C-REGISTER", x: 360, y: regYs[i]!, label: `r${i}` });
    }
  }

  // Geometry aligned with ring3 I/O seed (CLK@100,280 Q*@640)
  const pairs: number[][] = [
    // CLK fanout to three register clocks
    [128, 294, 360, 194],
    [128, 294, 360, 294],
    [128, 294, 360, 394],
    // Ring D inputs: D0=Q2, D1=Q0, D2=Q1
    [416, 380, 360, 180], // Q2 out -> r0 D
    [416, 180, 360, 280], // Q0 out -> r1 D
    [416, 280, 360, 380], // Q1 out -> r2 D
    // Q taps to outputs
    [416, 180, 640, 180],
    [416, 280, 640, 280],
    [416, 380, 640, 380],
  ];
  const wires = pairs.map((p) => [
    { x: p[0]!, y: p[1]! },
    { x: p[2]!, y: p[3]! },
  ]);

  const labO = (L: string) => outs.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = [
    { id: clk.id, x: 100, y: 280 },
    { id: labO("Q0")?.id, x: 640, y: 166 },
    { id: labO("Q1")?.id, x: 640, y: 266 },
    { id: labO("Q2")?.id, x: 640, y: 366 },
  ].filter((s): s is { id: string; x: number; y: number } => !!s.id);

  return { places, wires, snaps };
}

export function needsGray2Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.gray2") return false;
  if (!components.some((c) => c.typeId === "C-INPUT")) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 2) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  return wires.length < 7;
}

/** 2-bit Gray: D0=¬Q1, D1=Q0 — geometry from gray2ClearContract. */
export function gray2TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const clk = components.find((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (!clk || outs.length < 2) return null;
  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  const regs = components.filter((c) => c.typeId === "C-REGISTER").length;
  if (regs < 1) places.push({ typeId: "C-REGISTER", x: 460, y: 160, label: "r0" });
  if (regs < 2) places.push({ typeId: "C-REGISTER", x: 460, y: 280, label: "r1" });
  if (!components.some((c) => c.typeId === "C-NOT"))
    places.push({ typeId: "C-NOT", x: 300, y: 160 });
  const pairs = [
    [128, 274, 460, 188],
    [128, 274, 460, 308],
    [516, 300, 300, 174],
    [340, 174, 460, 172],
    [516, 180, 460, 292],
    [516, 180, 660, 180],
    [516, 300, 660, 300],
  ];
  const wires = pairs.map((p) => [
    { x: p[0]!, y: p[1]! },
    { x: p[2]!, y: p[3]! },
  ]);
  const labO = (L: string) => outs.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = [
    { id: clk.id, x: 100, y: 260 },
    { id: labO("Q0")?.id, x: 660, y: 166 },
    { id: labO("Q1")?.id, x: 660, y: 286 },
  ].filter((s): s is { id: string; x: number; y: number } => !!s.id);
  return { places, wires, snaps };
}

export function needsUartShiftAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.uart-shift") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 3) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 3) return true;
  return wires.length < 9;
}

/** SI→r0→r1→r2 UART sample chain — uartShiftClearContract geometry. */
export function uartShiftTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outs.length < 3) return null;
  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  const regs = components.filter((c) => c.typeId === "C-REGISTER").length;
  const xs = [280, 460, 640];
  for (let i = 0; i < 3; i++) {
    if (regs <= i) places.push({ typeId: "C-REGISTER", x: xs[i]!, y: 190, label: `r${i}` });
  }
  const pairs = [
    [128, 214, 280, 202],
    [128, 334, 280, 218],
    [128, 334, 460, 218],
    [128, 334, 640, 218],
    [336, 210, 460, 202],
    [516, 210, 640, 202],
    [336, 210, 280, 334],
    [516, 210, 460, 334],
    [696, 210, 640, 334],
  ];
  const wires = pairs.map((p) => [
    { x: p[0]!, y: p[1]! },
    { x: p[2]!, y: p[3]! },
  ]);
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outs.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = [
    { id: labI("SI")?.id ?? inputs[0]?.id, x: 100, y: 200 },
    { id: labI("CLK")?.id ?? inputs[1]?.id, x: 100, y: 320 },
    { id: labO("Q0")?.id, x: 280, y: 320 },
    { id: labO("Q1")?.id, x: 460, y: 320 },
    { id: labO("Q2")?.id, x: 640, y: 320 },
  ].filter((s): s is { id: string; x: number; y: number } => !!s.id);
  return { places, wires, snaps };
}

export const ALU_W4_SOLUTION = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
`;

export const ADD_W4_SOLUTION = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, out s0, out s1, out s2, out s3, out cout
c0 = a0 and b0
s0 = a0 xor b0
t1 = a1 xor b1
s1 = t1 xor c0
c1 = (a1 and b1) or (t1 and c0)
t2 = a2 xor b2
s2 = t2 xor c1
c2 = (a2 and b2) or (t2 and c1)
t3 = a3 xor b3
s3 = t3 xor c2
cout = (a3 and b3) or (t3 and c2)
`;

export const ALU_W8_SOLUTION = `# ports: in a0, in a1, in a2, in a3, in a4, in a5, in a6, in a7, in b0, in b1, in b2, in b3, in b4, in b5, in b6, in b7, in op, out y0, out y1, out y2, out y3, out y4, out y5, out y6, out y7
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
y4 = (a4 xor b4) if not op else (a4 or b4)
y5 = (a5 xor b5) if not op else (a5 or b5)
y6 = (a6 xor b6) if not op else (a6 or b6)
y7 = (a7 xor b7) if not op else (a7 or b7)
`;

export function widthCodeBodyOk(missionId: string, code: string | undefined): boolean {
  if (!code) return false;
  const n = code.toLowerCase().replace(/\s+/g, " ");
  if (missionId === "sf.alu-w4") {
    return n.includes("xor") && n.includes(" or ") && n.includes("op") && n.includes("y3");
  }
  if (missionId === "sf.add-w4") {
    return n.includes("cout") && n.includes("xor") && n.includes("c0") && n.includes("s3");
  }
  if (missionId === "sf.alu-w8") {
    return n.includes("y7") && n.includes("xor") && n.includes("op");
  }
  return false;
}

export function needsWidthCodeFix(
  missionId: string | null | undefined,
  components: { typeId: string; code?: string }[],
): boolean {
  if (
    !missionId ||
    !["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.alu-w8"].includes(missionId)
  )
    return false;
  const code = components.find((c) => c.typeId === "C-CODE");
  if (!code) return true;
  return !widthCodeBodyOk(missionId, code.code);
}

export function widthCodeSolution(missionId: string): string | null {
  if (missionId === "sf.alu-w4") return ALU_W4_SOLUTION;
  if (missionId === "sf.add-w4") return ADD_W4_SOLUTION;
  if (missionId === "sf.alu-w8") return ALU_W8_SOLUTION;
  if (missionId === "sf.add2") return ADD2_SOLUTION;
  if (missionId === "sf.mutex-light") return MUTEX_LIGHT_SOLUTION;
  return null;
}

const REG_W4_PLACES: { typeId: string; x: number; y: number; label?: string }[] = [
  { typeId: "C-NOT", x: 180, y: 270 },
  { typeId: "C-NOT", x: 180, y: 350 },
  { typeId: "C-AND", x: 280, y: 100 },
  { typeId: "C-AND", x: 360, y: 120, label: "we0" },
  { typeId: "C-AND", x: 280, y: 220 },
  { typeId: "C-AND", x: 360, y: 240, label: "we1" },
  { typeId: "C-AND", x: 280, y: 340 },
  { typeId: "C-AND", x: 360, y: 360, label: "we2" },
  { typeId: "C-AND", x: 280, y: 460 },
  { typeId: "C-AND", x: 360, y: 480, label: "we3" },
  { typeId: "C-AND", x: 480, y: 80 },
  { typeId: "C-NOT", x: 480, y: 140 },
  { typeId: "C-AND", x: 560, y: 140 },
  { typeId: "C-OR", x: 640, y: 100 },
  { typeId: "C-REGISTER", x: 740, y: 100, label: "r0" },
  { typeId: "C-AND", x: 480, y: 200 },
  { typeId: "C-NOT", x: 480, y: 260 },
  { typeId: "C-AND", x: 560, y: 260 },
  { typeId: "C-OR", x: 640, y: 220 },
  { typeId: "C-REGISTER", x: 740, y: 220, label: "r1" },
  { typeId: "C-AND", x: 480, y: 320 },
  { typeId: "C-NOT", x: 480, y: 380 },
  { typeId: "C-AND", x: 560, y: 380 },
  { typeId: "C-OR", x: 640, y: 340 },
  { typeId: "C-REGISTER", x: 740, y: 340, label: "r2" },
  { typeId: "C-AND", x: 480, y: 440 },
  { typeId: "C-NOT", x: 480, y: 500 },
  { typeId: "C-AND", x: 560, y: 500 },
  { typeId: "C-OR", x: 640, y: 460 },
  { typeId: "C-REGISTER", x: 740, y: 460, label: "r3" },
  { typeId: "C-MUX2", x: 900, y: 140, label: "m0" },
  { typeId: "C-MUX2", x: 900, y: 380, label: "m1" },
  { typeId: "C-MUX2", x: 1040, y: 250, label: "m2" },
] as never;
const REG_W4_WIRES: { x: number; y: number }[][] = [
  [
    { x: 88, y: 294 },
    { x: 180, y: 284 },
  ],
  [
    { x: 88, y: 374 },
    { x: 180, y: 364 },
  ],
  [
    { x: 88, y: 454 },
    { x: 280, y: 112 },
  ],
  [
    { x: 220, y: 284 },
    { x: 280, y: 128 },
  ],
  [
    { x: 328, y: 120 },
    { x: 360, y: 132 },
  ],
  [
    { x: 220, y: 364 },
    { x: 360, y: 148 },
  ],
  [
    { x: 88, y: 454 },
    { x: 280, y: 232 },
  ],
  [
    { x: 88, y: 294 },
    { x: 280, y: 248 },
  ],
  [
    { x: 328, y: 240 },
    { x: 360, y: 252 },
  ],
  [
    { x: 220, y: 364 },
    { x: 360, y: 268 },
  ],
  [
    { x: 88, y: 454 },
    { x: 280, y: 352 },
  ],
  [
    { x: 220, y: 284 },
    { x: 280, y: 368 },
  ],
  [
    { x: 328, y: 360 },
    { x: 360, y: 372 },
  ],
  [
    { x: 88, y: 374 },
    { x: 360, y: 388 },
  ],
  [
    { x: 88, y: 454 },
    { x: 280, y: 472 },
  ],
  [
    { x: 88, y: 294 },
    { x: 280, y: 488 },
  ],
  [
    { x: 328, y: 480 },
    { x: 360, y: 492 },
  ],
  [
    { x: 88, y: 374 },
    { x: 360, y: 508 },
  ],
  [
    { x: 88, y: 554 },
    { x: 740, y: 128 },
  ],
  [
    { x: 88, y: 554 },
    { x: 740, y: 248 },
  ],
  [
    { x: 88, y: 554 },
    { x: 740, y: 368 },
  ],
  [
    { x: 88, y: 554 },
    { x: 740, y: 488 },
  ],
  [
    { x: 88, y: 214 },
    { x: 480, y: 92 },
  ],
  [
    { x: 408, y: 140 },
    { x: 480, y: 108 },
  ],
  [
    { x: 408, y: 140 },
    { x: 480, y: 154 },
  ],
  [
    { x: 520, y: 154 },
    { x: 560, y: 152 },
  ],
  [
    { x: 796, y: 120 },
    { x: 560, y: 168 },
  ],
  [
    { x: 528, y: 100 },
    { x: 640, y: 112 },
  ],
  [
    { x: 608, y: 160 },
    { x: 640, y: 128 },
  ],
  [
    { x: 688, y: 120 },
    { x: 740, y: 112 },
  ],
  [
    { x: 88, y: 214 },
    { x: 480, y: 212 },
  ],
  [
    { x: 408, y: 260 },
    { x: 480, y: 228 },
  ],
  [
    { x: 408, y: 260 },
    { x: 480, y: 274 },
  ],
  [
    { x: 520, y: 274 },
    { x: 560, y: 272 },
  ],
  [
    { x: 796, y: 240 },
    { x: 560, y: 288 },
  ],
  [
    { x: 528, y: 220 },
    { x: 640, y: 232 },
  ],
  [
    { x: 608, y: 280 },
    { x: 640, y: 248 },
  ],
  [
    { x: 688, y: 240 },
    { x: 740, y: 232 },
  ],
  [
    { x: 88, y: 214 },
    { x: 480, y: 332 },
  ],
  [
    { x: 408, y: 380 },
    { x: 480, y: 348 },
  ],
  [
    { x: 408, y: 380 },
    { x: 480, y: 394 },
  ],
  [
    { x: 520, y: 394 },
    { x: 560, y: 392 },
  ],
  [
    { x: 796, y: 360 },
    { x: 560, y: 408 },
  ],
  [
    { x: 528, y: 340 },
    { x: 640, y: 352 },
  ],
  [
    { x: 608, y: 400 },
    { x: 640, y: 368 },
  ],
  [
    { x: 688, y: 360 },
    { x: 740, y: 352 },
  ],
  [
    { x: 88, y: 214 },
    { x: 480, y: 452 },
  ],
  [
    { x: 408, y: 500 },
    { x: 480, y: 468 },
  ],
  [
    { x: 408, y: 500 },
    { x: 480, y: 514 },
  ],
  [
    { x: 520, y: 514 },
    { x: 560, y: 512 },
  ],
  [
    { x: 796, y: 480 },
    { x: 560, y: 528 },
  ],
  [
    { x: 528, y: 460 },
    { x: 640, y: 472 },
  ],
  [
    { x: 608, y: 520 },
    { x: 640, y: 488 },
  ],
  [
    { x: 688, y: 480 },
    { x: 740, y: 472 },
  ],
  [
    { x: 796, y: 120 },
    { x: 900, y: 152 },
  ],
  [
    { x: 796, y: 240 },
    { x: 900, y: 164 },
  ],
  [
    { x: 88, y: 294 },
    { x: 900, y: 176 },
  ],
  [
    { x: 796, y: 360 },
    { x: 900, y: 392 },
  ],
  [
    { x: 796, y: 480 },
    { x: 900, y: 404 },
  ],
  [
    { x: 88, y: 294 },
    { x: 900, y: 416 },
  ],
  [
    { x: 952, y: 160 },
    { x: 1040, y: 262 },
  ],
  [
    { x: 952, y: 400 },
    { x: 1040, y: 274 },
  ],
  [
    { x: 88, y: 374 },
    { x: 1040, y: 286 },
  ],
  [
    { x: 1092, y: 270 },
    { x: 1180, y: 274 },
  ],
] as never;
const REG_W4_IOS: { typeId: string; x: number; y: number; label?: string }[] = [
  { typeId: "C-INPUT", x: 60, y: 200, label: "D" },
  { typeId: "C-INPUT", x: 60, y: 280, label: "SEL0" },
  { typeId: "C-INPUT", x: 60, y: 360, label: "SEL1" },
  { typeId: "C-INPUT", x: 60, y: 440, label: "WE" },
  { typeId: "C-INPUT", x: 60, y: 540, label: "CLK" },
  { typeId: "C-LED", x: 1180, y: 260, label: "Q" },
] as never;

export function needsRegW4Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.reg-w4") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 5) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 4) return true;
  return wires.length < 40;
}

export function regW4TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 5 || outs.length < 1) return null;
  const lab = (list: WireBridgeComp[], L: string) =>
    list.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = REG_W4_IOS.map((io) => {
    const L = (io.label || "").toUpperCase();
    const hit = io.typeId === "C-INPUT" ? lab(inputs, L) : lab(outs, L) || outs[0];
    return hit ? { id: hit.id, x: io.x, y: io.y } : null;
  }).filter(Boolean) as { id?: string; x: number; y: number }[];
  return { places: REG_W4_PLACES.slice(), wires: REG_W4_WIRES, snaps };
}

const BRANCH_PC_PLACES = [{ typeId: "C-MUX2", x: 360, y: 200, label: "npc" }] as {
  typeId: string;
  x: number;
  y: number;
  label?: string;
}[];
const BRANCH_PC_WIRES = [
  [
    { x: 168, y: 174 },
    { x: 360, y: 210 },
  ],
  [
    { x: 168, y: 254 },
    { x: 360, y: 222 },
  ],
  [
    { x: 168, y: 334 },
    { x: 360, y: 234 },
  ],
  [
    { x: 412, y: 222 },
    { x: 560, y: 224 },
  ],
] as { x: number; y: number }[][];
const BRANCH_PC_IOS = [
  { typeId: "C-INPUT", x: 140, y: 160, label: "PC4" },
  { typeId: "C-INPUT", x: 140, y: 240, label: "TGT" },
  { typeId: "C-INPUT", x: 140, y: 320, label: "TAKEN" },
  { typeId: "C-LED", x: 560, y: 210, label: "NEXT" },
] as { typeId: string; x: number; y: number; label?: string }[];

export function needsBranchPcAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.branch-pc") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-MUX2")) return true;
  return wires.length < 4;
}

export function branchPcTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outs.length) return null;
  const lab = (list: WireBridgeComp[], L: string) =>
    list.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = BRANCH_PC_IOS.map((io) => {
    const L = (io.label || "").toUpperCase();
    const hit = io.typeId === "C-INPUT" ? lab(inputs, L) : lab(outs, L) || outs[0];
    return hit ? { id: hit.id, x: io.x, y: io.y } : null;
  }).filter(Boolean) as { id?: string; x: number; y: number }[];
  const places = components.some((c) => c.typeId === "C-MUX2") ? [] : BRANCH_PC_PLACES.slice();
  return { places, wires: BRANCH_PC_WIRES, snaps };
}

const REGFILE2_PLACES = [
  { typeId: "C-NOT", x: 220, y: 190 },
  { typeId: "C-AND", x: 320, y: 140, label: "we0" },
  { typeId: "C-AND", x: 320, y: 260, label: "we1" },
  { typeId: "C-AND", x: 440, y: 100 },
  { typeId: "C-NOT", x: 440, y: 160 },
  { typeId: "C-AND", x: 520, y: 160 },
  { typeId: "C-OR", x: 600, y: 120 },
  { typeId: "C-REGISTER", x: 700, y: 120, label: "r0" },
  { typeId: "C-AND", x: 440, y: 240 },
  { typeId: "C-NOT", x: 440, y: 300 },
  { typeId: "C-AND", x: 520, y: 300 },
  { typeId: "C-OR", x: 600, y: 260 },
  { typeId: "C-REGISTER", x: 700, y: 260, label: "r1" },
  { typeId: "C-MUX2", x: 860, y: 180, label: "rd" },
] as { typeId: string; x: number; y: number; label?: string }[];
const REGFILE2_WIRES = [
  [
    { x: 108, y: 214 },
    { x: 220, y: 204 },
  ],
  [
    { x: 108, y: 294 },
    { x: 320, y: 152 },
  ],
  [
    { x: 260, y: 204 },
    { x: 320, y: 168 },
  ],
  [
    { x: 108, y: 294 },
    { x: 320, y: 272 },
  ],
  [
    { x: 108, y: 214 },
    { x: 320, y: 288 },
  ],
  [
    { x: 108, y: 414 },
    { x: 700, y: 148 },
  ],
  [
    { x: 108, y: 414 },
    { x: 700, y: 288 },
  ],
  [
    { x: 108, y: 134 },
    { x: 440, y: 112 },
  ],
  [
    { x: 368, y: 160 },
    { x: 440, y: 128 },
  ],
  [
    { x: 368, y: 160 },
    { x: 440, y: 174 },
  ],
  [
    { x: 480, y: 174 },
    { x: 520, y: 172 },
  ],
  [
    { x: 756, y: 140 },
    { x: 520, y: 188 },
  ],
  [
    { x: 488, y: 120 },
    { x: 600, y: 132 },
  ],
  [
    { x: 568, y: 180 },
    { x: 600, y: 148 },
  ],
  [
    { x: 648, y: 140 },
    { x: 700, y: 132 },
  ],
  [
    { x: 108, y: 134 },
    { x: 440, y: 252 },
  ],
  [
    { x: 368, y: 280 },
    { x: 440, y: 268 },
  ],
  [
    { x: 368, y: 280 },
    { x: 440, y: 314 },
  ],
  [
    { x: 480, y: 314 },
    { x: 520, y: 312 },
  ],
  [
    { x: 756, y: 280 },
    { x: 520, y: 328 },
  ],
  [
    { x: 488, y: 260 },
    { x: 600, y: 272 },
  ],
  [
    { x: 568, y: 320 },
    { x: 600, y: 288 },
  ],
  [
    { x: 648, y: 280 },
    { x: 700, y: 272 },
  ],
  [
    { x: 756, y: 140 },
    { x: 860, y: 190 },
  ],
  [
    { x: 756, y: 280 },
    { x: 860, y: 202 },
  ],
  [
    { x: 108, y: 214 },
    { x: 860, y: 214 },
  ],
  [
    { x: 912, y: 202 },
    { x: 1020, y: 204 },
  ],
] as { x: number; y: number }[][];
const REGFILE2_IOS = [
  { typeId: "C-INPUT", x: 80, y: 120, label: "D" },
  { typeId: "C-INPUT", x: 80, y: 200, label: "SEL" },
  { typeId: "C-INPUT", x: 80, y: 280, label: "WE" },
  { typeId: "C-INPUT", x: 80, y: 400, label: "CLK" },
  { typeId: "C-LED", x: 1020, y: 190, label: "Q" },
] as { typeId: string; x: number; y: number; label?: string }[];

export function needsRegfile2Assemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.regfile2") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 4) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (components.filter((c) => c.typeId === "C-REGISTER").length < 2) return true;
  return wires.length < 20;
}

export function regfile2TextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 4 || !outs.length) return null;
  const lab = (list: WireBridgeComp[], L: string) =>
    list.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = REGFILE2_IOS.map((io) => {
    const L = (io.label || "").toUpperCase();
    const hit = io.typeId === "C-INPUT" ? lab(inputs, L) : lab(outs, L) || outs[0];
    return hit ? { id: hit.id, x: io.x, y: io.y } : null;
  }).filter(Boolean) as { id?: string; x: number; y: number }[];
  return { places: REGFILE2_PLACES.slice(), wires: REGFILE2_WIRES, snaps };
}

const RV_DECODE_PLACES = [
  { typeId: "C-XOR", x: 320, y: 160 },
  { typeId: "C-OR", x: 320, y: 260 },
  { typeId: "C-MUX2", x: 500, y: 200, label: "sel" },
] as { typeId: string; x: number; y: number; label?: string }[];
const RV_DECODE_WIRES = [
  [
    { x: 168, y: 184 },
    { x: 320, y: 172 },
  ],
  [
    { x: 168, y: 254 },
    { x: 320, y: 188 },
  ],
  [
    { x: 168, y: 184 },
    { x: 320, y: 272 },
  ],
  [
    { x: 168, y: 254 },
    { x: 320, y: 288 },
  ],
  [
    { x: 368, y: 180 },
    { x: 500, y: 210 },
  ],
  [
    { x: 368, y: 280 },
    { x: 500, y: 222 },
  ],
  [
    { x: 168, y: 334 },
    { x: 500, y: 234 },
  ],
  [
    { x: 552, y: 222 },
    { x: 660, y: 232 },
  ],
] as { x: number; y: number }[][];
const RV_DECODE_IOS = [
  { typeId: "C-INPUT", x: 140, y: 170, label: "A" },
  { typeId: "C-INPUT", x: 140, y: 240, label: "B" },
  { typeId: "C-INPUT", x: 140, y: 320, label: "S" },
  { typeId: "C-LED", x: 660, y: 218, label: "Y" },
] as { typeId: string; x: number; y: number; label?: string }[];

export function needsRvDecodeAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.rv-decode") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  const has =
    components.some((c) => c.typeId === "C-XOR") &&
    components.some((c) => c.typeId === "C-OR") &&
    components.some((c) => c.typeId === "C-MUX2");
  if (!has) return true;
  return wires.length < 8;
}

export function rvDecodeTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number; label?: string }[];
  wires: { x: number; y: number }[][];
  snaps: { id?: string; x: number; y: number }[];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outs.length) return null;
  const lab = (list: WireBridgeComp[], L: string) =>
    list.find((c) => (c.label || "").toUpperCase() === L);
  const snaps = RV_DECODE_IOS.map((io) => {
    const L = (io.label || "").toUpperCase();
    const hit = io.typeId === "C-INPUT" ? lab(inputs, L) : lab(outs, L) || outs[0];
    return hit ? { id: hit.id, x: io.x, y: io.y } : null;
  }).filter(Boolean) as { id?: string; x: number; y: number }[];
  const places: { typeId: string; x: number; y: number; label?: string }[] = [];
  if (!components.some((c) => c.typeId === "C-XOR")) places.push(RV_DECODE_PLACES[0]!);
  if (!components.some((c) => c.typeId === "C-OR")) places.push(RV_DECODE_PLACES[1]!);
  if (!components.some((c) => c.typeId === "C-MUX2")) places.push(RV_DECODE_PLACES[2]!);
  return { places, wires: RV_DECODE_WIRES, snaps };
}

const RV_BUILD_SPINE = [
  [
    { x: 108, y: 214 },
    { x: 200, y: 214 },
  ],
  [
    { x: 248, y: 214 },
    { x: 840, y: 214 },
  ],
  [
    { x: 240, y: 148 },
    { x: 400, y: 148 },
  ],
  [
    { x: 400, y: 148 },
    { x: 560, y: 148 },
  ],
  [
    { x: 560, y: 148 },
    { x: 720, y: 148 },
  ],
  [
    { x: 720, y: 148 },
    { x: 720, y: 288 },
  ],
  [
    { x: 720, y: 288 },
    { x: 560, y: 288 },
  ],
] as { x: number; y: number }[][];

export function needsRv32iBuildWire(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
  coreLabOk?: boolean,
): boolean {
  if (missionId !== "sf.rv32i-build") return false;
  const labels = new Set(components.map((c) => (c.label || "").toUpperCase()));
  const need = ["PC", "IMEM", "REGFILE", "ALU", "DMEM", "WB_MUX"];
  if (!need.every((l) => labels.has(l))) return true;
  if (wires.length < 7) return true;
  if (!coreLabOk) return true;
  return false;
}

export function rv32iBuildSpineWires(): { x: number; y: number }[][] {
  return RV_BUILD_SPINE.map((w) => w.map((p) => ({ ...p })));
}

/** First-light stranger plan: place NOT between A and Y, wire A→NOT→Y. */
export function needsFirstLightAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.blink" && missionId !== "sf.first-light" && missionId !== "sf.inverter") {
    return false;
  }
  const hasIn = components.some((c) => c.typeId === "C-INPUT");
  const hasOut = components.some((c) => isLampOutputType(c.typeId));
  if (!hasIn || !hasOut) return false;
  if (!components.some((c) => c.typeId === "C-NOT")) return true;
  return wires.length < 2;
}

export function firstLightTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (!inputs.length || !outputs.length) return null;
  const a =
    inputs.find((c) => (c.label || "").toUpperCase() === "A") ??
    inputs.slice().sort((p, q) => p.x - q.x)[0]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const existing = components.find((c) => c.typeId === "C-NOT");
  const nx = Math.round((a.x + y.x) / 2);
  const ny = Math.round((a.y + y.y) / 2);
  if (!existing) places.push({ typeId: "C-NOT", x: nx, y: ny });
  const not = existing ?? { id: "n", typeId: "C-NOT", x: nx, y: ny };
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const notIn = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 14 });
  const notOut = (c: WireBridgeComp) => ({ x: c.x + 40, y: c.y + 14 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 2 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    places,
    wires: [elbow(outP(a), notIn(not)), elbow(notOut(not), yIn(y))],
  };
}

export function needsAndAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.and") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-AND")) return true;
  return wires.length < 3;
}

export function andTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0]!;
  const b = lab("B") ?? sorted[1]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const ax = Math.round((a.x + y.x) / 2);
  const ay = Math.round((a.y + b.y) / 2);
  if (!components.some((c) => c.typeId === "C-AND")) places.push({ typeId: "C-AND", x: ax, y: ay });
  const and =
    components.find((c) => c.typeId === "C-AND") ??
    ({ id: "g", typeId: "C-AND", x: ax, y: ay } as WireBridgeComp);
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 12 });
  const gB = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 28 });
  const gY = (c: WireBridgeComp) => ({ x: c.x + 48, y: c.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 2 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    places,
    wires: [elbow(outP(a), gA(and)), elbow(outP(b), gB(and)), elbow(gY(and), yIn(y))],
  };
}

export function needsMuxAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.mux21") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 3) return false;
  if (!components.some((c) => isLampOutputType(c.typeId))) return false;
  if (!components.some((c) => c.typeId === "C-MUX2")) return true;
  return wires.length < 4;
}

export function muxTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 3 || !outputs.length) return null;
  const lab = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const sorted = inputs.slice().sort((p, q) => p.y - q.y);
  const a = lab("A") ?? sorted[0]!;
  const b = lab("B") ?? sorted[1]!;
  const s = lab("S") ?? sorted[2]!;
  const y =
    outputs.find((c) => (c.label || "").toUpperCase() === "Y") ??
    outputs.slice().sort((p, q) => q.x - p.x)[0]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const mx = Math.round((a.x + y.x) / 2);
  const my = Math.round((a.y + b.y) / 2);
  if (!components.some((c) => c.typeId === "C-MUX2"))
    places.push({ typeId: "C-MUX2", x: mx, y: my });
  const mux =
    components.find((c) => c.typeId === "C-MUX2") ??
    ({ id: "m", typeId: "C-MUX2", x: mx, y: my } as WireBridgeComp);
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const mA = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 10 });
  const mB = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 22 });
  const mS = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 34 });
  const mY = (c: WireBridgeComp) => ({ x: c.x + 52, y: c.y + 22 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 2 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    places,
    wires: [
      elbow(outP(a), mA(mux)),
      elbow(outP(b), mB(mux)),
      elbow(outP(s), mS(mux)),
      elbow(mY(mux), yIn(y)),
    ],
  };
}

export function needsHalfAddAssemble(
  missionId: string | null | undefined,
  components: WireBridgeComp[],
  wires: WireBridgeWire[],
): boolean {
  if (missionId !== "sf.half-add") return false;
  if (components.filter((c) => c.typeId === "C-INPUT").length < 2) return false;
  if (components.filter((c) => isLampOutputType(c.typeId)).length < 2) return false;
  if (
    !components.some((c) => c.typeId === "C-XOR") ||
    !components.some((c) => c.typeId === "C-AND")
  )
    return true;
  return wires.length < 6;
}

export function halfAddTextbookPlan(components: WireBridgeComp[]): {
  places: { typeId: string; x: number; y: number }[];
  wires: { x: number; y: number }[][];
} | null {
  const inputs = components.filter((c) => c.typeId === "C-INPUT");
  const outputs = components.filter((c) => isLampOutputType(c.typeId));
  if (inputs.length < 2 || outputs.length < 2) return null;
  const labI = (L: string) => inputs.find((c) => (c.label || "").toUpperCase() === L);
  const labO = (L: string) => outputs.find((c) => (c.label || "").toUpperCase() === L);
  const sortedI = inputs.slice().sort((p, q) => p.y - q.y);
  const a = labI("A") ?? sortedI[0]!;
  const b = labI("B") ?? sortedI[1]!;
  const sortedO = outputs.slice().sort((p, q) => p.y - q.y);
  const sum = labO("SUM") ?? labO("S") ?? sortedO[0]!;
  const carry = labO("CARRY") ?? labO("C") ?? sortedO[1]!;
  const places: { typeId: string; x: number; y: number }[] = [];
  const gx = Math.round((a.x + sum.x) / 2);
  if (!components.some((c) => c.typeId === "C-XOR"))
    places.push({ typeId: "C-XOR", x: gx, y: a.y });
  if (!components.some((c) => c.typeId === "C-AND"))
    places.push({ typeId: "C-AND", x: gx, y: b.y });
  const xor =
    components.find((c) => c.typeId === "C-XOR") ??
    ({ id: "x", typeId: "C-XOR", x: gx, y: a.y } as WireBridgeComp);
  const and =
    components.find((c) => c.typeId === "C-AND") ??
    ({ id: "d", typeId: "C-AND", x: gx, y: b.y } as WireBridgeComp);
  const outP = (c: WireBridgeComp) => ({ x: c.x + 28, y: c.y + 14 });
  const gA = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 12 });
  const gB = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 28 });
  const gY = (c: WireBridgeComp) => ({ x: c.x + 48, y: c.y + 20 });
  const yIn = (c: WireBridgeComp) => ({ x: c.x, y: c.y + 14 });
  const elbow = (from: { x: number; y: number }, to: { x: number; y: number }) =>
    Math.abs(from.y - to.y) < 2 ? [from, to] : [from, { x: to.x, y: from.y }, to];
  return {
    places,
    wires: [
      elbow(outP(a), gA(xor)),
      elbow(outP(b), gB(xor)),
      elbow(outP(a), gA(and)),
      elbow(outP(b), gB(and)),
      elbow(gY(xor), yIn(sum)),
      elbow(gY(and), yIn(carry)),
    ],
  };
}

/** i18n-aware budget line — pass already-localized fragment builders from UI. */
export function budgetCoachLineParts(
  budget: { gates: number; wires: number; delay: number },
  limits?: { maxGates?: number; maxArea?: number; maxDelay?: number } | null,
): {
  kind: "free" | "capped";
  gates?: number;
  wires: number;
  delay: number;
  maxGates?: number;
  maxDelay?: number;
  maxArea?: number;
  gatesOver?: boolean;
  delayOver?: boolean;
} {
  if (!limits) {
    return { kind: "free", gates: budget.gates, wires: budget.wires, delay: budget.delay };
  }
  const capped: {
    kind: "free" | "capped";
    gates?: number;
    wires: number;
    delay: number;
    maxGates?: number;
    maxDelay?: number;
    maxArea?: number;
    gatesOver?: boolean;
    delayOver?: boolean;
  } = {
    kind: "capped",
    gates: budget.gates,
    wires: budget.wires,
    delay: budget.delay,
    gatesOver: limits.maxGates != null ? budget.gates > limits.maxGates : false,
    delayOver: limits.maxDelay != null ? budget.delay > limits.maxDelay : false,
  };
  if (limits.maxGates !== undefined) capped.maxGates = limits.maxGates;
  if (limits.maxDelay !== undefined) capped.maxDelay = limits.maxDelay;
  if (limits.maxArea !== undefined) capped.maxArea = limits.maxArea;
  return capped;
}
