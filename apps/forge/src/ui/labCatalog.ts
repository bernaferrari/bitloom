import type { Text } from "../i18n";
import {
  openComputer,
  openCoreArray,
  openDatapath,
  openDuo,
  openGraphics,
  openJunction,
  openMips,
  openPipeline,
  openProcessor,
  openRV,
  openRVGraphics,
  openStarCatch,
} from "../state/starter";
import type { LabArtKind } from "./LabArt";

export type Lab = {
  id: string;
  art: LabArtKind;
  /** The architecture, in the short form printed on the card. */
  tag: string;
  title: Text;
  text: Text;
  open: () => void;
};

const all = (
  en: string,
  pt: string,
  fr: string,
  hi: string,
  tw: string,
  cn: string,
): Text => ({ en, pt, fr, hi, "zh-TW": tw, "zh-CN": cn });

export const LAB_GROUPS: { id: string; title: Text; sub: Text; labs: Lab[] }[] = [
  {
    id: "cpu",
    title: all("Processors", "Processadores", "Processeurs", "प्रोसेसर", "處理器", "处理器"),
    sub: all(
      "Step real programs through CPUs built from the parts on your board.",
      "Execute programas reais, passo a passo, em CPUs feitas com as peças da sua placa.",
      "Exécutez pas à pas de vrais programmes sur des CPU faits des composants de votre carte.",
      "बोर्ड के पुर्ज़ों से बने CPU पर असली प्रोग्राम कदम-दर-कदम चलाएँ।",
      "在用板上元件搭成的 CPU 上，逐步執行真正的程式。",
      "在用板上元件搭成的 CPU 上，逐步运行真正的程序。",
    ),
    labs: [
      {
        id: "mips",
        art: "loop",
        tag: "MIPS",
        title: all("Mini MIPS", "Mini MIPS", "Mini MIPS", "मिनी MIPS", "迷你 MIPS", "迷你 MIPS"),
        text: all(
          "Follow a loop that adds numbers, one instruction at a time.",
          "Acompanhe um laço que soma números, uma instrução por vez.",
          "Suivez une boucle qui additionne des nombres, une instruction à la fois.",
          "संख्याएँ जोड़ने वाले लूप को एक-एक निर्देश करके देखें।",
          "逐條指令觀察一個累加數字的迴圈。",
          "逐条指令观察一个累加数字的循环。",
        ),
        open: openMips,
      },
      {
        id: "datapath",
        art: "datapath",
        tag: "MIPS datapath",
        title: all("Rewire the CPU", "Refaça as conexões da CPU", "Recâbler le processeur", "CPU की वायरिंग बदलें", "重新連接 CPU", "重新连接 CPU"),
        text: all(
          "Change one connection and see where the result goes wrong.",
          "Mude uma conexão e veja onde o resultado dá errado.",
          "Changez une connexion et voyez où le résultat devient faux.",
          "एक कनेक्शन बदलें और देखें कि नतीजा कहाँ बिगड़ता है।",
          "改動一條連線，看看結果從哪裡開始出錯。",
          "改动一条连线，看看结果从哪里开始出错。",
        ),
        open: openDatapath,
      },
      {
        id: "pipeline",
        art: "stages",
        tag: "MIPS",
        title: all("Five-stage pipeline", "Pipeline de cinco estágios", "Pipeline à cinq étages", "पाँच चरणों की पाइपलाइन", "五級管線", "五级流水线"),
        text: all(
          "See five instructions overlap, wait and pass results forward.",
          "Veja cinco instruções se sobreporem, esperarem e adiantarem resultados.",
          "Voyez cinq instructions se chevaucher, attendre et se transmettre leurs résultats.",
          "पाँच निर्देशों को साथ चलते, रुकते और नतीजे आगे भेजते देखें।",
          "觀察五條指令如何重疊、等待，並提前傳遞結果。",
          "观察五条指令如何重叠、等待，并提前传递结果。",
        ),
        open: openPipeline,
      },
      {
        id: "riscv",
        art: "cache",
        tag: "RV32I",
        title: all("RISC-V caches", "Caches RISC-V", "Caches RISC-V", "RISC-V कैश", "RISC-V 快取", "RISC-V 缓存"),
        text: all(
          "Resize the caches and count the cycles each miss costs.",
          "Mude o tamanho das caches e conte os ciclos que cada falta custa.",
          "Redimensionnez les caches et comptez les cycles perdus à chaque défaut.",
          "कैश का आकार बदलें और गिनें कि हर मिस में कितने साइकल लगते हैं।",
          "調整快取大小，計算每次未命中要花多少週期。",
          "调整缓存大小，计算每次未命中要花多少周期。",
        ),
        open: () => openRV(),
      },
      {
        id: "rvdebug",
        art: "bug",
        tag: "RV32I",
        title: all("Debug a RISC-V CPU", "Depure uma CPU RISC-V", "Déboguer un CPU RISC-V", "RISC-V CPU डीबग करें", "為 RISC-V CPU 除錯", "调试 RISC-V CPU"),
        text: all(
          "Forwarding is switched off. Trace the first wrong value to its cause.",
          "O adiantamento está desligado. Rastreie o primeiro valor errado até a causa.",
          "Le renvoi est désactivé. Remontez de la première valeur fausse à sa cause.",
          "फ़ॉरवर्डिंग बंद है। पहले ग़लत मान से उसकी वजह तक पहुँचें।",
          "前遞已關閉。從第一個錯誤的值追查到原因。",
          "前递已关闭。从第一个错误的值追查到原因。",
        ),
        open: () => openRV("rvdebug"),
      },
      {
        id: "processor",
        art: "chip",
        tag: "Mini-Beta",
        title: all("Mini-Beta CPU", "CPU Mini-Beta", "CPU Mini-Beta", "Mini-Beta CPU", "Mini-Beta CPU", "Mini-Beta CPU"),
        text: all(
          "Open the 8-bit CPU that the puzzles build toward.",
          "Abra a CPU de 8 bits que os desafios levam você a construir.",
          "Ouvrez le CPU 8 bits que les défis vous amènent à construire.",
          "वह 8-बिट CPU खोलें जिसकी ओर पहेलियाँ ले जाती हैं।",
          "打開關卡最終要搭建的 8 位元 CPU。",
          "打开关卡最终要搭建的 8 位 CPU。",
        ),
        open: openProcessor,
      },
    ],
  },
  {
    id: "parallel",
    title: all("Many cores and states", "Vários núcleos e estados", "Plusieurs cœurs et états", "कई कोर और अवस्थाएँ", "多核心與狀態", "多核心与状态"),
    sub: all(
      "Machines where timing and order decide the answer.",
      "Máquinas em que o tempo e a ordem decidem a resposta.",
      "Des machines où le moment et l’ordre décident du résultat.",
      "ऐसी मशीनें जहाँ समय और क्रम से नतीजा तय होता है।",
      "在這些機器裡，時機與順序決定答案。",
      "在这些机器里，时机与顺序决定答案。",
    ),
    labs: [
      {
        id: "duo",
        art: "duo",
        tag: "RV32I × 2",
        title: all("Shared memory", "Memória compartilhada", "Mémoire partagée", "साझा मेमोरी", "共享記憶體", "共享内存"),
        text: all(
          "Two cores update one counter. Find out how an addition gets lost.",
          "Dois núcleos atualizam um contador. Descubra como uma soma se perde.",
          "Deux cœurs modifient un compteur. Découvrez comment une addition se perd.",
          "दो कोर एक ही काउंटर बदलते हैं। जानें कि एक जोड़ कैसे खो जाता है।",
          "兩個核心更新同一個計數器。找出一次加法是怎麼遺失的。",
          "两个核心更新同一个计数器。找出一次加法是怎么丢失的。",
        ),
        open: openDuo,
      },
      {
        id: "cores",
        art: "cores",
        tag: "CPU × 8",
        title: all("Eight cores, one fault", "Oito núcleos, uma falha", "Huit cœurs, une erreur", "आठ कोर, एक गड़बड़ी", "八個核心，一個錯誤", "八个核心，一个错误"),
        text: all(
          "One bit of memory was flipped. Find the first core output that differs.",
          "Um bit da memória foi invertido. Ache a primeira saída diferente.",
          "Un bit de mémoire a été inversé. Trouvez la première sortie différente.",
          "मेमोरी का एक बिट पलट गया है। पहला अलग आउटपुट खोजें।",
          "記憶體中有一個位元被翻轉。找出第一個不同的輸出。",
          "内存中有一个位被翻转。找出第一个不同的输出。",
        ),
        open: () => openCoreArray(8),
      },
      {
        id: "junction",
        art: "states",
        tag: "FSM",
        title: all("20-state junction", "Cruzamento de 20 estados", "Carrefour à 20 états", "20 अवस्थाओं वाला चौराहा", "20 個狀態的路口", "20 个状态的路口"),
        text: all(
          "Jump to any state of a traffic controller by its shortest path.",
          "Vá a qualquer estado de um semáforo pelo caminho mais curto.",
          "Atteignez n’importe quel état d’un feu par le plus court chemin.",
          "ट्रैफ़िक कंट्रोलर की किसी भी अवस्था तक सबसे छोटे रास्ते से जाएँ।",
          "沿最短路徑跳到紅綠燈控制器的任何狀態。",
          "沿最短路径跳到红绿灯控制器的任何状态。",
        ),
        open: () => openJunction(),
      },
    ],
  },
  {
    id: "graphics",
    title: all("Graphics and games", "Gráficos e jogos", "Graphismes et jeux", "ग्राफ़िक्स और गेम", "圖形與遊戲", "图形与游戏"),
    sub: all(
      "Follow a pixel from a program to the display.",
      "Siga um pixel do programa até a tela.",
      "Suivez un pixel, du programme à l’écran.",
      "एक पिक्सेल को प्रोग्राम से डिस्प्ले तक देखें।",
      "追蹤一個像素，從程式一路到螢幕。",
      "追踪一个像素，从程序一路到屏幕。",
    ),
    labs: [
      {
        id: "catch",
        art: "catch",
        tag: "CPU + GPU",
        title: all("Star Catch", "Star Catch", "Star Catch", "Star Catch", "Star Catch", "Star Catch"),
        text: all(
          "Play a game on a computer made of gates, then rewind any frame.",
          "Jogue em um computador feito de portas lógicas e volte a qualquer quadro.",
          "Jouez sur un ordinateur fait de portes logiques, puis revenez à n’importe quelle image.",
          "गेट से बने कंप्यूटर पर गेम खेलें, फिर किसी भी फ़्रेम पर लौटें।",
          "在邏輯閘搭成的電腦上玩遊戲，再倒回任何一格畫面。",
          "在逻辑门搭成的电脑上玩游戏，再倒回任何一帧画面。",
        ),
        open: openStarCatch,
      },
      {
        id: "computer",
        art: "pixels",
        tag: "GPU",
        title: all("Vector graphics processor", "Processador gráfico vetorial", "Processeur graphique vectoriel", "वेक्टर ग्राफ़िक्स प्रोसेसर", "向量圖形處理器", "向量图形处理器"),
        text: all(
          "Sixteen lanes draw a waveform. Ask any pixel where it came from.",
          "Dezesseis pistas desenham uma onda. Pergunte a um pixel de onde ele veio.",
          "Seize voies dessinent une onde. Demandez à un pixel d’où il vient.",
          "सोलह लेन एक तरंग बनाती हैं। किसी भी पिक्सेल का स्रोत देखें।",
          "十六條通道畫出波形。查看任何像素的來源。",
          "十六条通道画出波形。查看任何像素的来源。",
        ),
        open: () => openComputer(),
      },
      {
        id: "rvgpu",
        art: "gpu",
        tag: "RV32I + GPU",
        title: all("RISC-V drives a GPU", "RISC-V controla uma GPU", "Un RISC-V pilote un GPU", "RISC-V से चलता GPU", "用 RISC-V 驅動 GPU", "用 RISC-V 驱动 GPU"),
        text: all(
          "The CPU uploads a program and the GPU renders it.",
          "A CPU envia um programa e a GPU o desenha.",
          "Le CPU envoie un programme et le GPU l’affiche.",
          "CPU एक प्रोग्राम भेजता है और GPU उसे दिखाता है।",
          "CPU 上傳程式，由 GPU 繪製畫面。",
          "CPU 上传程序，由 GPU 绘制画面。",
        ),
        open: () => openRVGraphics(),
      },
      {
        id: "graphics",
        art: "scan",
        tag: "GPU",
        title: all("One pixel at a time", "Um pixel por vez", "Un pixel à la fois", "एक बार में एक पिक्सेल", "一次一個像素", "一次一个像素"),
        text: all(
          "Step a small GPU across the screen and trace its inputs.",
          "Avance uma GPU pequena pela tela e rastreie suas entradas.",
          "Faites avancer un petit GPU sur l’écran et suivez ses entrées.",
          "छोटे GPU को स्क्रीन पर कदम-दर-कदम चलाएँ और उसके इनपुट देखें।",
          "讓小型 GPU 逐步掃過螢幕，並追蹤它的輸入。",
          "让小型 GPU 逐步扫过屏幕，并追踪它的输入。",
        ),
        open: openGraphics,
      },
    ],
  },
];

export const LAB_COUNT = LAB_GROUPS.reduce((n, group) => n + group.labs.length, 0);
