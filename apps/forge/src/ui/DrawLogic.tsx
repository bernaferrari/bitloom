import { useState } from "react";
import type { Locale } from "../i18n";
import { challengeLevel, encodeShare, rememberChallenge, shareUrl } from "../state/share";
import { loadProject } from "../state/editor";
import { uid } from "../state/store";
import { buildLevelProject } from "../game/runner";
import { repairCopy } from "./repairCopy";
import { machineText } from "./machineText";
import { I } from "./icons";
import "./drawLogic.css";

const copy = {
  en: [
    "Draw a target",
    "Tap each output bit to set the light for that pair of inputs. Then build a circuit that matches all four cases.",
  ],
  pt: [
    "Desenhe a saída",
    "Toque nos bits para escolher quando a luz acende. Monte um circuito que funcione nos quatro casos.",
  ],
  hi: [
    "आउटपुट बनाएँ",
    "हर इनपुट जोड़ी के लिए आउटपुट बिट चुनें। फिर चारों स्थितियों में काम करने वाला सर्किट बनाएँ।",
  ],
  fr: [
    "Dessiner la sortie",
    "Touchez chaque bit pour décider quand la lampe doit s’allumer. Construisez le circuit qui satisfait les quatre cas.",
  ],
  "zh-CN": ["绘制目标", "点击输出位，设置每种输入对应的灯光状态。搭建满足全部四种情况的电路。"],
  "zh-TW": ["繪製目標", "點選輸出位元，設定每種輸入對應的燈光狀態。搭建符合全部四種情況的電路。"],
} as const;

export function drawnChallenge(bits: number[], name: string) {
  const goal = {
    inputs: [
      { label: "A", bits: 1 },
      { label: "B", bits: 1 },
    ],
    outputs: [{ label: "Y", bits: 1 }],
    rows: bits.map((b) => [b]),
  };
  const project = buildLevelProject(challengeLevel(goal, name), { gap: 22 });
  delete project.levelId;
  project.id = uid("p_");
  return { project, goal };
}
export function DrawLogic({ locale }: { locale: Locale }) {
  const [bits, setBits] = useState([0, 1, 1, 0]);
  const [active, setActive] = useState(false);
  const [url, setUrl] = useState("");
  const [title, help] = copy[locale];
  const text = machineText(locale),
    share = repairCopy(locale);
  function build() {
    const { project, goal } = drawnChallenge(bits, text.challenge + " · " + bits.join(""));
    rememberChallenge(project.id, goal);
    loadProject(project);
  }
  async function send() {
    const body = await encodeShare({
      kind: "challenge",
      ...drawnChallenge(bits, text.challenge + " · " + bits.join("")),
    });
    const link = shareUrl(body);
    try {
      await navigator.clipboard.writeText(link);
      setUrl(share.copied);
    } catch {
      setUrl(link);
    }
  }
  const y = (bit: number) => (bit ? 9 : 35);
  return (
    <section data-draw-logic="">
      <button type="button" aria-expanded={active} onClick={() => setActive(!active)}>
        <I.waves />
        {title}
        <I.chevronDown />
      </button>
      {active && (
        <>
          <p>{help}</p>
          <div data-bits="">
            {bits.map((v, i) => (
              <span key={i}>
                {i >> 1}
                {i & 1}
              </span>
            ))}
          </div>
          <svg viewBox="0 0 240 44" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={"M0 " + y(bits[0]!) + bits.map((b, i) => "V" + y(b) + "H" + (i + 1) * 60).join("")}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <div data-bits="">
            {bits.map((v, i) => (
              <button
                type="button"
                key={i}
                aria-label={"A " + (i >> 1) + ", B " + (i & 1) + ", Y " + v}
                aria-pressed={!!v}
                onClick={() => {
                  setBits(bits.map((b, j) => (j === i ? 1 - b : b)));
                  setUrl("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <div data-actions="">
            <button type="button" onClick={build}>
              {text.build}
              <I.arrowRight />
            </button>
            {location.protocol !== "file:" && (
              <button type="button" onClick={send}>
                <I.share />
                {url === share.copied ? url : share.share}
              </button>
            )}
          </div>
          {url && url !== share.copied && (
            <input
              readOnly
              aria-label={share.copy}
              value={url}
              onFocus={(e) => e.target.select()}
            />
          )}
        </>
      )}
    </section>
  );
}
