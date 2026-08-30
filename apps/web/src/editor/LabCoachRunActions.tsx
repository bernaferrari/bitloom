import { uiText as t } from "../lib/i18n";
import { buildCoreRunSnap, nextCoreDemo } from "../lib/coreRunCoach";
import { runModeToggleNote, toggleRunMode } from "./labCoachPathFrontModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachRunActions(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-run-go
        onClick={() => {
          p.setRunArmed(true);
          const s = buildCoreRunSnap({
            demoId: p.runDemo(),
            mode: p.runMode(),
            ran: true,
            locale: localeId(),
          });
          p.status(s.takeaway + " · " + s.expectLine);
        }}
      >
        {t("coach.runCore", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-run-pipe
        onClick={() => {
          p.setRunMode((m) => toggleRunMode(m));
          p.setRunArmed(false);
          p.status(runModeToggleNote());
        }}
      >
        {t("coach.mode", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-run-next
        onClick={() => {
          const n = nextCoreDemo(p.runDemo());
          p.setRunDemo(n);
          p.setRunArmed(false);
          p.status(
            buildCoreRunSnap({ demoId: n, mode: p.runMode(), ran: false, locale: localeId() })
              .title,
          );
        }}
      >
        {t("coach.nextDemo", localeId())}
      </button>
    </>
  );
}
