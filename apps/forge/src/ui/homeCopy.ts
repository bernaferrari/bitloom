import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  new: ["New circuit", "Novo circuito", "Nouveau circuit", "नया सर्किट", "新增電路", "新建电路"],
  resume: [
    "Resume circuit",
    "Retomar circuito",
    "Reprendre le circuit",
    "सर्किट जारी रखें",
    "繼續電路",
    "继续电路",
  ],
  resumeNamed: [
    "Resume {name}",
    "Retomar {name}",
    "Reprendre {name}",
    "{name} जारी रखें",
    "繼續 {name}",
    "继续 {name}",
  ],
  learn: [
    "Learn with your first pixel",
    "Aprenda com seu primeiro pixel",
    "Apprendre avec un premier pixel",
    "अपने पहले पिक्सेल से सीखें",
    "從第一個像素開始學習",
    "从第一个像素开始学习",
  ],
  continueLearning: [
    "Continue learning",
    "Continuar aprendendo",
    "Continuer à apprendre",
    "सीखना जारी रखें",
    "繼續學習",
    "继续学习",
  ],
  more: [
    "More ways to explore",
    "Mais formas de explorar",
    "D’autres façons d’explorer",
    "खोजने के और तरीके",
    "更多探索方式",
    "更多探索方式",
  ],
  program: [
    "Program the CPU",
    "Programe a CPU",
    "Programmer le CPU",
    "CPU प्रोग्राम करें",
    "編寫 CPU 程式",
    "编写 CPU 程序",
  ],
  revisit: [
    "Revisit your first pixel",
    "Revisite seu primeiro pixel",
    "Revoir son premier pixel",
    "अपना पहला पिक्सेल फिर देखें",
    "重溫你的第一個像素",
    "重温你的第一个像素",
  ],
  parts: ["{n} parts", "{n} componentes", "{n} composants", "{n} पुर्ज़े", "{n} 個元件", "{n} 个元件"],
  onePart: ["1 part", "1 componente", "1 composant", "1 पुर्ज़ा", "1 個元件", "1 个元件"],
  justNow: ["just now", "agora mesmo", "à l’instant", "अभी", "剛剛", "刚刚"],
  minutesAgo: [
    "{n} min ago",
    "há {n} min",
    "il y a {n} min",
    "{n} मिनट पहले",
    "{n} 分鐘前",
    "{n} 分钟前",
  ],
  hoursAgo: ["{n} h ago", "há {n} h", "il y a {n} h", "{n} घंटे पहले", "{n} 小時前", "{n} 小时前"],
} satisfies Record<string, Translations>;

const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export function homeText(
  locale: Locale,
  key: keyof typeof copy,
  vars?: Record<string, string | number>,
) {
  let text = copy[key][locales.indexOf(locale)]!;
  if (vars)
    for (const [name, value] of Object.entries(vars))
      text = text.replaceAll(`{${name}}`, String(value));
  return text;
}
