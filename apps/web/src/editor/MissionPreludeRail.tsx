import { Show, type JSX } from "solid-js";
import type { Mission } from "../lib/missions";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  FirstSessionGuidance,
  FreePlayRail,
  type FirstSessionGuidanceProps,
  type FreePlayRailProps,
} from "./MissionPreludePanels";
import {
  MissionGlossary,
  PathHandoff,
  type MissionGlossaryProps,
  type PathHandoffProps,
} from "./CurriculumContextPanels";
import { CurriculumSpine, type CurriculumSpineProps } from "./CurriculumSpine";
import { MissionReadinessCard, type MissionReadinessCardProps } from "./MissionReadinessCard";
import { LivingDevicePanel, type LivingDevicePanelProps } from "./LivingDevicePanel";

/**
 * Presentation boundary for the mission tab's prelude surfaces.
 *
 * CircuitStudioApp still owns the document, campaign, and command state. This
 * component owns only the order and visibility of the typed rail panels, which
 * keeps the editor's state machine separate from its curriculum chrome.
 */
export type MissionPreludeRailProps = {
  locale: LocaleId;
  activeMission: Mission | null;
  foregroundLiving: boolean;
  living: Omit<LivingDevicePanelProps, "locale">;
  freePlay: Omit<FreePlayRailProps, "locale">;
  firstSession: Omit<FirstSessionGuidanceProps, "locale">;
  curriculum: Omit<CurriculumSpineProps, "locale">;
  readiness: Omit<MissionReadinessCardProps, "locale">;
  pathHandoff: Omit<PathHandoffProps, "locale">;
  glossary: Omit<MissionGlossaryProps, "locale">;
  children?: JSX.Element;
};

export function MissionPreludeRail(props: MissionPreludeRailProps) {
  return (
    <Show
      when={props.activeMission}
      fallback={
        <>
          <LivingDevicePanel locale={props.locale} {...props.living} />
          <FreePlayRail locale={props.locale} {...props.freePlay} />
        </>
      }
    >
      <div class="cs-mission-primary">{props.children}</div>
      <Show when={props.foregroundLiving}>
        <LivingDevicePanel locale={props.locale} {...props.living} variant="mission" />
      </Show>
      <details class="cs-mission-context">
        <summary>{t("rail.details", props.locale)}</summary>
        <div class="cs-mission-context__body">
          <Show when={!props.foregroundLiving}>
            <LivingDevicePanel locale={props.locale} {...props.living} />
          </Show>
          <FirstSessionGuidance locale={props.locale} {...props.firstSession} />
          <CurriculumSpine locale={props.locale} {...props.curriculum} />
          <MissionReadinessCard locale={props.locale} {...props.readiness} />
          <PathHandoff locale={props.locale} {...props.pathHandoff} />
          <MissionGlossary locale={props.locale} {...props.glossary} />
        </div>
      </details>
    </Show>
  );
}
