import { For } from "solid-js";
import { resultRowScoreLabel } from "./assessmentPanelCopy";
import { humanizeDomain, shortResultId } from "./assessmentPanelModel";
import { examRowTitle, examScoreClassList } from "./assessmentResultViewModel";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

export function AssessmentResultRows(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  return (
    <For each={props.results}>
      {(r) => {
        const it = props.items.find((q) => q.id === r.id);
        const dom = it ? humanizeDomain(it.domainId, locale()) : "";
        const short = shortResultId(r.id);
        return (
          <div class="flex justify-between gap-2 font-mono text-[12px]" data-exam-row={r.id}>
            <span class="min-w-0 truncate" title={r.id}>
              {examRowTitle(dom, short)}
            </span>
            <span classList={examScoreClassList(r.ok)}>
              {resultRowScoreLabel(r.ok, r.score, locale())}
            </span>
          </div>
        );
      }}
    </For>
  );
}
