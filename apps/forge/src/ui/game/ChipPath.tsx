import { tx, type Locale } from "../../i18n";
import { levelById, type Level } from "../../game/levels";
import { missionCode } from "../../game/machineCampaign";
import { cpuPath } from "../../game/cpuPath";
import { I } from "../icons";
import "./chipPath.css";

const copy = {
  en: [
    "Build these chips first or start from scratch",
    "Par counts basic logic gates. Adders, selectors and comparators are free.",
  ],
  pt: [
    "Monte estes chips antes ou comece do zero",
    "A meta conta portas lógicas básicas. Somadores, seletores e comparadores não contam.",
  ],
  fr: [
    "Construis ces puces ou pars de zéro",
    "L’objectif compte les portes logiques de base. Additionneurs, sélecteurs et comparateurs sont gratuits.",
  ],
  hi: [
    "पहले ये चिप बनाओ या शून्य से शुरू करो",
    "लक्ष्य में केवल बुनियादी गेट गिने जाते हैं। ऐडर, सिलेक्टर और कंपेरेटर नहीं।",
  ],
  "zh-CN": ["先制作这些芯片，或从头搭建", "目标只计算基本逻辑门。加法器、选择器和比较器不计入。"],
  "zh-TW": ["先製作這些晶片，或從頭搭建", "目標只計算基本邏輯閘。加法器、選擇器和比較器不計入。"],
} as const;

const chainText = {
  en: "Keep your wiring as you upgrade",
  pt: "Reaproveite os fios a cada etapa",
  fr: "Conserve ton câblage à chaque étape",
  hi: "हर अगले चरण में अपनी वायरिंग रखो",
  "zh-CN": "逐步升级，保留原来的连线",
  "zh-TW": "逐步升級，保留原來的接線",
};
export function ChipPath({
  level,
  locale,
  ready,
  build,
}: {
  level: Level;
  locale: Locale;
  ready: (id: string) => boolean;
  build: (part: Level) => void;
}) {
  if (level.id === "alu8") return <p data-par-note="">{copy[locale][1]}</p>;
  const missing = level.chips.filter((id) => !ready(id) && !!levelById(id)?.unlock);
  const chain = cpuPath(level, ready);
  if (!missing.length && !chain.length) return null;
  return (
    <div data-prereqs="">
      {chain.length > 0 && (
        <div data-cpu-path="">
          <p>{chainText[locale]}</p>
          {chain.map((part) => (
            <button type="button" key={part.id} data-upgrade={part.id} onClick={() => build(part)}>
              <I.layers size={15} />
              {tx(part.title, locale)} <span>{missionCode(part.id)}</span>
              <I.arrowRight size={14} />
            </button>
          ))}
        </div>
      )}
      {missing.length > 0 && <p>{copy[locale][0]}</p>}
      {missing.map((id) => {
        const part = levelById(id)!;
        return (
          <button key={id} type="button" onClick={() => build(part)} title={tx(part.title, locale)}>
            <I.chip size={15} />
            {part.unlock!.name} <span>{missionCode(id)}</span>
            <I.arrowRight size={14} />
          </button>
        );
      })}
    </div>
  );
}
