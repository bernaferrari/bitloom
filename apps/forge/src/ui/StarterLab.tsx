import { ProcessorExamples } from "./ProcessorExamples";
import { useSyncExternalStore } from "react";
import { tx } from "../i18n";
import { setUserInput } from "../state/inputInteraction";
import { editor, engine } from "../state/editor";
import { useStore } from "../state/store";
import { levelById } from "../game/levels";
import { startLevel } from "./LevelPanel";
import { repairCopy } from "./repairCopy";
import { makeChipNow } from "../state/chipLoop";
import { useT } from "./useT";
import { I } from "./icons";

const task = {
  en: "Light up Carry",
  pt: "Acenda o Vai-um",
  hi: "कैरी जलाएँ",
  fr: "Allumez la retenue",
  "zh-TW": "點亮進位",
  "zh-CN": "点亮进位",
};
const hint = {
  en: "Which switches need to be on to make two?",
  pt: "Alterne A e B no circuito. Qual combinação dá dois?",
  hi: "कैनवास पर A और B बदलें। किस जोड़ी का योग दो है?",
  fr: "Basculez A et B. Quelle combinaison donne deux ?",
  "zh-TW": "切換 A 和 B。哪個組合的和是二？",
  "zh-CN": "切换 A 和 B。哪个组合的和是二？",
};
const solved = {
  en: "Carry is on!",
  pt: "Vai-um aceso!",
  hi: "कैरी जल गया!",
  fr: "Retenue allumée !",
  "zh-TW": "進位亮了！",
  "zh-CN": "进位亮了！",
};
const explanation = {
  en: "Two is 10 in binary. AND carries the 1 and XOR leaves 0 in Sum.",
  pt: "Dois em binário é 10. A porta AND gera o Vai-um e a XOR deixa 0 na Soma.",
  hi: "बाइनरी में दो 10 है। AND से कैरी 1 मिलता है और XOR से योग 0।",
  fr: "Deux s’écrit 10 en binaire. AND donne la retenue 1 et XOR la somme 0.",
  "zh-TW": "二的二進位表示為 10。AND 產生進位 1，XOR 的和為 0。",
  "zh-CN": "二的二进制表示为 10。AND 产生进位 1，XOR 的和为 0。",
};

const inspect = {
  en: "Select AND to look inside the gate.",
  pt: "Selecione AND para ver a porta por dentro.",
  hi: "AND गेट के अंदर देखने के लिए उसे चुनें।",
  fr: "Sélectionnez AND pour voir l’intérieur de la porte.",
  "zh-TW": "選取 AND 查看內部。",
  "zh-CN": "选择 AND 查看内部。",
};
const play = {
  en: "Try a wiring puzzle",
  pt: "Desafio de conexão",
  hi: "तार जोड़ने की पहेली",
  fr: "Défi de câblage",
  "zh-TW": "挑戰接線",
  "zh-CN": "挑战接线",
};

export function StarterLab() {
  const t=useT();
  const locale = useStore(editor, (s) => s.locale);
  const view = useStore(editor, (s) => s.view);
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
  const done = a + b === 2 && bits === "10";
  return (
    <section className="cs-starter-lab" data-done={done} aria-live="polite">
      <h2>
        {done ? <I.check size={18} /> : <I.sparkle size={18} />}
        {tx(done ? solved : task, locale)}
      </h2>
      <p>{tx(done ? explanation : hint, locale)}</p>
      <output>
        {a} + {b} {bits === (a + b).toString(2).padStart(2, "0") ? "=" : "→"}{" "}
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
      <button type="button" data-make-chip="" onClick={()=>{
        editor.set({selection:parts.filter(p=>p.kind==="xor"||p.kind==="and").map(p=>p.id)});
        makeChipNow();
      }}><I.chip size={16}/>{t("inspector.makeChip")}</button>
      <button
        type="button"
        data-repair-entry=""
        onClick={() =>
          editor.set({ screen: "repair", repairRun: undefined, machineMode: undefined })
        }
      >
        <I.route size={16} />
        {repairCopy(locale).title}
      </button>
      <ProcessorExamples compact/>
      {!done && (view === "3d" || view === "iso") && <p>{tx(inspect, locale)}</p>}
      {done && (
        <button type="button" onClick={() => startLevel(levelById("wire")!)}>
          {tx(play, locale)}
          <I.arrowRight size={16} />
        </button>
      )}
    </section>
  );
}
