import { useState } from "react";
import { programUi } from "../cpu8/programCopy";
import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import {
  asStudio,
  drumScore,
  effects,
  packSteps,
  runBeat,
  type BeatResult,
} from "../game/beatProgram";
import { steps, on, type Mix } from "../game/logicLoops";
import { loopCopy } from "./loopCopy";
import { machineText } from "./machineText";
import { I } from "./icons";
import { useLoopPlayer } from "./useLoopPlayer";
import "./beatCode.css";

const copy = {
  en: [
    "Your beat in code",
    "Pass through",
    "Flip the hi-hat",
    "Echo",
    "Delay",
    "Each OUT plays one step. Add the drum values together to play them at once. Zero is a rest.",
    "Change a number in LDI, then run the program. IN reads the next step from Studio.",
    "Run & listen",
    "Send to Studio",
    "End with HALT() within 192 instructions.",
    "Only 16 steps are available to read.",
    "Write exactly 16 steps with OUT.",
    "Give OUT a value from 0 to 7.",
    "Check the CPU wiring.",
    "Remix",
    "Original",
    "Line",
    "Draft",
    "No saved draft yet.",
  ],
  pt: [
    "Sua batida em código",
    "Repetir",
    "Inverter chimbal",
    "Eco",
    "Atraso",
    "Cada OUT toca um passo. Some os valores para tocar vários instrumentos juntos. Zero é uma pausa.",
    "Troque um número em LDI e rode o programa. IN lê o próximo passo do estúdio.",
    "Rodar e ouvir",
    "Enviar ao estúdio",
    "Termine com HALT() em até 192 instruções.",
    "Só há 16 passos para ler.",
    "Escreva 16 passos com OUT.",
    "Use valores de 0 a 7 em OUT.",
    "Verifique as conexões da CPU.",
    "Remix",
    "Original",
    "Linha",
    "Rascunho",
    "Ainda não há rascunho.",
  ],
  fr: [
    "Ton rythme en code",
    "Rejouer",
    "Inverser le charleston",
    "Écho",
    "Retard",
    "Chaque OUT joue un pas. Additionne les valeurs pour jouer plusieurs sons. Zéro marque un silence.",
    "Change un nombre dans LDI puis lance le programme. IN lit le pas suivant du studio.",
    "Lancer et écouter",
    "Envoyer au studio",
    "Termine par HALT() en 192 instructions maximum.",
    "Il y a 16 pas à lire.",
    "Écris 16 pas avec OUT.",
    "Utilise une valeur de 0 à 7 dans OUT.",
    "Vérifie le câblage du processeur.",
    "Remix",
    "Original",
    "Ligne",
    "Brouillon",
    "Aucun brouillon.",
  ],
  hi: [
    "तुम्हारी ताल का कोड",
    "दोहराओ",
    "हाई-हैट पलटो",
    "गूँज",
    "देरी",
    "हर OUT एक कदम बजाता है। साथ बजाने के लिए ड्रम के अंक जोड़ो। शून्य पर आवाज़ नहीं होगी।",
    "LDI का अंक बदलकर चलाओ। IN स्टूडियो का अगला कदम पढ़ता है।",
    "चलाकर सुनो",
    "स्टूडियो भेजो",
    "192 निर्देशों में HALT() तक पहुँचो।",
    "पढ़ने के लिए 16 कदम हैं।",
    "OUT से 16 कदम लिखो।",
    "OUT को 0 से 7 तक का अंक दो।",
    "CPU की वायरिंग जाँचो।",
    "रीमिक्स",
    "मूल",
    "पंक्ति",
    "ड्राफ़्ट",
    "कोई ड्राफ़्ट नहीं।",
  ],
  "zh-CN": [
    "节奏代码",
    "直通",
    "反转踩镲",
    "回声",
    "延时",
    "每个 OUT 播放一步。将数字相加即可同时敲击多种鼓，0 表示休止。",
    "修改 LDI 中的数字并运行。IN 从工作室读取下一步。",
    "运行并试听",
    "发送到工作室",
    "在 192 条指令内执行 HALT()。",
    "只能读取 16 步。",
    "用 OUT 输出 16 步。",
    "OUT 的值必须在 0 到 7 之间。",
    "检查 CPU 连线。",
    "混音",
    "原版",
    "行",
    "草稿",
    "尚无草稿。",
  ],
  "zh-TW": [
    "節奏程式碼",
    "直通",
    "反轉踩鈸",
    "回聲",
    "延遲",
    "每個 OUT 播放一步。將數字相加即可同時敲擊多種鼓，0 表示休止。",
    "修改 LDI 中的數字並執行。IN 從工作室讀取下一步。",
    "執行並試聽",
    "傳送到工作室",
    "在 192 條指令內執行 HALT()。",
    "只能讀取 16 步。",
    "用 OUT 輸出 16 步。",
    "OUT 的值必須在 0 到 7 之間。",
    "檢查 CPU 接線。",
    "混音",
    "原版",
    "行",
    "草稿",
    "尚無草稿。",
  ],
} as const;
const draftKey = "logigood:beat-source:v1";
function readDraft() {
  try {
    return localStorage.getItem(draftKey)?.slice(0, 8192) ?? "";
  } catch {
    return "";
  }
}

export function BeatCode({
  locale,
  cpu,
  masks,
  bpm,
  send,
  download,
}: {
  locale: Locale;
  cpu?: Project;
  masks: number[];
  bpm: number;
  send: (mix: Mix) => void;
  download: (masks: number[], bpm: number) => void;
}) {
  const w = copy[locale],
    l = loopCopy(locale),
    t = machineText(locale);
  const [draft, setDraft] = useState(readDraft);
  const [preset, setPreset] = useState(draft ? 5 : 0);
  const [mine, setMine] = useState(!!cpu);
  const [mix, setMix] = useState(true);
  const [result, setResult] = useState<BeatResult>();
  const source = preset === 5 ? draft : preset === 0 ? drumScore(masks) : effects[preset - 1]!;
  const output = mix && result?.ok ? result.masks : masks;
  const notes = packSteps(output);
  const player = useLoopPlayer(output, bpm);
  function reset() {
    if (player.playing) player.toggle();
    setResult(undefined);
    setMix(true);
  }
  function run() {
    const next = runBeat(source, masks, mine ? cpu : undefined);
    setResult(next);
    setMix(true);
    if (next.ok !== player.playing) player.toggle();
  }
  const line = player.beat >= 0 && mix && result?.ok ? result.lines[player.beat] : undefined;
  const failure = result && !result.ok ? result : undefined;
  return (
    <div data-beat-code="">
      <p>{w[5]}</p>
      <div data-mixer="">
        <div data-transport="">
          <button
            type="button"
            data-listen=""
            aria-pressed={player.playing}
            onClick={player.toggle}
          >
            {player.playing ? <I.pause /> : <I.play />}
            {player.playing ? l[6] : l[5]}
          </button>
          <div>
            <button type="button" aria-pressed={!mix || !result?.ok} onClick={() => setMix(false)}>
              {w[15]}
            </button>
            <button
              type="button"
              disabled={!result?.ok}
              aria-pressed={mix && !!result?.ok}
              onClick={() => setMix(true)}
            >
              {w[14]}
            </button>
          </div>
          <span>{bpm} BPM</span>
        </div>
        {player.error && <span role="alert">{l[17]}</span>}
        <div data-beat-grid="">
          {output.map((mask, k) => (
            <div data-voice={k} key={k}>
              <b>
                {l[2 + k]} · {1 << k}
              </b>
              <div
                data-pads=""
                role="img"
                aria-label={l[2 + k] + " " + steps.map((i) => on(mask, i)).join("")}
              >
                {steps.map((i) => (
                  <i key={i} data-on={!!on(mask, i)} data-now={i === player.beat} />
                ))}
              </div>
            </div>
          ))}
          <div>
            <b>OUT</b>
            <div data-pads="">
              {notes.map((n, i) => (
                <small data-current={i === player.beat} key={i}>
                  {n}
                </small>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div data-beat-workbench="">
        <div>
          <select
            value={preset}
            aria-label="Mini-Beta"
            onChange={(e) => {
              reset();
              setPreset(Number(e.target.value));
            }}
          >
            {w.slice(0, 5).map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
            {draft !== "" || preset === 5 ? <option value={5}>{w[17]}</option> : null}
          </select>
          <textarea
            value={source}
            aria-label={programUi(locale, "code")}
            autoCapitalize="off"
            spellCheck={false}
            maxLength={8192}
            onChange={(e) => {
              reset();
              setPreset(5);
              setDraft(e.target.value);
              try {
                localStorage.setItem(draftKey, e.target.value);
              } catch {
                /* session only */
              }
            }}
          />
        </div>
        <div>
          <b>Mini-Beta · {mine ? t.yourChip : t.builtIn}</b>
          <p>{w[6]}</p>
          {cpu && (
            <label>
              <input
                type="checkbox"
                checked={mine}
                onChange={(e) => {
                  reset();
                  setMine(e.target.checked);
                }}
              />
              {t.yourChip}
            </label>
          )}
          <button type="button" data-loop-next="" onClick={run}>
            <I.play />
            {w[7]}
          </button>
          {failure && (
            <p role="alert">
              {failure.reason !== "syntax" &&
                w[
                  ({ halt: 9, inputs: 10, count: 11, range: 12, cpu: 13 } as const)[failure.reason]
                ]}{" "}
              {failure.detail}
            </p>
          )}
          {result?.ok && (
            <>
              <div data-beat-readout="">
                {result.cycles} {programUi(locale, "instructions")} · {w[16]} {line ?? "–"}
              </div>
              <button type="button" onClick={() => send(asStudio(result.masks, bpm))}>
                {w[8]}
                <I.arrowRight />
              </button>
              <button type="button" onClick={() => download(result.masks, bpm)}>
                <I.download />
                {l[23]}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
