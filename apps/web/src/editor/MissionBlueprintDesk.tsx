import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { notTipForMission } from "../lib/notTip";
import { blueprintCopy, blueprintKeyPhrases } from "../lib/blueprintCopy";
import { modelBlueprintAnswer, type Mission } from "../lib/missions";
import { dispatchMissionSupport, staticResultLabel } from "./missionPanelModel";
import { MissionBlueprintPrompt } from "./MissionBlueprintPrompt";
import { MissionBlueprintTip } from "./MissionBlueprintTip";

export function MissionBlueprintDesk(props: {
  locale: LocaleId;
  mission: Mission;
  answer: string;
  result: { ok: boolean; hits: string[]; score: number } | null;
  onAnswerChange: (next: string) => void;
  onSubmit: () => void;
}) {
  const locale = () => props.locale;
  const bp = () => blueprintCopy(props.mission.id, locale(), props.mission.blueprint);
  const tip = () => notTipForMission(props.mission.id, locale());
  return (
    <div
      class="mb-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-2.5"
      data-blueprint-desk
    >
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/90">
        {t("mission.blueprintDesk", locale())}
      </div>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-blueprint-help>
        {t("mission.blueprintHelp", locale())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-blueprint-support-faq
        onClick={() => dispatchMissionSupport("testStructure")}
      >
        {t("mission.blueprintSupport", locale())}
      </button>
      <MissionBlueprintPrompt locale={locale()} prompt={bp().prompt} hint={bp().hint} />
      <MissionBlueprintTip locale={locale()} missionId={props.mission.id} tip={tip()} />
      <textarea
        class="mt-2 min-h-[120px] w-full rounded-lg border border-border/70 bg-background/60 p-2 font-mono text-[12px]"
        data-blueprint-answer
        value={props.answer}
        onInput={(e) => props.onAnswerChange(e.currentTarget.value)}
        placeholder={t("mission.teachingNotesPh", locale())}
      />
      <Button
        class="mt-2 w-full"
        size="sm"
        data-blueprint-model
        variant="soft"
        onClick={() => {
          const desk = props.mission.blueprint;
          if (!desk) return;
          const phrases = blueprintKeyPhrases(props.mission.id, locale(), desk.keyPhrases);
          props.onAnswerChange(modelBlueprintAnswer(desk, { locale: locale(), phrases }));
        }}
      >
        {t("mission.fillNotes", locale())}
      </Button>
      <Button class="mt-2 w-full" size="sm" data-blueprint-submit onClick={() => props.onSubmit()}>
        {t("mission.submitStatic", locale())}
      </Button>
      <Show when={props.result}>
        <p
          class="mt-2 text-[12px]"
          classList={{
            "text-emerald-300": !!props.result?.ok,
            "text-rose-300": !props.result?.ok,
          }}
        >
          {staticResultLabel(!!props.result?.ok, props.result?.score ?? 0, locale())}
        </p>
      </Show>
    </div>
  );
}
