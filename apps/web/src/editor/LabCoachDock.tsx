import { createEffect, createMemo, type JSX } from "solid-js";
import { configuredLocale, type LocaleId } from "../lib/i18n";
import { labCoachDockAllowed } from "../lib/labCoachPolicy";
import { faceLiving as livingFace } from "./labCoachCopy";
import { applyLabCoachMissionReset } from "./labCoachDockApply";
import { LabCoachDockBody } from "./LabCoachDockBody";
import { createLabCoachDockSnapshots } from "./labCoachDockSnapshots";
import { createLabCoachDockState } from "./labCoachDockState";
import { createLabCoachDockTabs } from "./labCoachDockTabs";
import { labCoachMissionReset } from "./labCoachMissionReset";

export type LabCoachDockProps = {
  missionId: string | null | undefined;
  completedCount?: number;
  /** Campaign path difficulty — gentle opens coach earlier. */
  pathDifficulty?: "gentle" | "standard" | "hardline" | null | undefined;
  onStatus?: (msg: string) => void;
  onApplyBoard?: () => void;
};

export function LabCoachDock(props: LabCoachDockProps): JSX.Element {
  const localeId = () => configuredLocale() as LocaleId;
  const faceLiving = (s: string) => livingFace(s, localeId());
  const s = createLabCoachDockState();
  const n = createLabCoachDockSnapshots(s, () => props.missionId, localeId);
  const tabs = createLabCoachDockTabs(s, n, () => props.missionId, localeId);
  const allowed = createMemo(() =>
    labCoachDockAllowed(props.missionId, props.completedCount ?? 0, props.pathDifficulty),
  );

  createEffect(() => {
    applyLabCoachMissionReset(labCoachMissionReset(props.missionId), s);
  });

  const status = (msg: string) => {
    props.onStatus?.(faceLiving(msg ?? ""));
  };

  return (
    <LabCoachDockBody
      s={s}
      n={n}
      tabs={tabs}
      locale={localeId}
      faceLiving={faceLiving}
      status={status}
      missionId={props.missionId}
      onApplyBoard={props.onApplyBoard}
      allowed={allowed}
    />
  );
}
