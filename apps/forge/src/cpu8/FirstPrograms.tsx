import type { Locale } from "../i18n";
import { programUi } from "./programCopy";
import "./firstPrograms.css";

const explain = {
  en: [
    "IN stores the number in R0. Which register should OUT send? Step through the code to check.",
    "R0 and R1 hold the inputs. Pick the operation that should put their sum in R2.",
    "After subtracting 1, jump to loop if R0 is still nonzero. BEQ jumps on zero. BNE jumps on any other value.",
    "Choose an instruction below or type one in the editor. End with HALT().",
  ],
  pt: [
    "IN guarda o número em R0. Qual registrador OUT deve enviar? Avance passo a passo para ver.",
    "R0 e R1 guardam as entradas. Escolha a operação que coloca a soma em R2.",
    "Após subtrair 1, volte a loop se R0 não for zero. BEQ salta no zero. BNE salta nos outros valores.",
    "Escolha uma instrução abaixo ou digite no editor. Termine com HALT().",
  ],
  fr: [
    "IN stocke le nombre dans R0. Quel registre OUT doit-il envoyer ? Avance pas à pas pour vérifier.",
    "R0 et R1 contiennent les entrées. Choisis l’opération qui met leur somme dans R2.",
    "Après avoir retiré 1, retourne à loop si R0 est non nul. BEQ saute sur zéro et BNE sur les autres valeurs.",
    "Choisis une instruction ci-dessous ou écris-la dans l’éditeur. Termine par HALT().",
  ],
  hi: [
    "IN नंबर को R0 में रखता है। OUT किस रजिस्टर को भेजे? एक-एक कदम चलाकर देखो।",
    "R0 और R1 में इनपुट हैं। वह क्रिया चुनो जो उनका जोड़ R2 में रखे।",
    "1 घटाने के बाद R0 शून्य न हो तो loop पर जाओ। BEQ शून्य पर और BNE बाकी मानों पर जाता है।",
    "नीचे एक निर्देश चुनो या एडिटर में लिखो। अंत में HALT() लगाओ।",
  ],
  "zh-CN": [
    "IN 将数字存入 R0。OUT 应发送哪个寄存器？单步运行来检查。",
    "R0 和 R1 保存输入。选择把它们的和存入 R2 的操作。",
    "减 1 后，如果 R0 还不是零，就跳到 loop。BEQ 在为零时跳转，BNE 在非零时跳转。",
    "从下方选择指令或在编辑器里输入。用 HALT() 结束。",
  ],
  "zh-TW": [
    "IN 將數字存入 R0。OUT 應傳送哪個暫存器？單步執行來檢查。",
    "R0 和 R1 儲存輸入。選擇把它們的和存入 R2 的操作。",
    "減 1 後，如果 R0 還不是零，就跳到 loop。BEQ 在為零時跳轉，BNE 在非零時跳轉。",
    "從下方選擇指令或在編輯器裡輸入。用 HALT() 結束。",
  ],
} as const;

const examples: Record<string, { idea: number; line: number; code: string; choices: string[] }> = {
  echo: {
    idea: 0,
    line: 2,
    code: "IN(R0)\nOUT(R1)\nHALT()",
    choices: ["OUT(R0)", "OUT(R1)", "OUT(R2)", "OUT(R3)"],
  },
  add2: {
    idea: 1,
    line: 3,
    code: "IN(R0)\nIN(R1)\nSUB(R0, R1, R2)\nOUT(R2)\nHALT()",
    choices: ["AND", "SUB", "ADD", "OR"].map((op) => op + "(R0, R1, R2)"),
  },
  countdown: {
    idea: 2,
    line: 4,
    code: "IN(R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBEQ(R0, loop)\nHALT()",
    choices: ["BEQ(R0, loop)", "BNE(R0, loop)"],
  },
};

export function firstDraft(id: string, locale: Locale, saved: string | null) {
  // Replace only untouched, comment-only defaults from earlier releases.
  const old = programUi(locale, "starter");
  if (saved !== null && saved !== old) return saved;
  return examples[id]?.code ?? old;
}
export function FirstPrograms({
  id,
  locale,
  source,
  change,
  empty,
}: {
  id: string;
  locale: Locale;
  source: string;
  change: (s: string) => void;
  empty: boolean;
}) {
  if (empty) return <p data-first-empty="">{explain[locale][3]}</p>;
  const example = examples[id];
  if (!example) return null;
  const choices = example.choices.map((label) => {
    const lines = example.code.split("\n");
    lines[example.line - 1] = label;
    return { label, code: lines.join("\n") };
  });
  if (!choices.some((v) => v.code === source)) return null;
  return (
    <section data-first-program="">
      <p>{explain[locale][example.idea]}</p>
      <div>
        <small>{programUi(locale, "line", { n: example.line })}</small>
        {choices.map(({ label, code }) => (
          <button
            key={label}
            type="button"
            onClick={() => change(code)}
            aria-pressed={code === source}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
