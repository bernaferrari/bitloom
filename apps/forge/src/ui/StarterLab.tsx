import { EXAMPLES } from "../game/examples";
import { openRV, openWorkspaceExample } from "../state/starter";
import { ProcessorExamples } from "./ProcessorExamples";
import { useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { setUserInput } from "../state/inputInteraction";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { LEVELS, levelById } from "../game/levels";
import { levelText } from "./game/levelCopy";
import { startLevel } from "../state/startLevel";
import { repairCopy } from "./repairCopy";
import { makeChipNow } from "../state/chipLoop";
import { useT } from "./useT";
import { I } from "./icons";

const chaser = EXAMPLES.find((example) => example.id === "scanner")!;
const play = {
  en: "Try a wiring puzzle",
  pt: "Desafio de conexão",
  hi: "तार जोड़ने की पहेली",
  fr: "Défi de câblage",
  "zh-TW": "挑戰接線",
  "zh-CN": "挑战接线",
};

export function StarterLab() {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const parts = useStore(editor, (s) => s.project.circuits[s.project.main]!.parts);
  const inputs = parts.filter((part) => part.kind === "switch");
  const a = useSyncExternalStore(engine.subscribe, () => engine.getInput(inputs[0]!.id));
  const b = useSyncExternalStore(engine.subscribe, () => engine.getInput(inputs[1]!.id));
  const [sum, carry] = parts.filter((part) => part.kind === "led");
  const bits = useSyncExternalStore(engine.subscribe, () =>
    [carry!, sum!]
      .map((part) => {
        const value = engine.value(engine.netAt(part.id, "i", "in"), 1);
        return value.u ? "X" : String(value.v);
      })
      .join(""),
  );
  const result = Number("0b" + bits);
  return (
    <section className="cs-starter-lab">
      <output>
        {a} + {b} {result === a + b ? "=" : "→"} {Number.isNaN(result) ? "?" : result}{" "}
        <b>
          {bits}
          <sub>2</sub>
        </b>
      </output>
      <div data-input-bits="">
        {inputs.map((input, index) => {
          const value = index ? b : a;
          return (
            <button
              key={input.id}
              type="button"
              role="switch"
              aria-label={input.label}
              aria-checked={!!value}
              onClick={() => setUserInput(input.id, value ? 0 : 1)}
            >
              {input.label}
              <span aria-hidden="true">{value}</span>
            </button>
          );
        })}
      </div>
      <div data-bit-weights="">
        {[carry!, sum!].map((light, index) => (
          <button
            type="button"
            key={light.id}
            onClick={() => editor.set({ selection: [light.id] })}
          >
            <span>
              {light.label} × {2 - index}
            </span>
            <b data-on={bits[index] === "1"}>{bits[index]}</b>
          </button>
        ))}
      </div>
      <button
        type="button"
        data-make-chip=""
        onClick={() => {
          editor.set({
            selection: parts.filter((p) => p.kind === "xor" || p.kind === "and").map((p) => p.id),
          });
          makeChipNow();
        }}
      >
        <I.chip size={16} />
        {t("inspector.makeChip")}
      </button>
      <button type="button" data-start-game="" onClick={() => startLevel(levelById("wire")!)}>
        <span>
          <b>{levelText(locale, "startGame")}</b>
          <small>{levelText(locale, "startGameSub", { n: LEVELS.length })}</small>
        </span>
        <I.arrowRight size={16} aria-hidden="true" />
      </button>
      <ProcessorExamples>
        <button type="button" onClick={() => openRV("rvdebug")}>
          Debug a RISC-V CPU
          <I.arrowRight size={15} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => openWorkspaceExample(chaser)}>
          {tx(chaser.name, locale)}
          <I.arrowRight size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.set({ screen: "repair", repairRun: undefined, machineMode: undefined })
          }
        >
          {repairCopy(locale).title}
          <I.arrowRight size={15} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => startLevel(levelById("wire")!)}>
          {tx(play, locale)}
          <I.arrowRight size={15} aria-hidden="true" />
        </button>
      </ProcessorExamples>
    </section>
  );
}
