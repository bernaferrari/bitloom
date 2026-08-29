import { Show } from "solid-js";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";
import { MissionReadinessFailWave } from "./MissionReadinessFailWave";
import { MissionReadinessGate } from "./MissionReadinessGate";
import { MissionReadinessPace } from "./MissionReadinessPace";
import { MissionReadinessPrereq } from "./MissionReadinessPrereq";
import { MissionReadinessRelated } from "./MissionReadinessRelated";
import { MissionReadinessTrack } from "./MissionReadinessTrack";

export function MissionReadinessCard(props: MissionReadinessCardProps) {
  return (
    <Show when={props.visible}>
      <div
        class="mb-2 rounded-lg border border-border/60 bg-black/20 px-2.5 py-2"
        data-syllabus-hours
      >
        <MissionReadinessPace {...props} />
        <MissionReadinessTrack {...props} />
        <MissionReadinessFailWave {...props} />
        <MissionReadinessPrereq {...props} />
        <MissionReadinessRelated {...props} />
        <MissionReadinessGate {...props} />
      </div>
    </Show>
  );
}
