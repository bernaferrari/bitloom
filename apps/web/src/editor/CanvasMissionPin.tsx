import { Button } from "@signal-foundry/ui";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import type { Mission } from "../lib/missions";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

export function CanvasMissionPin(props: {
  locale: LocaleId;
  mission: Mission | null;
  completed: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  onOpenMission: () => void;
  onNextMission: () => void;
  onTestStructure: () => void;
}) {
  return (
    <Show when={props.mission}>
      {(mission) => (
        <BoardOverlayRegion slot="mission">
          <div class="cs-board-overlay-stack cs-board-overlay-stack--mission">
            <div class="cs-mission-pin">
              <span class="cs-mission-pin__marker" aria-hidden="true" />
              <button
                type="button"
                class="cs-mission-pin__summary"
                onClick={props.onOpenMission}
                title={missionCopy(mission().id, props.locale, mission()).goal}
              >
                <span class="cs-mission-pin__title">
                  {missionCopy(mission().id, props.locale, mission()).title}
                </span>
                <span class="cs-mission-goal">
                  {missionCopy(mission().id, props.locale, mission()).goal}
                </span>
              </button>
              <Show
                when={props.completed}
                fallback={
                  <Button
                    variant="ghost"
                    size="xs"
                    data-test-structure
                    data-pred-gate={props.predictionLocked ? "1" : "0"}
                    aria-keyshortcuts="t"
                    onClick={props.onTestStructure}
                  >
                    {t("toolbar.testStructure", props.locale)}
                  </Button>
                }
              >
                <span class="cs-mission-pin__cleared">{t("rail.cleared", props.locale)}</span>
                <Button size="sm" onClick={props.onNextMission}>
                  {t("common.next", props.locale)}
                </Button>
              </Show>
            </div>
            <Show
              when={
                mission().requirePrediction &&
                !props.predictionLocked &&
                !props.checkPassed &&
                !props.completed
              }
            >
              <div class="cs-mission-coach" data-mission-coach role="status">
                <span>{t("coach.stepPredict", props.locale)}</span>
                <span aria-hidden="true">→</span>
                <span>{t("coach.stepToggle", props.locale)}</span>
                <span aria-hidden="true">→</span>
                <span>{t("coach.stepTest", props.locale)}</span>
              </div>
            </Show>
          </div>
        </BoardOverlayRegion>
      )}
    </Show>
  );
}
