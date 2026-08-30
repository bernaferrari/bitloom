import { uiText as t } from "../lib/i18n";
import { labCoachFlagAttr } from "./labCoachAluIoView";
import { bumpNpcPc, bumpNpcTgt, npcForceTakenStatus, npcModeLabel } from "./labCoachNpcRfModel";
import { hexWord, npcSeqAddr, takenBit } from "./labCoachNpcShlModel";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";

export function LabCoachNpcView(p: LabCoachNpcRfPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.npcSnap()!;
  return (
    <div class="text-[12px]" data-npc-coach data-npc-taken={labCoachFlagAttr(snap().taken)}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-npc-next>
          {t("coach.npc.next", localeId())} {hexWord(snap().next)}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-npc-mode>
          {p.faceLiving(npcModeLabel(snap().taken))}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-npc-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-npc-vals>
        <span class="cs-chip cs-chip--xs" data-npc-pc>
          {t("coach.npc.pc", localeId())} {hexWord(snap().pc)}
        </span>
        <span class="cs-chip cs-chip--xs" data-npc-tgt>
          {t("coach.npc.tgt", localeId())} {hexWord(snap().tgt)}
        </span>
        <span class="cs-chip cs-chip--xs" data-npc-seq>
          PC+4 {npcSeqAddr(snap().pc)}
        </span>
      </div>
      <p class="mb-1 opacity-80" data-npc-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-npc-taken
        onClick={() => p.setNpcTaken((v) => !v)}
      >
        TAKEN={takenBit(p.npcTaken())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-npc-bump-pc
        onClick={() => p.setNpcPc(bumpNpcPc)}
      >
        {t("coach.pcPlus4", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-npc-bump-tgt
        onClick={() => p.setNpcTgt(bumpNpcTgt)}
      >
        {t("coach.tgtPlus", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-npc-take-demo
        onClick={() => {
          p.setNpcTaken(true);
          p.status(npcForceTakenStatus());
        }}
      >
        {t("coach.forceTaken", localeId())}
      </button>
    </div>
  );
}
