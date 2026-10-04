import { For, Show } from "solid-js";
import { ARCHITECTURE_PATHS, type ArchitecturePathId } from "../lib/campaignPaths";
import { glossaryEntryCopy } from "../lib/glossary";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { pathCopy } from "../lib/pathCopy";

export type PathHandoffProps = {
  visible: boolean;
  locale: LocaleId;
  examPassed: boolean;
  onOpenSupport: () => void;
  onTakeExam: () => void;
  onChoosePath: (pathId: ArchitecturePathId) => void;
};

export function PathHandoff(props: PathHandoffProps) {
  return (
    <Show when={props.visible}>
      <div
        class="mb-2 rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-2"
        data-path-handoff
      >
        <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
          {t("path.archHeader", props.locale)}
        </div>
        <p class="mt-0.5 text-xs text-muted-foreground">
          {t("exam.certDonePath", props.locale)}{" "}
          {props.examPassed
            ? t("exam.badgeOnFile", props.locale)
            : t("exam.boostHint", props.locale)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-path-handoff-support-faq
          onClick={props.onOpenSupport}
        >
          {t("path.handoffSupport", props.locale)}
        </button>
        <div class="mt-2 flex flex-col gap-1">
          <Show when={!props.examPassed}>
            <button
              type="button"
              class="cs-btn cs-btn--sm w-full"
              data-optional-exam
              onClick={props.onTakeExam}
            >
              {t("exam.takeGate1", props.locale)}
            </button>
          </Show>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-path-continue
            data-path-pick="logic_only"
            onClick={() => props.onChoosePath("logic_only")}
          >
            {t("cta.continueBooleanRec", props.locale)}
          </button>
          <For each={ARCHITECTURE_PATHS}>
            {(path) => (
              <button
                type="button"
                class="rounded-md border border-border/60 bg-black/20 px-2 py-1.5 text-left text-xs hover:bg-accent"
                data-path-pick={path.id}
                onClick={() => props.onChoosePath(path.id)}
              >
                <span class="font-600">{pathCopy(path.id, props.locale, path).title}</span>
                <span
                  class="mt-0.5 block text-xs text-muted-foreground"
                  data-path-hardness={path.hardness}
                  aria-label={t("path.hardnessAria", props.locale).replace(
                    "{n}",
                    String(path.hardness),
                  )}
                >
                  {pathCopy(path.id, props.locale, path).short || path.short} ·{" "}
                  <span aria-hidden="true">★{path.hardness}</span>
                </span>
              </button>
            )}
          </For>
        </div>
      </div>
    </Show>
  );
}

export type GlossaryTerm = { term: string; def: string; example: string };

export type MissionGlossaryProps = {
  locale: LocaleId;
  terms: readonly GlossaryTerm[];
  focused: GlossaryTerm | null;
  onOpenSupport: () => void;
  onToggleTerm: (term: GlossaryTerm) => void;
};

export function MissionGlossary(props: MissionGlossaryProps) {
  return (
    <Show when={props.terms.length > 0}>
      <div
        class="mb-2 rounded-lg border border-info/25 bg-info/5 px-2.5 py-2"
        data-glossary-card
      >
        <div class="text-xs font-700 uppercase tracking-wide text-accent/90">
          {t("rail.labGlossary", props.locale)}
        </div>
        <p class="mt-1 text-xs leading-snug text-foreground" data-glossary-tip>
          {t("glossary.tip", props.locale)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-glossary-tip-support-faq
          onClick={props.onOpenSupport}
        >
          {t("glossary.tipSupport", props.locale)}
        </button>
        <div class="mt-1.5 flex flex-wrap gap-1" data-glossary>
          <For each={props.terms}>
            {(term) => (
              <button
                type="button"
                class="cursor-help rounded-full border border-info/30 bg-info/10 px-2 py-0.5 text-xs text-muted-foreground"
                title={glossaryEntryCopy(term.term, props.locale)?.def ?? term.def}
                data-glossary-term={term.term}
                aria-expanded={props.focused?.term === term.term}
                aria-controls="cs-glossary-example"
                onClick={() => props.onToggleTerm(term)}
              >
                {term.term}
              </button>
            )}
          </For>
        </div>
        <Show when={props.focused}>
          {(focused) => (
            <div
              id="cs-glossary-example"
              class="mt-1 rounded border border-info/25 bg-info/10 px-2 py-1.5 text-xs text-foreground"
              data-glossary-example
              role="region"
              aria-label={t("props.glossaryExample", props.locale)}
            >
              <div class="font-700 capitalize">{focused().term}</div>
              <p class="mt-0.5 opacity-90">{focused().def}</p>
              <p class="mt-1 text-muted-foreground">
                <span class="font-600">{t("glossary.exampleLabel", props.locale)}</span>{" "}
                {focused().example}
              </p>
            </div>
          )}
        </Show>
      </div>
    </Show>
  );
}
