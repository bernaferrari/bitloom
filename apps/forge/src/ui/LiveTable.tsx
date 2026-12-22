import { GateSuggestion } from "./GateSuggestion";
import { CaseScope } from "./CaseScope";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { canExplore } from "./traceLogic";
import type { Project } from "../model/types";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "./icons";
import { signalInspectorText } from "./signalInspectorCopy";
import { computeTruthTable } from "./truthTable";
import "./liveTable.css";

const explain = {
  en: "Explain",
  pt: "Explicar",
  fr: "Expliquer",
  hi: "समझाएँ",
  "zh-TW": "解釋",
  "zh-CN": "解释",
};

const tryRow = {
  en: "Choose a row to set the switches.",
  pt: "Escolha uma linha para mudar as chaves.",
  fr: "Choisissez une ligne pour régler les interrupteurs.",
  hi: "स्विच बदलने के लिए कोई पंक्ति चुनें।",
  "zh-TW": "選擇一列來設定開關。",
  "zh-CN": "选择一行来设置开关。",
};

// Keep automatic enumeration cheap. The full analysis panel handles buses and larger boards.
function smallTable(project: Project, active: string) {
  const circuit = project.circuits[active];
  if (!circuit || active !== project.main || !canExplore(project)) return null;
  let switches = 0,
    lights = 0;
  for (const part of circuit.parts) {
    if (part.kind === "switch") switches++;
    else if (part.kind === "led" || part.kind === "probe") lights++;
  }
  if (!switches || switches > 3 || !lights || lights > 2) return null;
  const data = computeTruthTable(project, active);
  return "error" in data || data.sequential ? null : data;
}

export function LiveTable({ inspecting = false }: { inspecting?: boolean }) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const [expanded, setExpanded] = useState(
    () => !globalThis.matchMedia?.("(max-width: 1099px)").matches,
  );
  const data = useMemo(() => smallTable(project, active), [project, active]);
  const readRow = () => data?.inputs.reduce((row, part) => row * 2 + engine.getInput(part.id), 0);
  const current = useSyncExternalStore(engine.subscribe, readRow);
  const choose = useCallback(
    (index: number) => {
      if (!data || editor.get().project !== project || editor.get().active !== active) return;
      const row = data.rows[index];
      if (!row) return;
      data.inputs.forEach((part, k) => {
        if (engine.getInput(part.id) !== row.ins[k]) engine.setInput(part.id, row.ins[k]!);
      });
    },
    [data, project, active],
  );
  if (!data) return null;

  const title = signalInspectorText(locale, "truthTable");
  const columns = [...data.inputs, ...data.outputs];
  const labels = columns.map(
    (part, i) => part.label || (i < data.inputs.length ? "ABC"[i] : "YZ"[i - data.inputs.length]),
  );
  return (
    <section data-live-table="" data-inspecting={inspecting || undefined} aria-label={title}>
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <I.table size={16} aria-hidden="true" />
        {title}
        <I.chevronDown size={15} aria-hidden="true" />
      </button>
      {expanded && (
        <>
          <table aria-label={title}>
            <thead>
              <tr>
                {columns.map((part, i) => (
                  <th
                    key={part.id}
                    scope="col"
                    data-output={i === data.inputs.length || undefined}
                    title={labels[i]}
                  >
                    {i < data.inputs.length ? (
                      labels[i]
                    ) : (
                      <button
                        type="button"
                        aria-label={tx(explain, locale) + " " + labels[i]}
                        onClick={() => {
                          editor.set({ selection: [part.id] });
                          requestAnimationFrame(() =>
                            document.querySelector<HTMLElement>("[data-output-trace] h4")?.focus(),
                          );
                        }}
                      >
                        {labels[i]}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map(({ ins, outs }, index) => {
                const values = [...ins, ...outs.map((o) => (o.u ? "X" : o.v))];
                return (
                  <tr key={index} data-current={index === current || undefined}>
                    {values.map((value, i) => (
                      <td
                        key={columns[i]!.id}
                        data-output={i === ins.length || undefined}
                        data-bit={value}
                      >
                        {i === 0 ? (
                          <button
                            type="button"
                            aria-current={index === current}
                            aria-label={values.map((v, k) => labels[k] + " " + v).join(", ")}
                            onClick={() => {
                              choose(index);
                              if (
                                !inspecting &&
                                globalThis.matchMedia?.("(max-width: 600px)").matches
                              )
                                setExpanded(false);
                            }}
                          >
                            {value}
                          </button>
                        ) : (
                          value
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {current !== undefined &&
            data.rows[current] &&
            data.rows.every((r) => r.outs.every((o) => !o.u && o.w === 1)) && (
              <GateSuggestion
                key={current}
                locale={locale}
                project={project}
                row={current}
                readRow={readRow}
                labels={labels.slice(data.inputs.length)}
                outputs={data.rows[current].outs.map((o) => o.v)}
              />
            )}
          {!inspecting && (
            <>
              <p>{tx(tryRow, locale)}</p>
              <CaseScope
                key={project.id}
                labels={labels}
                locale={locale}
                inputs={data.inputs.length}
                current={current ?? 0}
                choose={choose}
                rows={data.rows.map(({ ins, outs }) => [
                  ...ins,
                  ...outs.map((o) => (o.u ? ("X" as const) : o.v)),
                ])}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
