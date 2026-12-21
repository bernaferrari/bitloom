import { creditLabel } from "../LabTools";
import { readRoute, routes } from "../../game/buildProjects";
import { buildCopy } from "../buildCopy";
import { vaultCopy } from "../Vault";
import { EarnedChip } from "./EarnedChip";
import type { CaseResult } from "../../game/runner";
import { probeCopy } from "../bitArtCopy";
import { ops } from "../../game/bitArt";
import { returnPath } from "../../state/machineLesson";
import { useStore } from "../../state/store";
import { boardLabel, gateBoard } from "../boardText";
import { readScore } from "../../state/pixelScores";
import { openingBoard, firstGateBoard } from "../../game/pixelRun";
import { useMemo } from "react";
import { tx, type Locale } from "../../i18n";
import { levelById, type Level } from "../../game/levels";
import { chapters, completedLevels } from "../../game/machineCampaign";
import { editor } from "../../state/editor";
import {
  machineTitle,
  openMachine,
  updateConsole,
} from "../../state/consoleSession";
import { machineText } from "../machineText";
import { I } from "../icons";
import "./machineWin.css";

const boards = chapters.flatMap((chapter) => chapter.levels);

const payoff = {
  wire: {
    en: "Your wire now connects the power switch to the screen. Try turning your console off and on.",
    pt: "Seu fio agora liga o botão de energia à tela. Experimente desligar e ligar o console.",
    fr: "Ton fil relie maintenant le bouton Marche à l’écran. Éteins puis rallume ta console.",
    hi: "अब तुम्हारा तार पावर स्विच को स्क्रीन से जोड़ता है। कंसोल बंद करके फिर चालू करो।",
    "zh-TW": "你的導線已接通電源鍵與螢幕。試著把遊戲機關掉再打開。",
    "zh-CN": "你的导线已连接电源键和屏幕。试着把游戏机关掉再打开。",
  },
  not: {
    en: "Your NOT chip runs the A button in Pixel Run. Press A to flip between 0 and 1.",
    pt: "Seu chip NOT controla o botão A em Pixel Run. Aperte A para alternar entre 0 e 1.",
    fr: "Ta puce NOT commande le bouton A dans Pixel Run. Appuie sur A pour basculer entre 0 et 1.",
    hi: "Pixel Run में अब तुम्हारी NOT चिप A बटन चलाती है। 0 और 1 बदलने के लिए A दबाओ।",
    "zh-TW":
      "你的 NOT 晶片現在控制 Pixel Run 的 A 鍵。按 A 在 0 和 1 之間切換。",
    "zh-CN":
      "你的 NOT 芯片现在控制 Pixel Run 的 A 键。按 A 在 0 和 1 之间切换。",
  },
  half: {
    en: "The calculator now uses your adder. Try 1 + 1 on your console.",
    pt: "A calculadora agora usa seu somador. Teste 1 + 1 no console.",
    fr: "La calculatrice utilise ton additionneur. Essaie 1 + 1 sur ta console.",
    hi: "कैलकुलेटर में अब तुम्हारा ऐडर लगा है। कंसोल पर 1 + 1 करके देखो।",
    "zh-TW": "計算機已換上你的加法器。回到遊戲機試試 1 + 1。",
    "zh-CN": "计算器已换上你的加法器。回到游戏机试试 1 + 1。",
  },
  minibeta: {
    en: "Your CPU can now play Pixel Run. Run the example on your circuit. Each OUT sends a move.",
    pt: "Sua CPU já pode jogar Pixel Run. Abra o laboratório de assembly e envie movimentos com OUT.",
    fr: "Ton processeur peut jouer à Pixel Run. Ouvre l’atelier assembleur et envoie des mouvements avec OUT.",
    hi: "तुम्हारा CPU अब Pixel Run खेल सकता है। असेंबली लैब खोलकर OUT से चालें भेजो।",
    "zh-TW":
      "你的 CPU 現在能玩 Pixel Run。打開組合語言實驗室，用 OUT 傳送動作。",
    "zh-CN":
      "你的 CPU 现在能玩 Pixel Run。打开汇编语言实验室，用 OUT 发送动作。",
  },
  clock: {
    en: "Step through your circuit one clock cycle at a time on the test bench.",
    pt: "Veja seu circuito na bancada de testes, um ciclo de relógio por vez.",
    fr: "Observe ton circuit cycle par cycle sur le banc de test.",
    hi: "परीक्षण में अपने सर्किट को एक बार में एक क्लॉक चक्र चलाकर देखो।",
    "zh-TW": "到測試台逐個時脈週期檢查你的電路。",
    "zh-CN": "到测试台逐个时钟周期检查你的电路。",
  },
  test: {
    en: "Your circuit is on the test bench. Step through its inputs and check each output.",
    pt: "Seu circuito está na bancada de testes. Percorra as entradas e confira cada saída.",
    fr: "Ton circuit est sur le banc de test. Parcours les entrées et vérifie chaque sortie.",
    hi: "तुम्हारा सर्किट परीक्षण के लिए तैयार है। इनपुट बदलकर हर आउटपुट जाँचो।",
    "zh-TW": "你的電路已放上測試台。依次切換輸入，檢查每個輸出。",
    "zh-CN": "你的电路已放上测试台。依次切换输入，检查每个输出。",
  },
};

interface Props {
  first?: boolean;
  cases?: CaseResult[];
  level: Level;
  locale: Locale;
  start: (level: Level, machine: boolean, parents?: string[]) => void;
}

export function MachineWin({ level, locale, start, cases, first }: Props) {
  const t = machineText(locale);
  const route = readRoute();
  const guided = route && routes[route].includes(level.id);
  const parents = useStore(returnPath, (s) => s.ids);
  const next = useMemo(() => {
    if (guided && !parents.length) return undefined;
    if (parents.length) return levelById(parents.at(-1));
    const done = completedLevels();
    const i = boards.indexOf(level.id);
    return levelById(
      [...boards.slice(i + 1), ...boards.slice(0, i)].find(
        (id) => !done.has(id),
      ),
    );
  }, [level.id, parents, guided]);
  const inverter = level.id === "not";
  const suggested = inverter ? openingBoard(readScore(), true) : 0;
  const artwork = ops.some((id) => id === level.id);
  const processor = level.id === "minibeta";
  const feature = !guided && (level.id === "and" || inverter || processor);
  const game = level.id === "not" || level.id === "minibeta";
  const key =
    level.id === "wire" ||
    level.id === "not" ||
    level.id === "half" ||
    level.id === "minibeta"
      ? level.id
      : level.cpu
        ? "clock"
        : "test";
  const open = () => {
    updateConsole({ last: level.id, powered: true });
    editor.set({
      screen: "machine",
      machineMode: processor
        ? "code"
        : artwork
          ? "art"
          : game
            ? "play"
            : "test",
      placing: null,
      cartridge: undefined,
    });
  };
  return (
    <div data-machine-win="">
      {level.unlock && (
        <EarnedChip locale={locale} level={level} cases={cases} />
      )}
      <p>
        {!level.unlock && <I.chip size={17} aria-hidden />}
        <span>
          {first && (
            <strong data-lab-earned="">+1 ◆ {creditLabel(locale)} · </strong>
          )}
          {level.id === "and3"
            ? vaultCopy[locale][2]
            : level.id === "and"
              ? probeCopy[locale][2]
              : tx(payoff[key], locale)}{" "}
          {inverter && suggested === firstGateBoard && gateBoard[locale]}
        </span>
      </p>
      {feature && (
        <button
          type="button"
          className="btn primary lv-next cs-goal-next"
          data-modal-autofocus
          onClick={open}
        >
          <I.play size={15} aria-hidden />
          {processor
            ? "Mini-Beta → Pixel Run"
            : t.play + " " + (inverter ? "Pixel Run" : "Bit Art")}{" "}
          {inverter && (
            <span aria-hidden="true">
              · {boardLabel[locale]} {suggested + 1}
            </span>
          )}
        </button>
      )}
      {next ? (
        <button
          type="button"
          className={feature ? "btn" : "btn primary lv-next cs-goal-next"}
          data-modal-autofocus={!feature || undefined}
          onClick={() => start(next, true, parents.slice(0, -1))}
        >
          <span>
            {t.next} · {tx(next.title, locale)}
          </span>
          <I.arrowRight size={16} aria-hidden />
        </button>
      ) : guided ? (
        <button
          type="button"
          data-modal-autofocus
          className="btn primary lv-next cs-goal-next"
          onClick={openMachine}
        >
          {buildCopy(locale)[0]} <I.arrowRight size={16} />
        </button>
      ) : (
        <b>{t.finish}</b>
      )}
      {(!guided || next) && (
        <div>
          <button
            type="button"
            className={next || feature ? "btn" : "btn primary"}
            onClick={openMachine}
            data-modal-autofocus={next || feature ? undefined : true}
          >
            {machineTitle[locale]}
          </button>
          {level.id !== "wire" && !feature && (
            <button type="button" className="btn" onClick={open}>
              {artwork ? (
                <>
                  <I.layers size={14} />
                  {t.play} Bit Art
                </>
              ) : game ? (
                <>
                  <I.play size={13} aria-hidden />
                  {t.play} Pixel Run
                </>
              ) : (
                <>
                  <I.waves size={15} aria-hidden />
                  {t.test}
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
