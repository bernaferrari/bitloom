import { uiText as t } from "../lib/i18n";
import { labCoachToggleBit } from "./labCoachAluIoView";
import { shiftDemo, shiftModeLabel } from "./labCoachNpcRfModel";
import { wirePair } from "./labCoachNpcShlModel";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";

export function LabCoachShlView(p: LabCoachNpcRfPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.shiftSnap()!;
  return (
    <div class="text-[12px]" data-shift-coach data-shift-s={snap().s}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-shift-y>
          Y={wirePair(snap().y1, snap().y0)}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-shift-mode>
          {p.faceLiving(shiftModeLabel(snap().s))}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-shift-wires>
        <span class="cs-chip cs-chip--xs" data-shift-in>
          A={wirePair(snap().a1, snap().a0)}
        </span>
        <span class="cs-chip cs-chip--xs" data-shift-out>
          Y={wirePair(snap().y1, snap().y0)}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-shift-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <p class="mb-1 opacity-80" data-shift-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-shift-a1
        onClick={() => p.setShA1((v) => labCoachToggleBit(v))}
      >
        A1={p.shA1()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-shift-a0
        onClick={() => p.setShA0((v) => labCoachToggleBit(v))}
      >
        A0={p.shA0()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-shift-s
        onClick={() => p.setShS((v) => labCoachToggleBit(v))}
      >
        S={p.shS()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-shift-demo
        onClick={() => {
          const demo = shiftDemo();
          p.setShA1(demo.a1);
          p.setShA0(demo.a0);
          p.setShS(demo.s);
          p.status(demo.status);
        }}
      >
        {t("coach.demoShift", localeId())}
      </button>
    </div>
  );
}
