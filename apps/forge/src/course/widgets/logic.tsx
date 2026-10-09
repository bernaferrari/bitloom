import { useEffect, useState } from "react";
import { Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import { kmapLayout, minimize, toExpression } from "../../logic/boolean";
import { synthesize } from "../synth";
import { editor, loadProject } from "../../state/editor";
import { sfx } from "../../ui/sound";

/* ---------- Truth table → minimal formula → real circuit ---------- */

const VARS = ["A", "B", "C"];
const TARGETS = [
  {
    goal: T("Design a vote counter: Y = 1 when at least two of A, B, C say yes.", "Projete um contador de votos: Y = 1 quando pelo menos dois de A, B, C dizem sim.", "Conçois un compteur de votes : Y = 1 quand au moins deux de A, B, C disent oui."),
    fn: (r: number) => (((r >> 2) & 1) + ((r >> 1) & 1) + (r & 1) >= 2 ? 1 : 0),
  },
  {
    goal: T("Now a lie detector: Y = 1 when an odd number of inputs are 1.", "Agora um detector: Y = 1 quando um número ímpar de entradas é 1.", "Maintenant : Y = 1 quand un nombre impair d’entrées vaut 1."),
    fn: (r: number) => (((r >> 2) ^ (r >> 1) ^ r) & 1),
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
    editor.set({ screen: "editor" });
  };
  return (
    <div className="w">
      <Goal text={round < TARGETS.length ? target.goal : T("Click any outputs you like and build your own.", "Clique nas saídas que quiser e monte a sua.", "Clique les sorties de ton choix et construis la tienne.")} done={solved} sub={`${Math.min(round, TARGETS.length)}/${TARGETS.length}`} />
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
                  <button className={`ycell${v ? " on" : ""}`} onClick={() => setOut(out.map((x, k) => (k === r ? 1 - x : x)))}>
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
          <table className="kmap">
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
          <p className="w-note">{t(T("Neighbouring 1s in the map merge into simpler terms.", "1s vizinhos no mapa se juntam em termos mais simples.", "Les 1 voisins dans la carte fusionnent en termes plus simples."))}</p>
          <button className="btn primary" onClick={build}>
            ⚡ {t(T("Build this circuit in the lab", "Montar este circuito no laboratório", "Construire ce circuit au labo"))}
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
    ? `M${X(0)} ${qY(0)} H${X(EDGE + 2)} ` + Array.from({ length: 14 }, (_, i) => `L${X(EDGE + 3 + i * 1.6)} ${164 + Math.sin(i * 1.7 + wobble) * (10 - i * 0.6)}`).join(" ") + ` L${X(EDGE + 26)} ${qY(resolved)} H${X(100)}`
    : `M${X(0)} ${qY(0)} H${X(EDGE + 3)} V${qY(outcome === "new" ? 1 : 0)} H${X(100)}`;
  return (
    <div className="w">
      <Goal
        text={T("Drag when the data changes. Find all three outcomes: captured, missed, and metastable.", "Arraste quando o dado muda. Ache os três resultados: capturado, perdido e metaestável.", "Fais glisser le moment où la donnée change. Trouve les trois issues : capturée, ratée et métastable.")}
        done={solved}
        sub={`${seen.size}/3`}
      />
      <svg viewBox="0 0 520 200" className="timing">
        <rect x={X(EDGE - SETUP)} y={10} width={X(EDGE + HOLD) - X(EDGE - SETUP)} height={180} className={`window${meta ? " hot" : ""}`} />
        <text x={X(EDGE - SETUP) + 3} y={22} className="ax">setup</text>
        <text x={X(EDGE + HOLD) - 3} y={22} className="ax" textAnchor="end">
          hold
        </text>
        <text x={6} y={52} className="sig-name">CLK</text>
        <path d={`M${X(0)} 60 H${X(EDGE)} V36 H${X(100)}`} className="sig clk" />
        <text x={6} y={110} className="sig-name">D</text>
        <path d={`M${X(0)} 118 H${X(td)} V92 H${X(100)}`} className="sig d" />
        <text x={6} y={168} className="sig-name">Q</text>
        <path d={qPath} className={`sig q${meta ? " meta" : ""}`} />
        <line x1={X(EDGE)} y1={10} x2={X(EDGE)} y2={190} className="edge" />
      </svg>
      <Slider value={td} min={0} max={100} onChange={setTd} label={t(T("D changes at", "D muda em", "D change à"))} format={(v) => `${v} ps`} />
      <div className="w-row">
        {(["new", "old", "meta"] as const).map((k) => (
          <span key={k} className={`chip-pill${seen.has(k) ? " got" : ""}${outcome === k ? " now" : ""}`}>
            {k === "new" ? t(T("Captured the new value", "Capturou o valor novo", "Nouvelle valeur capturée")) : k === "old" ? t(T("Kept the old value", "Manteve o valor antigo", "Ancienne valeur gardée")) : t(T("Metastable!", "Metaestável!", "Métastable !"))}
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
  for (let len = Math.min(CODE.length, str.length); len > 0; len--) if (CODE.startsWith(str.slice(str.length - len))) return len;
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
    <div className="w">
      <Goal text={T("This lock is a state machine. Read the arrows to find the secret code, then open it.", "Esta tranca é uma máquina de estados. Leia as setas para achar o código secreto e abra.", "Ce cadenas est une machine à états. Lis les flèches pour trouver le code secret, puis ouvre-le.")} done={solved} />
      <svg viewBox="0 0 540 230" className="fsm">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10z" fill="var(--text-3)" />
          </marker>
          <marker id="arr-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10z" fill="var(--sig-high)" />
          </marker>
        </defs>
        {CODE.split("").map((b, i) => {
          const hot = last && last.from === i && last.to === i + 1;
          return (
            <g key={`f${i}`}>
              <line x1={xs[i]! + 24} y1={90} x2={xs[i + 1]! - 26} y2={90} className={`fsm-edge${hot ? " hot" : ""}`} markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"} />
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
                <path d={`M${x - 10} 66 C${x - 26} 26 ${x + 26} 26 ${x + 10} 66`} className={`fsm-edge back${hot ? " hot" : ""}`} markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"} />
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
              <path d={`M${x1} 114 C${x1} ${114 + depth} ${x2} ${114 + depth} ${x2 + (x2 < x1 ? 4 : -4)} 116`} className={`fsm-edge back${hot ? " hot" : ""}`} markerEnd={hot ? "url(#arr-hot)" : "url(#arr)"} />
              <text x={(x1 + x2) / 2} y={114 + depth * 0.75 + 4} className="fsm-bit dim" textAnchor="middle">
                {e.b}
              </text>
            </g>
          );
        })}
        {xs.map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={90} r={24} className={`fsm-state${state === i ? " cur" : ""}${i === CODE.length ? " final" : ""}`} />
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
          ↺ {t(T("Reset", "Zerar", "Réinitialiser"))}
        </button>
      </div>
      <p className="w-note">{open ? t(T("Open! The dotted arrows show where a wrong digit sends you — not always back to the start.", "Aberto! As setas pontilhadas mostram para onde um dígito errado leva — nem sempre ao início.", "Ouvert ! Les flèches pointillées montrent où mène un mauvais chiffre — pas toujours au départ.")) : t(T("Each button press is one clock tick.", "Cada toque é um tique do clock.", "Chaque appui est un coup d’horloge."))}</p>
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
  const colors = ["#60a5fa", "#f472b6", "#34f5a0", "#ffb547", "#a78bfa"];
  return (
    <div className="w">
      <Goal text={T("Click the gaps to add pipeline registers. Get the clock period down to 9 ns using only 2.", "Clique nos espaços para pôr registradores de pipeline. Leve o período a 9 ns usando só 2.", "Clique les espaces pour ajouter des registres de pipeline. Descends la période à 9 ns avec seulement 2.")} done={solved} />
      <div className="pipe">
        <span className="preg fixed" />
        {DELAYS.map((d, i) => (
          <span key={i} style={{ display: "contents" }}>
            <span className="pblock" style={{ flexGrow: d, background: `${colors[i]}22`, borderColor: colors[i] }}>
              {d} ns
            </span>
            {i < DELAYS.length - 1 && (
              <button className={`preg${regs[i] ? " on" : ""}`} onClick={() => setRegs(regs.map((r, k) => (k === i ? !r : r)))} title="register">
                {regs[i] ? "▮" : "+"}
              </button>
            )}
          </span>
        ))}
        <span className="preg fixed" />
      </div>
      <div className="w-row">
        <div className={`readout${period <= 9 ? " accent" : ""}`}>
          <b>{period} ns</b>
          <span>{t(T("clock period", "período do clock", "période d’horloge"))}</span>
        </div>
        <div className="readout">
          <b>{(1000 / period).toFixed(0)} M/s</b>
          <span>{t(T("throughput", "vazão", "débit"))}</span>
        </div>
        <div className="readout">
          <b>{latency} ns</b>
          <span>{t(T("latency", "latência", "latence"))}</span>
        </div>
        <div className="readout">
          <b>{used}</b>
          <span>{t(T("registers added", "registradores", "registres ajoutés"))}</span>
        </div>
      </div>
      <p className="w-note">{t(T("Each register costs 1 ns. Notice: throughput goes up, but latency never goes down.", "Cada registrador custa 1 ns. Repare: a vazão sobe, mas a latência nunca cai.", "Chaque registre coûte 1 ns. Remarque : le débit monte, mais la latence ne baisse jamais."))}</p>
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
    <div className="w">
      <Goal text={T("Pick a number size where the clever adder is at least 4× faster than the simple one.", "Escolha um tamanho de número onde o somador esperto é pelo menos 4× mais rápido que o simples.", "Choisis une taille où l’additionneur malin est au moins 4× plus rapide que le simple.")} done={solved} />
      <Slider value={n} min={2} max={64} onChange={setN} label={t(T("Bits", "Bits", "Bits"))} />
      <div className="race" key={race}>
        <div className="lane-row">
          <span>{t(T("Ripple carry", "Ripple carry", "Retenue propagée"))}</span>
          <div className="track">
            <i className={race ? "go" : ""} style={{ width: `${(ripple / max) * 100}%`, animationDuration: `${(ripple / max) * 2}s` }} />
          </div>
          <b>{ripple}</b>
        </div>
        <div className="lane-row">
          <span>{t(T("Lookahead (prefix tree)", "Antecipação (árvore de prefixo)", "Anticipation (arbre préfixe)"))}</span>
          <div className="track">
            <i className={`fast${race ? " go" : ""}`} style={{ width: `${(prefix / max) * 100}%`, animationDuration: `${(prefix / max) * 2}s` }} />
          </div>
          <b>{prefix}</b>
        </div>
      </div>
      <div className="w-row">
        <button className="btn" onClick={() => setRace(race + 1)}>
          🏁 {t(T("Race!", "Corrida!", "Course !"))}
        </button>
        <div className={`readout${ratio >= 4 ? " accent" : ""}`}>
          <b>{ratio.toFixed(1)}×</b>
          <span>{t(T("faster", "mais rápido", "plus rapide"))}</span>
        </div>
        <div className="readout">
          <b>
            {gRipple} → {gPrefix}
          </b>
          <span>{t(T("gates (the price)", "portas (o preço)", "portes (le prix)"))}</span>
        </div>
      </div>
      <p className="w-note">{t(T("Delays are in gate delays. Simple adders get slower with every bit; clever ones only with every doubling.", "Atrasos em atrasos de porta. Somadores simples ficam mais lentos a cada bit; os espertos só a cada dobro.", "Délais en délais de porte. Les additionneurs simples ralentissent à chaque bit ; les malins seulement à chaque doublement."))}</p>
    </div>
  );
}
