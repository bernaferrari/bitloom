import { For, Show } from "solid-js";
import type { CurriculumSpineView } from "./curriculumSpineModel";
import {
  labBeatChunkClasses,
  labBeatDoneAttr,
  labPathArrowGlyph,
  labPathStepArrow,
  labStepClasses,
} from "./curriculumSpineModel";

export function CurriculumSpineLabBeats(props: {
  view: CurriculumSpineView;
  openMission: (missionId: string) => void;
}) {
  return (
    <div class="mt-1 flex flex-col gap-1.5" data-stage-lab-beats>
      <For each={props.view.labPath}>
        {(chunk) => (
          <div
            class="rounded-md border px-1.5 py-1"
            classList={labBeatChunkClasses(chunk.beatDone, chunk.beatActive)}
            data-lab-beat={chunk.beat}
            data-lab-beat-done={labBeatDoneAttr(chunk.beatDone)}
          >
            <div
              class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground"
              data-lab-beat-label
            >
              {chunk.label}
            </div>
            <div class="flex flex-wrap items-center gap-1">
              <For each={chunk.steps}>
                {(step, i) => (
                  <>
                    <button
                      type="button"
                      class="rounded-full border px-2 py-0.5 text-[12px] font-600"
                      classList={labStepClasses(step.done, step.current)}
                      data-lab-step={step.id}
                      data-lab-step-beat={chunk.beat}
                      onClick={() => props.openMission(step.id)}
                    >
                      {step.prefix}
                      {step.title}
                    </button>
                    <Show when={labPathStepArrow(i(), chunk.steps.length)}>
                      <span class="text-[12px] text-muted-foreground">{labPathArrowGlyph()}</span>
                    </Show>
                  </>
                )}
              </For>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}
