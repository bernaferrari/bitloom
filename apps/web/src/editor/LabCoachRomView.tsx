import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { defaultXorRom, toggleRomCell } from "../lib/romCoach";
import { labCoachRomActiveAttr, labCoachRomXorNote } from "./labCoachSeqMemView";
import {
  labCoachChipOn,
  labCoachPinLabel,
  labCoachRomCellLabel,
  labCoachRomLutNote,
  labCoachRomY,
  labCoachToggleBit,
} from "./labCoachRomRingView";
import type { LabCoachRomRingPanelsProps } from "./LabCoachRomRingPanels";

export function LabCoachRomView(p: LabCoachRomRingPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const romSnap = p.romSnap;
  return (
    <Show when={p.tab === "rom" && romSnap()}>
      <div class="text-[12px]" data-rom-coach data-rom-addr={romSnap()!.addr}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(romSnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-rom-y>
            {labCoachRomY(romSnap()!.y)}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-rom-ab>
          <span class="cs-chip cs-chip--xs">{labCoachPinLabel("A", romSnap()!.a)}</span>
          <span class="cs-chip cs-chip--xs">{labCoachPinLabel("B", romSnap()!.b)}</span>
          <span class="cs-chip cs-chip--xs" data-rom-addr-chip>
            {t("coach.chip.addr", localeId())} {romSnap()!.addr}
          </span>
        </div>
        <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[12px]" data-rom-table>
          <For each={romSnap()!.rows}>
            {(row) => (
              <button
                type="button"
                class={labCoachChipOn(row.active)}
                data-rom-cell={row.addr}
                data-rom-active={labCoachRomActiveAttr(row.active)}
                onClick={() => {
                  p.setRomMem(toggleRomCell(p.romMem(), row.addr));
                  p.status(labCoachRomLutNote(t("coach.lutToggled", localeId()), row.ab));
                }}
              >
                {labCoachRomCellLabel(row.ab, row.y)}
              </button>
            )}
          </For>
        </div>
        <p class="mb-1 opacity-80" data-rom-blurb>
          {p.faceLiving(romSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-rom-xor
          onClick={() => {
            p.setRomMem(defaultXorRom());
            p.status(labCoachRomXorNote());
          }}
        >
          {t("coach.loadXor", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-rom-a
          onClick={() => p.setRomA((v) => labCoachToggleBit(v))}
        >
          {labCoachPinLabel("A", p.romA())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-rom-b
          onClick={() => p.setRomB((v) => labCoachToggleBit(v))}
        >
          {labCoachPinLabel("B", p.romB())}
        </button>
      </div>
    </Show>
  );
}
