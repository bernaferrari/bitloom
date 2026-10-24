import { layoutLength } from "../../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import { kmapLayout, minimize, toExpression } from "../../logic/boolean";
import { synthesize } from "../synth";
import { editor, loadProject } from "../../state/editor";
import { sfx } from "../../ui/sound";
import { I } from "../../ui/icons";

/* ---------- Truth table → minimal formula → real circuit ---------- */

const VARS = ["A", "B", "C"];
const TARGETS = [
  {
    goal: T(
      "Design a vote counter: Y = 1 when at least two of A, B, C say yes.",
      "Projete um contador de votos: Y = 1 quando pelo menos dois de A, B, C dizem sim.",
      "Conçois un compteur de votes : Y = 1 quand au moins deux de A, B, C disent oui.",
      "एक वोट काउंटर बनाओ: Y = 1 जब A, B, C में से कम से कम दो हाँ कहें।",
      "設計一個投票計數器：當 A、B、C 中至少兩個說「是」時，Y = 1。",
      "设计一个投票计数器：当 A、B、C 中至少两个说“是”时，Y = 1。",
    ),
    fn: (r: number) => (((r >> 2) & 1) + ((r >> 1) & 1) + (r & 1) >= 2 ? 1 : 0),
  },
  {
    goal: T(
      "Now a lie detector: Y = 1 when an odd number of inputs are 1.",
      "Agora um detector: Y = 1 quando um número ímpar de entradas é 1.",
      "Maintenant : Y = 1 quand un nombre impair d’entrées vaut 1.",
      "अब एक झूठ पकड़ने वाली मशीन: Y = 1 जब विषम संख्या में इनपुट 1 हों।",
      "現在做個測謊器：當奇數個輸入為 1 時，Y = 1。",
      "现在做个测谎器：当奇数个输入为 1 时，Y = 1。",
    ),
    fn: (r: number) => ((r >> 2) ^ (r >> 1) ^ r) & 1,
  },
];

export function TruthTable({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [out, setOut] = useState<number[]>(Array(8).fill(0));
  const [round, setRound] = useState(0);
  const target = TARGETS[Math.min(round, TARGETS.length - 1)]!;
  const correct = out.every((v, r) => v === target.fn(r));
  useEffect(() => {
    if (!correct || round >= TARGETS.length) return;
    const id = setTimeout(() => {
      sfx("pass");
      setRound((x) => x + 1);
    }, 900);
    return () => clearTimeout(id);
  }, [correct, round]);
  useSolveWhen(round >= TARGETS.length, onSolve, solved);
  const ones = out.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  const imps = minimize(3, ones);
  const expr = toExpression(3, imps, VARS);
  const { rowVars, colVars, rows, cols } = kmapLayout(3);
  const build = () => {
    loadProject(synthesize(`Y = ${expr}`, VARS, [{ label: "Y", imps }]));
    // fromCourse puts a "Course" back button in the editor's top bar, so this is never a dead end
    editor.set({ screen: "editor", fromCourse: true });
  };
  return (
    <div className="forge-w">
      <Goal
        text={
          round < TARGETS.length
            ? target.goal
            : T(
                "Click any outputs you like and build your own.",
                "Clique nas saídas que quiser e monte a sua.",
                "Clique les sorties de ton choix et construis la tienne.",
                "जो आउटपुट चाहो उन पर क्लिक करो और अपना खुद का बनाओ।",
                "點選你想要的輸出，做出你自己的電路。",
                "点击你想要的输出，做出你自己的电路。",
              )
        }
        how={T(
          "Tap a Y box to switch it between 0 and 1. The formula and the map update as you go.",
          "Toque numa caixa Y para trocar entre 0 e 1. A fórmula e o mapa mudam junto.",
          "Touche une case Y pour la basculer entre 0 et 1. La formule et la carte suivent.",
          "Y वाले खाने पर टैप करके उसे 0 और 1 के बीच बदलो। फ़ॉर्मूला और मैप साथ-साथ बदलते हैं।",
          "點 Y 格子，讓它在 0 和 1 之間切換。公式和地圖會跟著更新。",
          "点 Y 格子，让它在 0 和 1 之间切换。公式和地图会跟着更新。",
        )}
        done={solved}
        sub={`${Math.min(round, TARGETS.length)}/${TARGETS.length}`}
      />
      <div className="w-split">
        <table className="tt">
          <thead>
            <tr>
              {VARS.map((v) => (
                <th key={v}>{v}</th>
              ))}
              <th className="out">Y</th>
            </tr>
          </thead>
          <tbody>
            {out.map((v, r) => (
              <tr key={r}>
                {VARS.map((_, i) => (
                  <td key={i} className={(r >> (2 - i)) & 1 ? "v1" : ""}>
                    {(r >> (2 - i)) & 1}
                  </td>
                ))}
                <td className="out">
                  <button
                    className={`ycell${v ? " on" : ""}`}
                    onClick={() => setOut(out.map((x, k) => (k === r ? 1 - x : x)))}
                  >
                    {v}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="w-col">
          <div className="formula">
            Y = <b>{expr}</b>
          </div>
          <div className="cs-kmap-cap">
            {t(
              T(
                "Map of the 1s (Karnaugh map)",
                "Mapa dos 1s (mapa de Karnaugh)",
                "Carte des 1 (tableau de Karnaugh)",
                "1 का नक्शा (कार्नॉ मैप)",
                "1 的地圖（卡諾圖）",
                "1 的地图（卡诺图）",
              ),
            )}
          </div>
          <table className="kmap cs-kmap">
            <thead>
              <tr>
                <th className="corner">
                  {VARS.slice(0, rowVars).join("")}\{VARS.slice(rowVars).join("")}
                </th>
                {cols.map((c) => (
                  <th key={c}>{c.toString(2).padStart(colVars, "0")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r}>
                  <th>{r.toString(2).padStart(rowVars, "0")}</th>
                  {cols.map((c) => {
                    const m = (r << colVars) | c;
                    return (
                      <td key={c} className={out[m] ? "one" : ""}>
                        {out[m]}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="w-note">
            {t(
              T(
                "Neighbouring 1s in the map merge into simpler terms.",
                "1s vizinhos no mapa se juntam em termos mais simples.",
                "Les 1 voisins dans la carte fusionnent en termes plus simples.",
                "मैप में पास-पास वाले 1 मिलकर आसान टर्म बन जाते हैं।",
                "卡諾圖中相鄰的 1 會合併成更簡單的項。",
                "卡诺图中相邻的 1 会合并成更简单的项。",
              ),
            )}
          </p>
          <button className="btn cs-kmap-build" onClick={build}>
            <I.flask size={15} />
            {t(
              T(
                "Build this circuit in the lab",
                "Montar este circuito no laboratório",
                "Construire ce circuit au labo",
                "यह सर्किट लैब में बनाओ",
                "在實驗室裡做出這個電路",
                "在实验室里搭出这个电路",
              ),
            )}
            <I.arrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Setup & hold ---------- */

export function SetupHold({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const EDGE = 50;
  const SETUP = 9;
  const HOLD = 5;
  const [td, setTd] = useState(20);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [wobble, setWobble] = useState(0);
  const outcome = td < EDGE - SETUP ? "new" : td > EDGE + HOLD ? "old" : "meta";
  useEffect(() => {
    setSeen((s) => (s.has(outcome) ? s : new Set([...s, outcome])));
    if (outcome === "meta") sfx("fail");
  }, [outcome]);
  useEffect(() => {
    if (outcome !== "meta") return;
    const iv = setInterval(() => setWobble((w) => w + 1), 90);
    return () => clearInterval(iv);
  }, [outcome]);
  useSolveWhen(seen.size === 3, onSolve, solved);
  const X = (v: number) => 30 + v * 4.6;
  const meta = outcome === "meta";
  const qY = (v: number) => (v ? 150 : 178);
  const resolved = (wobble * 7919) % 2;
  const qPath = meta
    ? `M${X(0)} ${qY(0)} H${X(EDGE + 2)} ` +
      Array.from(
        { length: 14 },
        (_, i) => `L${X(EDGE + 3 + i * 1.6)} ${164 + Math.sin(i * 1.7 + wobble) * (10 - i * 0.6)}`,
      ).join(" ") +
      ` L${X(EDGE + 26)} ${qY(resolved)} H${X(100)}`
    : `M${X(0)} ${qY(0)} H${X(EDGE + 3)} V${qY(outcome === "new" ? 1 : 0)} H${X(100)}`;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Drag when the data changes. Find all three outcomes: captured, missed, and metastable.",
          "Arraste quando o dado muda. Ache os três resultados: capturado, perdido e metaestável.",
          "Fais glisser le moment où la donnée change. Trouve les trois issues : capturée, ratée et métastable.",
          "डेटा बदलने का समय खिसकाओ। तीनों नतीजे ढूँढो: पकड़ा गया, छूट गया, और मेटास्टेबल।",
          "拖動資料改變的時間點。找出全部三種結果：抓到、錯過、亞穩態。",
          "拖动数据变化的时刻。找出全部三种结果：抓到、错过、亚稳态。",
        )}
        done={solved}
        sub={`${seen.size}/3`}
      />
      <svg viewBox="0 0 520 200" className="timing">
        <rect
          x={X(EDGE - SETUP)}
          y={10}
          width={X(EDGE + HOLD) - X(EDGE - SETUP)}
          height={180}
          className={`window${meta ? " hot" : ""}`}
        />
        <text x={X(EDGE - SETUP) + 3} y={22} className="ax">
          setup
        </text>
        <text x={X(EDGE + HOLD) - 3} y={22} className="ax" textAnchor="end">
          hold
        </text>
        <text x={6} y={52} className="sig-name">
          CLK
        </text>
        <path d={`M${X(0)} 60 H${X(EDGE)} V36 H${X(100)}`} className="sig clk" />
        <text x={6} y={110} className="sig-name">
          D
        </text>
        <path d={`M${X(0)} 118 H${X(td)} V92 H${X(100)}`} className="sig d" />
        <text x={6} y={168} className="sig-name">
          Q
        </text>
        <path d={qPath} className={`sig q${meta ? " meta" : ""}`} />
        <line x1={X(EDGE)} y1={10} x2={X(EDGE)} y2={190} className="edge" />
      </svg>
      <Slider
        value={td}
        min={0}
        max={100}
        onChange={setTd}
        label={t(T("D changes at", "D muda em", "D change à", "D बदलता है", "D 改變於", "D 变化于"))}
        format={(v) => `${v} ps`}
      />
      <div className="w-row">
        {(["new", "old", "meta"] as const).map((k) => (
          <span
            key={k}
            className={`chip-pill${seen.has(k) ? " got" : ""}${outcome === k ? " now" : ""}`}
          >
            {k === "new"
              ? t(
                  T(
                    "Captured the new value",
                    "Capturou o valor novo",
                    "Nouvelle valeur capturée",
                    "नई वैल्यू पकड़ ली",
                    "抓到新值",
                    "抓到了新值",
                  ),
                )
              : k === "old"
                ? t(
                    T(
                      "Kept the old value",
                      "Manteve o valor antigo",
                      "Ancienne valeur gardée",
                      "पुरानी वैल्यू रखी",
                      "保留舊值",
                      "保留了旧值",
                    ),
                  )
                : t(
                    T(
                      "Metastable!",
                      "Metaestável!",
                      "Métastable !",
                      "मेटास्टेबल!",
                      "亞穩態！",
                      "亚稳态！",
                    ),
                  )}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- FSM: combination lock ---------- */

const CODE = "1011";

function nextState(k: number, b: string) {
  // Longest prefix of the code that is a suffix of what we've seen (KMP-style).
  const str = CODE.slice(0, k) + b;
  for (let len = Math.min(CODE.length, str.length); len > 0; len--)
    if (CODE.startsWith(str.slice(str.length - len))) return len;
  return 0;
}

export function FSM({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [state, setState] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [last, setLast] = useState<{ from: number; to: number; b: string } | null>(null);
  const open = state === CODE.length;
  useSolveWhen(open, onSolve, solved);
  const press = (b: string) => {
    const to = nextState(state, b);
    setLast({ from: state, to, b });
    setState(to);
    setHistory([...history.slice(-11), b]);
    sfx(to === CODE.length ? "unlock" : to > state ? "click" : "off");
  };
  const xs = Array.from({ length: CODE.length + 1 }, (_, i) => 50 + i * 105);
  const back: { from: number; to: number; b: string }[] = [];
  for (let k = 0; k <= CODE.length; k++)
    for (const b of ["0", "1"]) {
      const to = nextState(k, b);
      if (!(k < CODE.length && to === k + 1)) back.push({ from: k, to, b });
    }
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "This lock is a state machine. Read the arrows to find the secret code, then open it.",
          "Esta tranca é uma máquina de estados. Leia as setas para achar o código secreto e abra.",
          "Ce cadenas est une machine à états. Lis les flèches pour trouver le code secret, puis ouvre-le.",
          "यह ताला एक स्टेट मशीन है। तीर पढ़कर सीक्रेट कोड ढूँढो, फिर इसे खोलो।",
          "這把鎖是一台狀態機。看懂箭頭找出密碼，然後打開它。",
          "这把锁是一台状态机。看懂箭头找出密码，然后打开它。",
        )}
        done={solved}
      />
      <svg viewBox="0 0 540 230" className="fsm">
        <defs>
          <marker
            id="arr"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10z" fill="var(--text-3)" />
          </marker>
          <marker
            id="arr-hot"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10z" fill="var(--sig-high)" />
          </marker>
        </defs>
        {CODE.split("").map((b, i) => {
          const hot = last && last.from === i && last.to === i + 1;
          return (
            <g key={`f${i}`}>
              <line
                x1={xs[i]! + 24}
                y1={90}
                x2={xs[i + 1]! - 26}
                y2={90}
                className={`fsm-edge${hot ? " hot" : ""}`}
                markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"}
              />
              <text x={(xs[i]! + xs[i + 1]!) / 2} y={80} className="fsm-bit" textAnchor="middle">
                {b}
              </text>
            </g>
          );
        })}
        {back.map((e, i) => {
          const hot = last && last.from === e.from && last.to === e.to && last.b === e.b;
          if (e.from === e.to) {
            const x = xs[e.from]!;
            return (
              <g key={`b${i}`}>
                <path
                  d={`M${x - 10} 66 C${x - 26} 26 ${x + 26} 26 ${x + 10} 66`}
                  className={`fsm-edge back${hot ? " hot" : ""}`}
                  markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"}
                />
                <text x={x} y={36} className="fsm-bit dim" textAnchor="middle">
                  {e.b}
                </text>
              </g>
            );
          }
          const x1 = xs[e.from]!;
          const x2 = xs[e.to]!;
          const depth = 40 + Math.abs(e.from - e.to) * 18 + (e.b === "0" ? 0 : 10);
          return (
            <g key={`b${i}`}>
              <path
                d={`M${x1} 114 C${x1} ${114 + depth} ${x2} ${114 + depth} ${x2 + (x2 < x1 ? 4 : -4)} 116`}
                className={`fsm-edge back${hot ? " hot" : ""}`}
                markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"}
              />
              <text
                x={(x1 + x2) / 2}
                y={114 + depth * 0.75 + 4}
                className="fsm-bit dim"
                textAnchor="middle"
              >
                {e.b}
              </text>
            </g>
          );
        })}
        {xs.map((x, i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={90}
              r={24}
              className={`fsm-state${state === i ? " cur" : ""}${i === CODE.length ? " final" : ""}`}
            />
            <text x={x} y={95} textAnchor="middle" className="fsm-label">
              {i === CODE.length ? "🔓" : `S${i}`}
            </text>
          </g>
        ))}
      </svg>
      <div className="w-row center">
        <button className="toggle-big" onClick={() => press("0")}>
          0
        </button>
        <button className="toggle-big" onClick={() => press("1")}>
          1
        </button>
        <div className="trail mono">{history.join(" ") || "—"}</div>
        <button
          className="btn sm"
          onClick={() => {
            setState(0);
            setHistory([]);
            setLast(null);
          }}
        >
          ↺ {t(T("Reset", "Zerar", "Réinitialiser", "रीसेट", "重設", "重置"))}
        </button>
      </div>
      <p className="w-note">
        {open
          ? t(
              T(
                "Open! The dotted arrows show where a wrong digit sends you — not always back to the start.",
                "Aberto! As setas pontilhadas mostram para onde um dígito errado leva — nem sempre ao início.",
                "Ouvert ! Les flèches pointillées montrent où mène un mauvais chiffre — pas toujours au départ.",
                "खुल गया! बिंदु वाले तीर दिखाते हैं कि गलत अंक तुम्हें कहाँ भेजता है — हमेशा शुरुआत पर नहीं।",
                "打開了！虛線箭頭顯示按錯數字會把你帶到哪裡——不一定回到起點。",
                "打开了！虚线箭头表示按错数字会把你带到哪里——不一定回到起点。",
              ),
            )
          : t(
              T(
                "Each button press is one clock tick.",
                "Cada toque é um tique do clock.",
                "Chaque appui est un coup d’horloge.",
                "हर बटन दबाना एक क्लॉक टिक है।",
                "每按一次按鈕就是一個時脈週期。",
                "每按一次按钮就是一个时钟周期。",
              ),
            )}
      </p>
    </div>
  );
}

/* ---------- Pipelining ---------- */

export function Pipeline({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const DELAYS = [4, 3, 8, 5, 2];
  const REG = 1;
  const [regs, setRegs] = useState<boolean[]>([false, false, false, false]);
  const stages: number[] = [];
  let acc = 0;
  DELAYS.forEach((d, i) => {
    acc += d;
    if (i === DELAYS.length - 1 || regs[i]) {
      stages.push(acc);
      acc = 0;
    }
  });
  const period = Math.max(...stages) + REG;
  const latency = period * stages.length;
  const used = regs.filter(Boolean).length;
  useSolveWhen(period <= 9 && used <= 2, onSolve, solved);
  const colors = [
    "var(--forge-hue-blue)",
    "var(--forge-hue-pink)",
    "var(--sig-high)",
    "var(--forge-hue-amber)",
    "var(--forge-hue-purple)",
  ];
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Click the gaps to add pipeline registers. Get the clock period down to 9 ns using only 2.",
          "Clique nos espaços para pôr registradores de pipeline. Leve o período a 9 ns usando só 2.",
          "Clique les espaces pour ajouter des registres de pipeline. Descends la période à 9 ns avec seulement 2.",
          "पाइपलाइन रजिस्टर जोड़ने के लिए खाली जगहों पर क्लिक करो। सिर्फ़ 2 से क्लॉक पीरियड 9 ns तक लाओ।",
          "點選空隙加入管線暫存器。只用 2 個，把時脈週期降到 9 ns。",
          "点击空隙加入流水线寄存器。只用 2 个，把时钟周期降到 9 ns。",
        )}
        done={solved}
      />
      <div className="pipe">
        <span className="preg fixed" />
        {DELAYS.map((d, i) => (
          <span key={i} className="forge-layout-display-contents">
            <span
              className={`pblock${true && d != null ? " forge-layout-flex-grow" : ""}${true && `color-mix(in srgb, ${colors[i]} 13.333333%, transparent)` != null ? " forge-layout-stage-tint" : ""}${true && colors[i] != null ? " forge-layout-border-color" : ""}`}
              style={
                {
                  "--forge-layout-flex-grow": d,
                  "--forge-stage-color": colors[i],
                  "--forge-layout-border-color": colors[i],
                } as CSSProperties
              }
            >
              {d} ns
            </span>
            {i < DELAYS.length - 1 && (
              <button
                className={`preg${regs[i] ? " on" : ""}`}
                onClick={() => setRegs(regs.map((r, k) => (k === i ? !r : r)))}
                title="register"
              >
                {regs[i] ? "▮" : "+"}
              </button>
            )}
          </span>
        ))}
        <span className="preg fixed" />
      </div>
      <div className="w-row">
        <div className={`readout${period <= 9 ? " forge-accent" : ""}`}>
          <b>{period} ns</b>
          <span>
            {t(
              T(
                "clock period",
                "período do clock",
                "période d’horloge",
                "क्लॉक पीरियड",
                "時脈週期",
                "时钟周期",
              ),
            )}
          </span>
        </div>
        <div className="readout">
          <b>{(1000 / period).toFixed(0)} M/s</b>
          <span>{t(T("throughput", "vazão", "débit", "थ्रूपुट", "吞吐量", "吞吐量"))}</span>
        </div>
        <div className="readout">
          <b>{latency} ns</b>
          <span>{t(T("latency", "latência", "latence", "लेटेंसी", "延遲", "延迟"))}</span>
        </div>
        <div className="readout">
          <b>{used}</b>
          <span>
            {t(
              T(
                "registers added",
                "registradores",
                "registres ajoutés",
                "जोड़े गए रजिस्टर",
                "已加暫存器",
                "已加寄存器",
              ),
            )}
          </span>
        </div>
      </div>
      <p className="w-note">
        {t(
          T(
            "Each register costs 1 ns. Notice: throughput goes up, but latency never goes down.",
            "Cada registrador custa 1 ns. Repare: a vazão sobe, mas a latência nunca cai.",
            "Chaque registre coûte 1 ns. Remarque : le débit monte, mais la latence ne baisse jamais.",
            "हर रजिस्टर 1 ns लेता है। ध्यान दो: थ्रूपुट बढ़ता है, पर लेटेंसी कभी कम नहीं होती।",
            "每個暫存器要多花 1 ns。注意：吞吐量會提高，但延遲永遠不會降低。",
            "每个寄存器要多花 1 ns。注意：吞吐量会提高，但延迟永远不会降低。",
          ),
        )}
      </p>
    </div>
  );
}

/* ---------- Ripple vs lookahead ---------- */

export function Adders({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [n, setN] = useState(8);
  const [race, setRace] = useState(0);
  const ripple = 2 * n + 1;
  const prefix = 2 * Math.ceil(Math.log2(n)) + 3;
  const ratio = ripple / prefix;
  const gRipple = 5 * n;
  const gPrefix = Math.round(5 * n + 3 * n * Math.ceil(Math.log2(n)) * 0.5);
  useSolveWhen(ratio >= 4, onSolve, solved);
  useEffect(() => {
    if (!race) return;
    const id = setTimeout(() => setRace(0), 2600);
    return () => clearTimeout(id);
  }, [race]);
  const max = ripple;
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Pick a number size where the clever adder is at least 4× faster than the simple one.",
          "Escolha um tamanho de número onde o somador esperto é pelo menos 4× mais rápido que o simples.",
          "Choisis une taille où l’additionneur malin est au moins 4× plus rapide que le simple.",
          "ऐसा नंबर साइज़ चुनो जहाँ स्मार्ट एडर सीधे-सादे एडर से कम से कम 4× तेज़ हो।",
          "選一個數字寬度，讓聰明的加法器比簡單的至少快 4×。",
          "选一个数字位宽，让聪明的加法器比简单的至少快 4×。",
        )}
        done={solved}
      />
      <Slider
        value={n}
        min={2}
        max={64}
        onChange={setN}
        label={t(T("Bits", "Bits", "Bits", "बिट", "位元", "位数"))}
      />
      <div className="race" key={race}>
        <div className="lane-row">
          <span>
            {t(
              T(
                "Ripple carry",
                "Ripple carry",
                "Retenue propagée",
                "रिपल कैरी",
                "漣波進位",
                "行波进位",
              ),
            )}
          </span>
          <div className="track">
            <i
              className={`${race ? "go" : ""}${true && `${(ripple / max) * 100}%` != null ? " forge-layout-width" : ""}${true && `${(ripple / max) * 2}s` != null ? " forge-layout-animation-duration" : ""}`}
              style={
                {
                  "--forge-layout-width": layoutLength(`${(ripple / max) * 100}%`),
                  "--forge-layout-animation-duration": `${(ripple / max) * 2}s`,
                } as CSSProperties
              }
            />
          </div>
          <b>{ripple}</b>
        </div>
        <div className="lane-row">
          <span>
            {t(
              T(
                "Lookahead (prefix tree)",
                "Antecipação (árvore de prefixo)",
                "Anticipation (arbre préfixe)",
                "लुकअहेड (प्रीफ़िक्स ट्री)",
                "前瞻進位（前綴樹）",
                "超前进位（前缀树）",
              ),
            )}
          </span>
          <div className="track">
            <i
              className={`${`fast${race ? " go" : ""}`}${true && `${(prefix / max) * 100}%` != null ? " forge-layout-width" : ""}${true && `${(prefix / max) * 2}s` != null ? " forge-layout-animation-duration" : ""}`}
              style={
                {
                  "--forge-layout-width": layoutLength(`${(prefix / max) * 100}%`),
                  "--forge-layout-animation-duration": `${(prefix / max) * 2}s`,
                } as CSSProperties
              }
            />
          </div>
          <b>{prefix}</b>
        </div>
      </div>
      <div className="w-row">
        <button className="btn" onClick={() => setRace(race + 1)}>
          🏁 {t(T("Race!", "Corrida!", "Course !", "रेस!", "比賽！", "比赛！"))}
        </button>
        <div className={`readout${ratio >= 4 ? " forge-accent" : ""}`}>
          <b>{ratio.toFixed(1)}×</b>
          <span>{t(T("faster", "mais rápido", "plus rapide", "गुना तेज़", "更快", "更快"))}</span>
        </div>
        <div className="readout">
          <b>
            {gRipple} → {gPrefix}
          </b>
          <span>
            {t(
              T(
                "gates (the price)",
                "portas (o preço)",
                "portes (le prix)",
                "गेट (कीमत)",
                "邏輯閘（代價）",
                "逻辑门（代价）",
              ),
            )}
          </span>
        </div>
      </div>
      <p className="w-note">
        {t(
          T(
            "Delays are in gate delays. Simple adders get slower with every bit; clever ones only with every doubling.",
            "Atrasos em atrasos de porta. Somadores simples ficam mais lentos a cada bit; os espertos só a cada dobro.",
            "Délais en délais de porte. Les additionneurs simples ralentissent à chaque bit ; les malins seulement à chaque doublement.",
            "देरी गेट-डिले में है। सीधे एडर हर बिट के साथ धीमे होते हैं; स्मार्ट वाले सिर्फ़ हर डबल होने पर।",
            "延遲以閘延遲為單位。簡單的加法器每多一個位元就變慢；聰明的只有位元數加倍時才變慢。",
            "延迟以门延迟为单位。简单的加法器每多一位就变慢；聪明的只在位数翻倍时才变慢。",
          ),
        )}
      </p>
    </div>
  );
}
