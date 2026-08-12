import { CollapseFailureToast, type CollapseFailureToastProps } from "./CollapseFailureToast";
import { MissionClearedToast, type MissionClearedToastProps } from "./MissionClearedToast";
import { StageCompletionToast, type StageCompletionToastProps } from "./StageCompletionToast";
import { StudioPauseOverlay, type StudioPauseOverlayProps } from "./StudioPauseOverlay";
import { StuckHelpToast, type StuckHelpToastProps } from "./StuckHelpToast";
import { WorkspaceGuidance, type WorkspaceGuidanceProps } from "./WorkspaceGuidance";
import type { LocaleId } from "../lib/i18n";

type WithoutLocale<T extends { locale: LocaleId }> = Omit<T, "locale">;

/**
 * The board owns the state and side effects; this surface only composes the
 * recovery, completion, pause, and device-guidance views over the canvas.
 */
export type BoardRecoveryOverlaysProps = Readonly<{
  locale: LocaleId;
  cleared: WithoutLocale<MissionClearedToastProps>;
  stuck: WithoutLocale<StuckHelpToastProps>;
  stage: WithoutLocale<StageCompletionToastProps>;
  guidance: WithoutLocale<WorkspaceGuidanceProps>;
  pause: WithoutLocale<StudioPauseOverlayProps>;
  failure: WithoutLocale<CollapseFailureToastProps>;
}>;

export function BoardRecoveryOverlays(props: BoardRecoveryOverlaysProps) {
  return (
    <>
      <MissionClearedToast locale={props.locale} {...props.cleared} />
      <StuckHelpToast locale={props.locale} {...props.stuck} />
      <StageCompletionToast locale={props.locale} {...props.stage} />
      <WorkspaceGuidance locale={props.locale} {...props.guidance} />
      <StudioPauseOverlay locale={props.locale} {...props.pause} />
      <CollapseFailureToast locale={props.locale} {...props.failure} />
    </>
  );
}
