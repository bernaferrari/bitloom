import { useMemo, useState } from "react";
import { showDatapath, useDatapathChoice } from "../canvas/pathFocus";
import {
  compatibleSources,
  connections,
  pinKey,
  pinTitle,
  replaceInput,
} from "../game/mipsWorkbench";
import { checkDatapath, explainMismatch } from "../game/checkDatapath";
import { samePin } from "../model/connection";
import type { Project, PinRef } from "../model/types";
import { commit, editor, undo } from "../state/editor";
import { uid, useStore } from "../state/store";
import { I } from "./icons";
import { useLabText } from "./labText";
import "./datapath.css";

const signals = [
  ["fetch", "Read instruction", "Program memory", I.code],
  ["alu", "Calculate", "Arithmetic logic unit", I.plus],
  ["memory", "Read or store", "Data memory", I.layers],
  ["write", "Save the result", "Registers", I.chip],
  ["branch", "Choose what runs next", "Program counter", I.route],
  ["clock", "Time each step", "Clock", I.step],
] as const;

export function DatapathExplorer() {
  const { t } = useLabText();
  const project = useStore(editor, (s) => s.project);
  const focus = useDatapathChoice();

  const inputs = useMemo(() => connections(project), [project]);
  const first = inputs.find((x) => x.changed);
  const key = focus.startsWith("input/") ? focus.slice(6) : undefined;
  const active =
    inputs.find((x) => pinKey(x.expected.to) === key) ??
    first ??
    inputs.find((x) => pinKey(x.expected.to) === "bank.WD")!;
  const open = !!key;
  const setFocus = (id: string) => {
    showDatapath(id);
  };
  return (
    <div data-cpu-map="" className="scroll">
      {open ? (
        <>
          <h2>{t("Connections")}</h2>
          <p>
            {t("Choose an input, then connect a matching signal. Each edit restarts the CPU.")}
          </p>
        </>
      ) : (
        <>
          <h2>{t("Inside the CPU")}</h2>
          <p>{t("Choose a task to see which parts do the work.")}</p>
          <nav aria-label={t("Explore CPU")}>
            {signals.map(([id, title, detail, Icon]) => (
              <button
                type="button"
                key={id}
                aria-pressed={focus === id}
                onClick={() => setFocus(focus === id ? "instruction" : id)}
              >
                <Icon size={17} />
                <span>
                  {t(title)}
                  <small>{t(detail)}</small>
                </span>
              </button>
            ))}
          </nav>
        </>
      )}
      <div data-wiring-tools="">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            if (open) setFocus("instruction");
            else {
              showDatapath("input/" + pinKey(active.expected.to));
            }
          }}
        >
          <I.wire size={16} />
          {t(open ? "Done editing" : "Edit connections")}
          <I.chevronDown size={14} />
        </button>
        {open ? (
          <InputEditor
            key={pinKey(active.expected.to)}
            project={project}
            inputs={inputs}
            active={active}
          />
        ) : first ? (
          <button
            type="button"
            data-change=""
            onClick={() => setFocus("input/" + pinKey(first.expected.to))}
          >
            {t(first.current ? "Changed source" : "Missing connection")} ·{" "}
            {pinTitle(project, first.expected.to)}
          </button>
        ) : (
          <p>{t("Change where a value comes from or disconnect a wire.")}</p>
        )}
      </div>
    </div>
  );
}

type Inputs = ReturnType<typeof connections>;
export function InputEditor({
  onEdit,
  project,
  inputs,
  active,
}: {
  project: Project;
  inputs: Inputs;
  active: Inputs[number];
  onEdit?: (project: Project) => void;
}) {
  const { t, data } = useLabText();
  const { current, expected, changed, canRestore } = active;
  const to = expected.to;
  const sources = useMemo(() => compatibleSources(project, to), [project, to]);
  const [draft, setDraft] = useState<{ project: Project; source: PinRef }>();
  const from = draft?.project === project ? draft.source : current?.from;
  const [edited, setEdited] = useState<Project>();
  const result = useMemo(
    () => (!onEdit && (edited === project || changed) ? checkDatapath(project) : null),
    [project, edited, changed, onEdit],
  );
  function apply(source: PinRef | null) {
    const state = editor.get();
    if (state.project !== project || state.active !== project.main) return;
    const last = state.past.at(-1)?.circuits[project.main]?.wires.find((w) => samePin(w.to, to));
    const next = replaceInput(project, to, source, uid("w_"), last);
    if (next === project.circuits[project.main]) return;
    showDatapath("input/" + pinKey(to));
    commit(() => next);
    setDraft(undefined);
    setEdited(editor.get().project);
    onEdit?.(editor.get().project);
  }
  return (
    <div data-input-edit="">
      <div>{t("Receiving input")}</div>
      <select
        aria-label={t("Receiving input")}
        value={pinKey(to)}
        onChange={(e) => showDatapath("input/" + e.target.value)}
      >
        {inputs.map((item) => (
          <option key={pinKey(item.expected.to)} value={pinKey(item.expected.to)}>
            {item.changed ? "• " : ""}
            {pinTitle(project, item.expected.to)}
          </option>
        ))}
      </select>
      <div>{t("Signal source")}</div>
      <select
        aria-label={t("Signal source")}
        value={from ? pinKey(from) : ""}
        onChange={(e) => {
          const source = sources.find((s) => pinKey(s) === e.target.value);
          if (source) setDraft({ project, source });
        }}
      >
        {!current && (
          <option value="" disabled>
            {t("Disconnected")}
          </option>
        )}
        {sources.map((pin) => (
          <option key={pinKey(pin)} value={pinKey(pin)}>
            {pinTitle(project, pin)}
          </option>
        ))}
      </select>
      {from && (!current || !samePin(from, current.from)) ? (
        <button type="button" data-connect="" onClick={() => apply(from)}>
          {t("Connect")}
        </button>
      ) : (
        current && (
          <button type="button" onClick={() => apply(null)}>
            {t("Disconnect wire")}
          </button>
        )
      )}
      {changed && (
        <>
          <p>
            {t("Original source")}
            <br />
            <b>{pinTitle(project, expected.from)}</b>
          </p>
          {canRestore ? (
            <button type="button" data-connect="" onClick={() => apply(expected.from)}>
              {t("Restore connection")}
            </button>
          ) : (
            <p>{t("Check that both parts and their pins still exist.")}</p>
          )}
        </>
      )}
      {result && (
        <p aria-live="polite" data-failed={!!result.error}>
          {result.error
            ? t("Cycle {n}", { n: result.cycle }) + " · " + data(explainMismatch(result.error))
            : t("Matches Mini MIPS through cycle {n}.", { n: result.cycle })}
        </p>
      )}
      {edited === project && (
        <button
          type="button"
          onClick={() => {
            undo();
            onEdit?.(editor.get().project);
          }}
        >
          {t("Undo change")}
        </button>
      )}
    </div>
  );
}
