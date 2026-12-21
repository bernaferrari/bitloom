import { useMemo, type ReactNode } from "react";
import type { Level } from "../../game/levels";
import { translate, type Locale } from "../../i18n";
import {
  earnedLayout,
  earnedLesson,
  usesEarnedLayout,
  type EarnedLesson,
} from "../../model/earnedLayout";
import type { Project } from "../../model/types";
import { commit, editor, requestFit } from "../../state/editor";
import { I } from "../icons";
import { cancelPlacing } from "./placing";
import { sfx } from "../sound";

const action = {
  en: "Start with my chips",
  pt: "Usar meus chips",
  fr: "Utiliser mes puces",
  hi: "अपनी चिप से शुरू करो",
  "zh-CN": "用我的芯片开始",
  "zh-TW": "用我的晶片開始",
};
const task: Record<EarnedLesson, Record<Locale, string>> = {
  half: {
    en: "Which output is the carry when A = B = 1?",
    pt: "Qual saída é o vai-um quando A = B = 1?",
    fr: "Quelle sortie donne la retenue si A = B = 1 ?",
    hi: "A = B = 1 पर कैरी किस आउटपुट पर है?",
    "zh-CN": "A = B = 1 时，哪个输出是进位？",
    "zh-TW": "A = B = 1 時，哪個輸出是進位？",
  },
  full: {
    en: "Pass the first sum on. Combine both carries.",
    pt: "Passe a primeira soma adiante. Una os dois vai-uns.",
    fr: "Transmets la somme et réunis les deux retenues.",
    hi: "पहला योग आगे भेजो और दोनों कैरी जोड़ो।",
    "zh-CN": "传递第一个和，再合并两次进位。",
    "zh-TW": "傳遞第一個和，再合併兩次進位。",
  },
  adder4: {
    en: "Wire Cout to the next Cin, then the last Cout to C. Try 15 + 1.",
    pt: "Ligue Cout ao próximo Cin e o último Cout a C. Teste 15 + 1.",
    fr: "Relie Cout au Cin suivant et le dernier Cout à C. Essaie 15 + 1.",
    hi: "Cout को अगले Cin से, आखिरी Cout को C से जोड़ो। 15 + 1 आज़माओ।",
    "zh-CN": "将 Cout 接到下一个 Cin，最后的 Cout 接到 C。试试 15 + 1。",
    "zh-TW": "將 Cout 接到下一個 Cin，最後的 Cout 接到 C。試試 15 + 1。",
  },
  mux: {
    en: "Which AND should open when S = 0?",
    pt: "Qual AND deve abrir quando S = 0?",
    fr: "Quelle porte AND doit s’ouvrir si S = 0 ?",
    hi: "S = 0 पर कौन सा AND खुलना चाहिए?",
    "zh-CN": "S = 0 时，哪个 AND 应该导通？",
    "zh-TW": "S = 0 時，哪個 AND 應該導通？",
  },
  dec2: {
    en: "Give each AND a different pair of decoder outputs.",
    pt: "Ligue cada AND a um par diferente de saídas dos decodificadores.",
    fr: "Relie chaque AND à une paire de sorties différente.",
    hi: "हर AND को डिकोडर आउटपुट की अलग जोड़ी दो।",
    "zh-CN": "为每个 AND 连接不同的译码器输出组合。",
    "zh-TW": "為每個 AND 連接不同的解碼器輸出組合。",
  },
  flipflop: {
    en: "Enable the first latch while CLK is low, then the second.",
    pt: "Ative o primeiro latch com CLK baixo e depois o segundo.",
    fr: "Active le premier verrou quand CLK vaut 0, puis le second.",
    hi: "CLK कम हो तो पहला लैच चालू करो, फिर दूसरा।",
    "zh-CN": "CLK 为低时使能第一个锁存器，再使能第二个。",
    "zh-TW": "CLK 為低時啟用第一個閂鎖器，再啟用第二個。",
  },
  reg1: {
    en: "When LD = 0, which input keeps the old value?",
    pt: "Quando LD = 0, qual entrada mantém o valor anterior?",
    fr: "Si LD = 0, quelle entrée conserve l’ancienne valeur ?",
    hi: "LD = 0 पर कौन सा इनपुट पुराना मान रखता है?",
    "zh-CN": "LD = 0 时，哪个输入能保持旧值？",
    "zh-TW": "LD = 0 時，哪個輸入能保留舊值？",
  },
};

export function EarnedLayout({
  level,
  locale,
  project,
  children,
}: {
  level: Level;
  locale: Locale;
  project: Project;
  children: ReactNode;
}) {
  const layout = useMemo(() => earnedLayout(level, project), [level, project]);
  if (!earnedLesson(level.id)) return children;
  if (usesEarnedLayout(project.circuits[project.main]!)) {
    return (
      <p data-earned-task="" role="status">
        {task[level.id][locale]}
      </p>
    );
  }
  if (!layout) return children;
  function assemble() {
    const current = editor.get();
    if (!layout || current.project !== project || current.active !== project.main) return;
    commit(() => layout, { selection: [] });
    if (editor.get().project === project) return;
    cancelPlacing();
    requestFit();
    sfx("drop");
  }
  return (
    <button type="button" data-earned-layout={level.id} onClick={assemble}>
      <I.chip size={17} aria-hidden />
      <span>
        {action[locale]} <small>· {translate(locale, "level.assisted")}</small>
      </span>
    </button>
  );
}
