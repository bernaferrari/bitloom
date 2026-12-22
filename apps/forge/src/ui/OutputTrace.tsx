import { usePartPreview } from "../canvas/partPreview";
import { useMemo, useState, useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { LIBRARY, partGeom, partName } from "../model/library";
import type { Part } from "../model/types";
import { gateEquation, observedPinValue, signalDisplay } from "../render/signalPresentation";
import { followPin } from "../canvas/reveal";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { closestChange, outputCases, traceOutput } from "./traceLogic";
import { signalInspectorText, signalRuleKey } from "./signalInspectorCopy";
import { usePartText } from "./useT";
import { I } from "./icons";
import "./outputTrace.css";

const title = {
  en: "Why this value?",
  pt: "Por que esse valor?",
  hi: "यह मान क्यों?",
  fr: "Pourquoi cette valeur ?",
  "zh-CN": "为什么是这个值？",
  "zh-TW": "為什麼是這個值？",
};
const restore = {
  en: "Restore inputs",
  pt: "Restaurar entradas",
  hi: "इनपुट बहाल करें",
  fr: "Rétablir les entrées",
  "zh-CN": "还原输入",
  "zh-TW": "還原輸入",
};
const open = {
  en: "No wire reaches this input. Drag a wire from an output pin to this light.",
  pt: "Entrada sem fio. Arraste um fio de uma saída até esta luz.",
  hi: "इनपुट जुड़ा नहीं है। आउटपुट पिन से यहाँ तार खींचें।",
  fr: "Entrée déconnectée. Reliez une sortie à cette entrée.",
  "zh-CN": "从输出端拖线连接此输入。",
  "zh-TW": "從輸出端拖線連接此輸入。",
};
const tryIt = {
  en: "Try",
  pt: "Testar",
  hi: "आज़माएँ",
  fr: "Essayer",
  "zh-CN": "尝试",
  "zh-TW": "試試",
};
export function OutputTrace({ output }: { output: Part }) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const pt = usePartText();
  const preview = usePartPreview();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const choice =
    output.kind === "mux"
      ? engine.value(engine.netAt(output.id, "s", "in"), Number(output.props.sel ?? 1))
      : null;
  const selectedInput = choice && !choice.u ? choice.v : undefined;
  const trace = useMemo(
    () => traceOutput(project.circuits[active]!, output.id, selectedInput),
    [project, active, output.id, selectedInput],
  );
  const data = useMemo(
    () =>
      active === project.main &&
      (output.kind === "probe" || output.kind === "led") &&
      trace?.wires.length
        ? outputCases(project, output.id)
        : null,
    [project, active, output.id, trace],
  );
  const [trial, setTrial] = useState<{
    data: typeof data;
    before: number[];
    after: number[];
  } | null>(null);
  if (!trace) return null;
  const bits = data?.inputs.map((p) => engine.getInput(p.id)) ?? [];
  const value = engine.value(
    engine.netAt(output.id, "i", "in"),
    Number(output.props.bits ?? (output.kind === "probe" ? 4 : 1)),
  );
  const name = (p: Part) =>
    p.label ||
    (p.kind === "chip" ? partName(p, project) : pt.name(p.kind, LIBRARY[p.kind]?.name ?? p.kind));
  const inputName = (p: Part, i: number) => p.label || name(p) + " " + (i + 1);
  const goal =
    data && !value.u && !engine.busy && !data.inputs.some((p) => engine.inputIsDriven(p.id))
      ? closestChange(data, bits, value.v)
      : null;
  const undo =
    trial && trial.data === data && trial.after.every((v, i) => bits[i] === v)
      ? trial.before
      : null;
  const set = (next: number[]) =>
    data?.inputs.forEach((p, i) => {
      if (bits[i] !== next[i]) engine.setInput(p.id, next[i]!);
    });
  return (
    <section data-output-trace="">
      <h4 tabIndex={-1}>
        <I.route size={16} />
        {tx(title, locale)}
      </h4>
      {!trace.wires.length && <p>{tx(open, locale)}</p>}
      {selectedInput !== undefined && (
        <p>
          S = {selectedInput} → D{selectedInput}
        </p>
      )}
      {trace.sources.slice(0, 8).map(({ part, pin: source }) => {
        const pins = partGeom(part, project).pins;
        const inputs = pins.filter((p) => p.dir === "in");
        const pin = pins.find((p) => p.id === source);
        if (!pin) return null;
        const read = (p: typeof pin) => {
          const v = observedPinValue(engine, part.id, p);
          return signalDisplay(v.v, v.u, p.width,v).text;
        };
        const dest = trace.wires.find(
          (w) => w.from.part === part.id && w.from.pin === source && w.to.part === output.id,
        )?.to;
        const port =
          dest && output.kind !== "led" && output.kind !== "probe"
            ? partGeom(output, project).pins.find((p) => p.id === dest.pin)
            : undefined;
        const rule = signalRuleKey(part.kind, inputs.length);
        const equation =
          rule && gateEquation(part.kind, inputs.map(read), read(pin), part.props.negate);
        function follow() {
          followPin(part, source);
          requestAnimationFrame(() =>
            document.querySelector<HTMLElement>("[data-output-trace] h4")?.focus(),
          );
        }
        return (
          <div key={JSON.stringify([part.id, source])}>
            <button type="button" {...preview(part)} onClick={follow}>
              <span>
                {port && <b>{port.label || port.id}</b>}
                {name(part)}
                {part.kind === "chip" && "." + (pin.label || source)}
              </span>
              <code aria-live="polite">{equation || read(pin)}</code>
              <I.chevron size={14} />
            </button>
            {rule && !Number(part.props.negate) && <p>{signalInspectorText(locale, rule)}</p>}
          </div>
        );
      })}
      {data && goal && !undo ? (
        <button
          type="button"
          onClick={() => {
            setTrial({ data, before: bits, after: goal });
            set(goal);
          }}
        >
          {tx(tryIt, locale)}{" "}
          {data.inputs
            .flatMap((p, i) => (bits[i] === goal[i] ? [] : [inputName(p, i) + " = " + goal[i]]))
            .join(", ")}{" "}
          → {name(output)} = {1 - value.v}
        </button>
      ) : undo ? (
        <button
          type="button"
          onClick={() => {
            set(undo);
            setTrial(null);
          }}
        >
          <I.undo size={15} />
          {tx(restore, locale)}
        </button>
      ) : null}
    </section>
  );
}
