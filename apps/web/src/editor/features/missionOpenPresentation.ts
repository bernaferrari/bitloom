import { uiText as t, type LocaleId } from "../../lib/i18n";

export type MissionOpenPolicyLite = Readonly<{
  isBlueprint: boolean;
  sequential: boolean;
  width: boolean;
  pipeline: boolean;
  pathOpenKey?: string | null;
  preferredCoachTab?: string | null;
}>;

export type MissionOpenFocus = Readonly<{
  selector: string;
  focus: boolean;
}>;

export type MissionOpenPresentation = Readonly<{
  status: string;
  focus: MissionOpenFocus | null;
}>;

const PATH_FOCUS: Readonly<Record<string, string>> = {
  "status.cacheOpen": "[data-cache-coach], [data-lab-coach-dock]",
  "status.fsmOpen": "[data-fsm-coach], [data-lab-coach-dock]",
  "status.handshakeOpen": "[data-hs-coach], [data-lab-coach-dock]",
  "status.rvOpen": "[data-rv-coach], [data-datapath-coach], [data-lab-coach-dock]",
  "status.datapathOpen": "[data-rv-coach], [data-datapath-coach], [data-lab-coach-dock]",
  "status.branchPcOpen": "[data-rv-coach], [data-datapath-coach], [data-lab-coach-dock]",
};

export function missionOpenPresentation(
  policy: MissionOpenPolicyLite,
  title: string,
  locale: LocaleId,
  translateTab: (tab: string) => string,
  coachSelector: (tab: string) => string,
): MissionOpenPresentation {
  if (policy.sequential) {
    return {
      status: t("status.seqEdgeOpen", locale).replace("{title}", title),
      focus: { selector: "[data-seq-edge-step]", focus: true },
    };
  }
  if (policy.pipeline) {
    return {
      status: t("status.pipeOpen", locale).replace("{title}", title),
      focus: { selector: "[data-pipe-coach], [data-lab-coach-dock]", focus: false },
    };
  }
  if (policy.width) {
    return {
      status: t("status.widthOpen", locale).replace("{title}", title),
      focus: { selector: "[data-width-wall-tip], [data-width-tip]", focus: false },
    };
  }
  if (policy.pathOpenKey) {
    const statusKey = policy.pathOpenKey;
    const status =
      statusKey === "status.cacheOpen"
        ? t("status.cacheOpen", locale)
        : statusKey === "status.fsmOpen"
          ? t("status.fsmOpen", locale)
          : statusKey === "status.handshakeOpen"
            ? t("status.handshakeOpen", locale)
            : statusKey === "status.rvOpen"
              ? t("status.rvOpen", locale)
              : statusKey === "status.datapathOpen"
                ? t("status.datapathOpen", locale)
                : statusKey === "status.branchPcOpen"
                  ? t("status.branchPcOpen", locale)
                  : title;
    return {
      status: status.replace("{title}", title),
      focus: { selector: PATH_FOCUS[statusKey] ?? "[data-lab-coach-dock]", focus: false },
    };
  }
  if (policy.preferredCoachTab) {
    const tabLabel = translateTab(policy.preferredCoachTab);
    return {
      status: t("status.coachTabOpen", locale)
        .replace("{title}", title)
        .replace("{tab}", tabLabel || policy.preferredCoachTab),
      focus: { selector: coachSelector(policy.preferredCoachTab), focus: false },
    };
  }
  return {
    status: policy.isBlueprint
      ? t("status.blueprintColon", locale).replace("{title}", title)
      : t("status.labBoardColon", locale).replace("{title}", title),
    focus: policy.isBlueprint ? { selector: "[data-blueprint-answer]", focus: true } : null,
  };
}
