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

  // BUILD before RUN — assemble/datapath ids must not fall through on kind=commission
  if (
    id.includes("build") ||
    id.includes("assemble") ||
    id.includes("datapath") ||
    title.includes("assemble") ||
    (scaffold === "living" && (id.includes("rv") || id.includes("alu-w") || id.includes("pipe")))
  ) {
    return "build";
  }

  if (
    id.includes("-sum") ||
    id.includes("core-run") ||
    id.includes("corerun") ||
    id.includes("-run") ||
    id.endsWith("-run") ||
    kind === "commission" ||
    title.includes("core lab")
  ) {
    return "run";
  }

  return null;
}

export function missionTrackI18nKey(track: MissionTrack): "track.build" | "track.run" | "track.explain" {
  if (track === "run") return "track.run";
  if (track === "explain") return "track.explain";
  return "track.build";
}
