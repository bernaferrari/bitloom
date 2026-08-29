/** BUILD / RUN / EXPLAIN track chip for stage lab path honesty. */

export type MissionTrack = "build" | "run" | "explain";

export type MissionTrackInput = {
  id?: string | null;
  scaffold?: string | null;
  kind?: string | null;
  title?: string | null;
};

/**
 * Map a mission to the MIT stage track badge.
 * Returns null for ordinary early labs so the chrome stays calm.
 */
export function missionTrackOf(m: MissionTrackInput | null | undefined): MissionTrack | null {
  if (!m?.id) return null;
  const id = m.id.toLowerCase();
  const title = (m.title || "").toLowerCase();
  const scaffold = (m.scaffold || "").toLowerCase();
  const kind = (m.kind || "").toLowerCase();

  // EXPLAIN first — static/blueprint debriefs
  if (
    id.includes("explain") ||
    id.endsWith("-static") ||
    kind === "static_cert" ||
    kind === "design_review" ||
    scaffold === "blueprint" ||
    title.includes("explain")
  ) {
    return "explain";
  }

  // RUN before broad RV/living BUILD — Core lab / sum programs are execute track
  if (
    id.includes("-sum") ||
    id.includes("core-run") ||
    id.includes("corerun") ||
    id.includes("-run") ||
    id.endsWith("-run") ||
    title.includes("core lab") ||
    title.includes("sum 1")
  ) {
    return "run";
  }

  // BUILD — assemble/datapath scaffolds (not program-pass commissions)
  if (
    id.includes("build") ||
    id.includes("assemble") ||
    id.includes("datapath") ||
    title.includes("assemble") ||
    (scaffold === "living" && (id.includes("rv") || id.includes("alu-w") || id.includes("pipe")))
  ) {
    return "build";
  }

  if (kind === "commission") {
    return "run";
  }

  return null;
}

export function missionTrackI18nKey(
  track: MissionTrack,
): "track.build" | "track.run" | "track.explain" {
  if (track === "run") return "track.run";
  if (track === "explain") return "track.explain";
  return "track.build";
}

/** Edge/state labs: keep D/Q/CLK live values on for setup/hold pedagogy. */
export function missionWantsSeqLabels(m: MissionTrackInput | null | undefined): boolean {
  if (!m) return false;
  const blob = `${m.id ?? ""} ${m.title ?? ""} ${m.scaffold ?? ""} ${m.kind ?? ""}`.toLowerCase();
  if (
    /g1\.seq\.|seq\.|seq-?\d|seq10|setup_hold|setup-hold|setup-live|setup|hold|capture|flip|latch|counter|edge|fsm|jk|sr\b|shift|regfile|timing|gray|ring|uart|mutex|traffic|door|dff|tff|meta-sync|two.?flops/.test(
      blob,
    )
  ) {
    return true;
  }
  // RUN-track sequential commissions often omit "seq" in the id
  if (missionTrackOf(m) === "run" && /clock|state|register|hold|sample|capture|edge/.test(blob)) {
    return true;
  }
  return false;
}

/** Pin 0/1/X/Z labels for MIT arithmetic + sequential capture labs. */
export function missionWantsPinValues(m: MissionTrackInput | null | undefined): boolean {
  if (!m) return false;
  if (missionWantsSeqLabels(m)) return true;
  const blob = `${m.id ?? ""} ${m.title ?? ""}`.toLowerCase();
  // Half/full add, compare, ripple — need S/Cout intermediate nets visible.
  if (
    /half-?add|full-?add|adder|g1\.arith|sf\.add|sf\.half|sf\.full|sf\.cmp|ripple|carry|mux|sf\.mux|g1\.bool|branch-pc|branch.?ctrl|kmap|sf\.kmap|sop|pla|sr-?nor|jk-?ff|latch|sf\.sr|sf\.jk|g1\.seq|counter|sf\.counter|nand|de.?morgan|gate1-boss|sf\.and|gray|sf\.gray|fsm|sf\.fsm|traffic|door|seq10|seq-?\d|cla|lookahead|sf\.cla|sf\.alu|pri|priority|encoder|arbiter|majority|pla-sop|sf\.pri|sf\.pla|sf\.dec|mutex|one-?hot|delay|tcd|tpd|shift2|sf\.shift|sf\.mutex|sf\.delay|cmos|sf\.cmos|g1\.cmos|mem-bit|mem\.bit|write-?enable|sf\.mem|sf\.reg-hold|ring|uart|handshake|valid|ready|regfile|sf\.ring|sf\.hs|sf\.regfile|cpi|hazard|datapath|rv32i|sf\.cpi|sf\.datapath|sf\.pipe|sf\.rv|rom|lut|sf\.rom|bits|sf\.bits|decode|cache|sf\.cache|voltage|ttl|levels|sf\.voltage|g1\.abs|g1\.hdl|g1\.mem|g1\.path|truth|inverter|minimize|compose|code.?block|gated.?bit|alu.?or|path.?synth|cmp.?gt|equality|magnitude|sf\.blink|first.?light|sf\.code|code.?is.?structure|sf\.setup|sf\.seq|sf\.meta|sf\.path-synth|sf\.x86|micro-?op|path\.alu|path\.rv|path\.branch|path\.synth|bool\.not|bool\.and|bool\.truth|bool\.minimize|bool\.cmp|and_or|xor_arith|valid_levels/.test(
      blob,
    )
  ) {
    return true;
  }
  return false;
}
