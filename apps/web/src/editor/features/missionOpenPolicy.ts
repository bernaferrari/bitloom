import type { Mission } from "../../lib/missions";
import { isBranchPcCoachMission } from "../../lib/branchPcCoach";
import { isCacheCoachMission } from "../../lib/cacheCoach";
import { isDatapathCoachMission } from "../../lib/datapathCoach";
import { isFsmCoachMission } from "../../lib/fsmCoach";
import { isHandshakeCoachMission } from "../../lib/handshakeCoach";
import { preferredLabCoachTab } from "../../lib/labCoachPolicy";
import { isPipeCoachMission } from "../../lib/pipeCoach";
import { isRvCoachMission } from "../../lib/rvCoach";
import { missionWantsSeqLabels } from "../../lib/missionTrack";

export type MissionOpenPolicy = Readonly<{
  isBlueprint: boolean;
  sequential: boolean;
  width: boolean;
  pipeline: boolean;
  pathOpenKey: string | null;
  preferredCoachTab: string | null;
}>;

/** Decide mission-specific rail focus before the editor applies state changes. */
export function buildMissionOpenPolicy(mission: Mission): MissionOpenPolicy {
  const isBlueprint = mission.scaffold === "blueprint" || mission.kind === "static_cert";
  const sequential = !isBlueprint && missionWantsSeqLabels(mission);
  const width =
    !isBlueprint &&
    !sequential &&
    /alu-w|add-w|add2|sf\.alu-w|sf\.add-w|sf\.add2|width|ripple|stamp|chain|sf\.reg-w|regfile2/i.test(
      `${mission.id} ${mission.title ?? ""}`,
    );
  const pipeline = !isBlueprint && isPipeCoachMission(mission.id);
  const pathOpenKey =
    !isBlueprint && !sequential && !pipeline && !width
      ? mission.id === "sf.cache-hit" || mission.id === "sf.cache-sense"
        ? "status.cacheOpen"
        : mission.id === "sf.datapath1" || mission.id === "sf.rv32i-build"
          ? "status.datapathOpen"
          : mission.id === "sf.handshake"
            ? "status.handshakeOpen"
            : mission.id === "sf.branch-pc"
              ? "status.branchPcOpen"
              : isFsmCoachMission(mission.id)
                ? "status.fsmOpen"
                : isRvCoachMission(mission.id)
                  ? "status.rvOpen"
                  : isCacheCoachMission(mission.id) && /cache|mem-bit/i.test(mission.id)
                    ? "status.cacheOpen"
                    : isDatapathCoachMission(mission.id)
                      ? "status.datapathOpen"
                      : isHandshakeCoachMission(mission.id) &&
                          /handshake|ready|valid/i.test(mission.id)
                        ? "status.handshakeOpen"
                        : isBranchPcCoachMission(mission.id) && /branch|next-pc/i.test(mission.id)
                          ? "status.branchPcOpen"
                          : null
      : null;
  return {
    isBlueprint,
    sequential,
    width,
    pipeline,
    pathOpenKey,
    preferredCoachTab: !isBlueprint ? preferredLabCoachTab(mission.id) : null,
  };
}
