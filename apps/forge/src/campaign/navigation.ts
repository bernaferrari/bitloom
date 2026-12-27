import { editor } from "../state/editor";
import { loadStored } from "../state/storage";
import { PATH_ID, isStage, pathStage } from "./path";

// A deep link can revisit an existing stage, never manufacture a solved chip.
export function openPath(requested?: string) {
  const project = loadStored(PATH_ID);
  const forwarding =
    (requested === "forwarding" || (!requested && project?.computerPath?.inForwarding)) &&
    !!project?.computerPath?.processor?.forwarding;
  const processor =
    forwarding || requested === "processor" || (!requested && project?.computerPath?.inProcessor);
  const campaignStage =
    processor && project?.computerPath?.finished
      ? forwarding
        ? "forwarding"
        : "processor"
      : isStage(requested) && project?.circuits[requested]
        ? requested
        : pathStage(project);
  editor.set({
    screen: "campaign",
    campaignStage,
    machineMode: undefined,
    running: false,
    placing: null,
  });
}
