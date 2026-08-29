import { t, type LocaleId } from "../lib/i18n";
import { quizPromptCopy } from "../lib/quizCopy";
import { humanizeDomain } from "./assessmentPanelModel";
import { itemProgressLabel } from "./assessmentPanelCopy";

export function AssessmentQuestionView(props: {
  locale: LocaleId;
  index: number;
  total: number;
  item:
    | { domainId: string; prompt: string; id?: string | undefined; bankId?: string | undefined }
    | undefined;
  answer: string;
  onAnswer: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <div class="mt-3 text-[12px] text-muted-foreground">
        {itemProgressLabel(
          props.index + 1,
          props.total,
          props.item ? humanizeDomain(props.item.domainId, props.locale) : "",
          props.locale,
        )}
      </div>
      <div class="mt-2 rounded-xl border border-border/70 bg-background/40 p-2.5 text-[12px] leading-relaxed">
        {props.item
          ? quizPromptCopy(
              {
                prompt: props.item.prompt,
                ...(props.item.id ? { id: props.item.id } : {}),
                ...(props.item.bankId ? { bankId: props.item.bankId } : {}),
              },
              props.locale,
            )
          : ""}
      </div>
      <textarea
        class="cs-code-editor mt-2 min-h-[7rem] w-full"
        rows={5}
        placeholder={t("quiz.reasoning", props.locale)}
        value={props.answer}
        onInput={(e) => props.onAnswer(e.currentTarget.value)}
      />
      <button
        type="button"
        class="cs-btn mt-2 w-full"
        onClick={props.onSubmit}
        disabled={!props.answer.trim()}
      >
        {t("quiz.submit", props.locale)}
      </button>
    </>
  );
}
