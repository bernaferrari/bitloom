import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { handshakeAfterToggle } from "./labCoachMidModel";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { labCoachHsBit, labCoachHsPhaseTitle } from "./labCoachRvHsView";

export function LabCoachHsView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const faceLiving = p.faceLiving;
  const status = p.status;
  const applyHs = (kind: "valid" | "ready" | "beat") => {
    const next = handshakeAfterToggle(
      kind,
      {
        valid: p.hsValid(),
        ready: p.hsReady(),
        transfers: p.hsTransfers(),
        stallBeats: p.hsStalls(),
      },
      localeId(),
    );
    p.setHsValid(next.valid);
    p.setHsReady(next.ready);
    p.setHsTransfers(next.transfers);
    p.setHsStalls(next.stallBeats);
    p.setHsNote(next.note);
    status(next.note);
  };
  return (
    <Show when={p.tab === "hs" && p.hsSnap()}>
      <div class="text-[12px]" data-hs-coach data-hs-beat data-hs-phase={p.hsSnap()!.phase}>
        <div class="mb-0.5 font-650">
          {labCoachHsPhaseTitle(p.hsSnap()!.phase)}
          <Show when={p.hsSnap()!.fire}>
            <span class="cs-chip cs-chip--xs ml-1" data-hs-fire>
              {t("coach.fire", localeId())}
            </span>
          </Show>
        </div>
        <div class="mb-1 flex flex-wrap gap-1 font-mono text-[12px]" data-hs-pins>
          <span
            class={`cs-chip cs-chip--xs ${p.hsSnap()!.valid ? "cs-chip--on" : ""}`}
            data-hs-valid
          >
            VALID={labCoachHsBit(p.hsSnap()!.valid)}
          </span>
          <span
            class={`cs-chip cs-chip--xs ${p.hsSnap()!.ready ? "cs-chip--on" : ""}`}
            data-hs-ready
          >
            READY={labCoachHsBit(p.hsSnap()!.ready)}
          </span>
          <span class="cs-chip cs-chip--xs" data-hs-xfers>
            {t("coach.chip.xfer", localeId())} {p.hsSnap()!.transfers}
          </span>
          <span class="cs-chip cs-chip--xs" data-hs-stalls>
            {t("coach.chip.stall", localeId())} {p.hsSnap()!.stallBeats}
          </span>
        </div>
        <p class="mb-0.5 font-mono text-[12px] opacity-80" data-hs-rule>
          {t("coach.transferIff", localeId())}
        </p>
        <p class="mb-1 opacity-80" data-hs-blurb>
          {faceLiving(p.hsSnap()!.blurb)}
        </p>
        <Show when={!!p.hsSnap()!.lastNote}>
          <p class="mb-1 text-[12px] text-sky-100/90" data-hs-note>
            {faceLiving(p.hsSnap()!.lastNote)}
          </p>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-hs-toggle-valid
          onClick={() => applyHs("valid")}
        >
          {t("coach.toggleValid", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-hs-toggle-ready
          onClick={() => applyHs("ready")}
        >
          {t("coach.toggleReady", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-hs-beat-step
          onClick={() => applyHs("beat")}
        >
          {t("coach.beat", localeId())}
        </button>
      </div>
    </Show>
  );
}
