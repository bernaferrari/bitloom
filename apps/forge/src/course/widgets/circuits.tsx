import { useEffect, useMemo, useState } from "react";
import { Goal, Slider, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import { sfx } from "../../ui/sound";

/* ---------- Noise: analog repeaters vs digital buffers ---------- */

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

export function Noise({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const MSG = [1, 0, 1, 1, 0, 0, 1, 0];
  const STAGES = 6;
  const [sigma, setSigma] = useState(0);
  const [seed, setSeed] = useState(7);
  const lanes = useMemo(() => {
    const r = rng(seed);
    const gauss = () => (r() + r() + r() - 1.5) * 1.15;
    const analog: number[][] = [MSG.map((b) => b)];
    const digital: number[][] = [MSG.map((b) => b)];
    for (let s = 0; s < STAGES; s++) {
      const n = MSG.map(() => gauss() * sigma);
      analog.push(analog[s]!.map((v, i) => v + n[i]!));
      // a digital buffer sees the same noise but restores to a clean level
      digital.push(digital[s]!.map((v, i) => (v + n[i]! > 0.5 ? 1 : 0)));
    }
    return { analog, digital };
  }, [sigma, seed]);
  const errA = lanes.analog[STAGES]!.filter((v, i) => (v > 0.5 ? 1 : 0) !== MSG[i]).length;
  const errD = lanes.digital[STAGES]!.filter((v, i) => v !== MSG[i]).length;
  useSolveWhen(errA > 0 && errD === 0, onSolve, solved);
  const Lane = ({ rows, digital }: { rows: number[][]; digital: boolean }) => (
    <div className="lane">
      <span className="lane-name">{digital ? t(T("Digital", "Digital", "Numérique")) : t(T("Analog", "Analógico", "Analogique"))}</span>
      {rows.map((row, s) => (
        <div key={s} className="noise-stage">
          {row.map((v, i) => {
            const bad = (v > 0.5 ? 1 : 0) !== MSG[i];
            return <i key={i} className={bad ? "bad" : ""} style={{ height: `${Math.max(2, Math.min(1.4, Math.max(-0.2, v)) * 26 + 6)}px` }} />;
          })}
          {s < rows.length - 1 && <span className="arrow">›</span>}
        </div>
      ))}
    </div>
  );
  return (
    <div className="w">
      <Goal
        text={T("Turn up the noise until the analog message breaks but the digital one survives.", "Aumente o ruído até a mensagem analógica quebrar mas a digital sobreviver.", "Augmente le bruit jusqu’à ce que le message analogique casse mais que le numérique survive.")}
        done={solved}
      />
      <Lane rows={lanes.analog} digital={false} />
      <Lane rows={lanes.digital} digital={true} />
      <div className="w-row">
        <Slider value={sigma} min={0} max={0.35} step={0.01} onChange={setSigma} label={t(T("Noise per stage", "Ruído por estágio", "Bruit par étage"))} format={(v) => v.toFixed(2)} />
        <button className="btn sm" onClick={() => setSeed(seed + 1)}>
          🎲 {t(T("New noise", "Novo ruído", "Nouveau bruit"))}
        </button>
        <span className={errA ? "bad-text" : "good"}>
          {t(T("Analog errors", "Erros analógicos", "Erreurs analogiques"))}: {errA}
        </span>
        <span className={errD ? "bad-text" : "good"}>
          {t(T("Digital errors", "Erros digitais", "Erreurs numériques"))}: {errD}
        </span>
      </div>
    </div>
  );
}

/* ---------- Voltage transfer curve & noise margins ---------- */

export function VTC({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [gain, setGain] = useState(14);
  const [vil, setVil] = useState(0.2);
  const [vih, setVih] = useState(0.8);
  const VOL = 0.1;
  const VOH = 0.9;
  const f = (x: number) => 1 / (1 + Math.exp(gain * (x - 0.5)));
  const nmL = vil - VOL;
  const nmH = VOH - vih;
  const ok = vil < vih && f(vil) >= VOH && f(vih) <= VOL && nmL > 0 && nmH > 0;
  useSolveWhen(ok, onSolve, solved);
  const S = 240;
  const P = 28;
  const X = (v: number) => P + v * S;
  const Y = (v: number) => P + (1 - v) * S;
  let d = "";
  for (let i = 0; i <= 100; i++) d += `${i ? "L" : "M"}${X(i / 100)} ${Y(f(i / 100))}`;
  return (
    <div className="w">
      <Goal text={T("Set the input thresholds so this inverter is a valid digital gate with positive noise margins.", "Ajuste os limiares de entrada para este inversor ser uma porta digital válida com margens de ruído positivas.", "Règle les seuils d’entrée pour que cet inverseur soit une porte numérique valide avec des marges de bruit positives.")} done={solved} />
      <div className="w-split">
        <svg width={S + P * 2} height={S + P * 2} className="vtc">
          {/* forbidden regions: valid input must map to valid output */}
          <rect x={X(0)} y={Y(1)} width={X(vil) - X(0)} height={Y(VOH) - Y(1)} className="ok-zone" />
          <rect x={X(vih)} y={Y(VOL)} width={X(1) - X(vih)} height={Y(0) - Y(VOL)} className="ok-zone" />
          <rect x={X(vil)} y={Y(1)} width={X(vih) - X(vil)} height={S} className="forbidden" />
          <line x1={X(0)} y1={Y(VOH)} x2={X(1)} y2={Y(VOH)} className="lvl" />
          <line x1={X(0)} y1={Y(VOL)} x2={X(1)} y2={Y(VOL)} className="lvl" />
          <line x1={X(vil)} y1={Y(0)} x2={X(vil)} y2={Y(1)} className="thr" />
          <line x1={X(vih)} y1={Y(0)} x2={X(vih)} y2={Y(1)} className="thr" />
          <path d={d} className="curve" />
          <rect x={P} y={P} width={S} height={S} className="frame" />
          <text x={X(1) + 4} y={Y(VOH) + 4} className="ax">V_OH</text>
          <text x={X(1) + 4} y={Y(VOL) + 4} className="ax">V_OL</text>
          <text x={X(vil)} y={Y(0) + 14} className="ax" textAnchor="middle">V_IL</text>
          <text x={X(vih)} y={Y(0) + 14} className="ax" textAnchor="middle">V_IH</text>
          <text x={X(0.5)} y={P - 10} className="ax" textAnchor="middle">
            Vout(Vin)
          </text>
        </svg>
        <div className="w-col">
          <Slider value={vil} min={0} max={1} step={0.01} onChange={setVil} label="V_IL" format={(v) => v.toFixed(2)} />
          <Slider value={vih} min={0} max={1} step={0.01} onChange={setVih} label="V_IH" format={(v) => v.toFixed(2)} />
          <Slider value={gain} min={1} max={30} step={0.5} onChange={setGain} label={t(T("Gain", "Ganho", "Gain"))} format={(v) => v.toFixed(1)} />
          <div className="w-row">
            <div className={`readout${nmL > 0 ? " accent" : " warn"}`}>
              <b>{nmL.toFixed(2)}</b>
              <span>NM low</span>
            </div>
            <div className={`readout${nmH > 0 ? " accent" : " warn"}`}>
              <b>{nmH.toFixed(2)}</b>
              <span>NM high</span>
            </div>
          </div>
          <p className="w-note">
            {f(vil) < VOH
              ? t(T("A '0' at V_IL doesn't come out as a solid '1' yet.", "Um '0' em V_IL ainda não sai como um '1' firme.", "Un « 0 » à V_IL ne ressort pas encore comme un « 1 » franc."))
              : f(vih) > VOL
                ? t(T("A '1' at V_IH doesn't come out as a solid '0' yet.", "Um '1' em V_IH ainda não sai como um '0' firme.", "Un « 1 » à V_IH ne ressort pas encore comme un « 0 » franc."))
                : ok
                  ? t(T("Valid! Now drop the gain to 3 — can you still find thresholds?", "Válido! Agora baixe o ganho para 3 — ainda dá para achar limiares?", "Valide ! Baisse le gain à 3 — trouves-tu encore des seuils ?"))
                  : t(T("Keep V_OL < V_IL < V_IH < V_OH.", "Mantenha V_OL < V_IL < V_IH < V_OH.", "Garde V_OL < V_IL < V_IH < V_OH."))}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- CMOS transistor-level gates ---------- */

type Net = { t: "fet"; input: "A" | "B" } | { t: "ser" | "par"; kids: Net[] };

const GATES: Record<string, { pull: Net; down: Net; inputs: ("A" | "B")[]; fn: (a: number, b: number) => number }> = {
  NOT: { pull: { t: "fet", input: "A" }, down: { t: "fet", input: "A" }, inputs: ["A"], fn: (a) => 1 - a },
  NAND: {
    pull: { t: "par", kids: [{ t: "fet", input: "A" }, { t: "fet", input: "B" }] },
    down: { t: "ser", kids: [{ t: "fet", input: "A" }, { t: "fet", input: "B" }] },
    inputs: ["A", "B"],
    fn: (a, b) => 1 - (a & b),
  },
  NOR: {
    pull: { t: "ser", kids: [{ t: "fet", input: "A" }, { t: "fet", input: "B" }] },
    down: { t: "par", kids: [{ t: "fet", input: "A" }, { t: "fet", input: "B" }] },
    inputs: ["A", "B"],
    fn: (a, b) => 1 - (a | b),
  },
};

function conducts(n: Net, v: Record<string, number>, pmos: boolean): boolean {
  if (n.t === "fet") return pmos ? v[n.input] === 0 : v[n.input] === 1;
  return n.t === "ser" ? n.kids.every((k) => conducts(k, v, pmos)) : n.kids.some((k) => conducts(k, v, pmos));
}

const ROUNDS = [
  { gate: "NOT", want: 0, start: { A: 0, B: 0 } },
  { gate: "NAND", want: 0, start: { A: 0, B: 0 } },
  { gate: "NOR", want: 1, start: { A: 1, B: 1 } },
];

export function CMOS({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [round, setRound] = useState(0);
  const [free, setFree] = useState<string | null>(null);
  const r = ROUNDS[Math.min(round, ROUNDS.length - 1)]!;
  const gateName = free ?? r.gate;
  const g = GATES[gateName]!;
  const [v, setV] = useState<Record<string, number>>({ A: 0, B: 0 });
  const upOn = conducts(g.pull, v, true);
  const downOn = conducts(g.down, v, false);
  const out = upOn ? 1 : 0;
  const hit = !free && round < ROUNDS.length && out === r.want;
  useEffect(() => {
    if (!hit) return;
    // NOT starts at output 1 for A=0; require the learner to have touched the input in later rounds
    const id = setTimeout(() => {
      sfx("pass");
      setRound((x) => x + 1);
      setV(ROUNDS[round + 1]?.start ?? { A: 0, B: 0 });
    }, 700);
    return () => clearTimeout(id);
  }, [hit, round]);
  useSolveWhen(round >= ROUNDS.length, onSolve, solved);
  const goalText =
    round >= ROUNDS.length || free
      ? T("Explore: which inputs make each gate's output 0?", "Explore: que entradas deixam a saída de cada porta em 0?", "Explore : quelles entrées mettent la sortie à 0 ?")
      : r.gate === "NOT"
        ? T("This is a NOT gate: just 2 transistors. Make the output 0.", "Isto é uma porta NOT: só 2 transistores. Deixe a saída em 0.", "Voici une porte NOT : 2 transistors. Mets la sortie à 0.")
        : r.gate === "NAND"
          ? T("NAND: 4 transistors. Find the only input that pulls the output down to 0.", "NAND: 4 transistores. Ache a única entrada que puxa a saída para 0.", "NAND : 4 transistors. Trouve la seule entrée qui tire la sortie à 0.")
          : T("NOR: the mirror image. Find the only input that pulls the output up to 1.", "NOR: a imagem espelhada. Ache a única entrada que puxa a saída para 1.", "NOR : l’image miroir. Trouve la seule entrée qui tire la sortie à 1.");
  return (
    <div className="w">
      <Goal text={goalText} done={solved} sub={!free && round < ROUNDS.length ? `${round}/${ROUNDS.length}` : undefined} />
      <div className="w-split">
        <CmosDiagram g={g} v={v} out={out} up={upOn} down={downOn} />
        <div className="w-col">
          <div className="w-row">
            {g.inputs.map((k) => (
              <button key={k} className={`toggle-big${v[k] ? " on" : ""}`} onClick={() => setV({ ...v, [k]: v[k] ? 0 : 1 })}>
                {k} = {v[k]}
              </button>
            ))}
          </div>
          <div className={`bignum${out ? " hit" : ""}`}>out = {out}</div>
          <p className="w-note">
            {upOn
              ? t(T("P-transistors (top) connect the output to power → 1.", "Transistores P (em cima) ligam a saída à energia → 1.", "Les transistors P (en haut) relient la sortie à l’alimentation → 1."))
              : t(T("N-transistors (bottom) connect the output to ground → 0.", "Transistores N (embaixo) ligam a saída ao terra → 0.", "Les transistors N (en bas) relient la sortie à la masse → 0."))}
          </p>
          {(round >= ROUNDS.length || free) && (
            <div className="seg">
              {Object.keys(GATES).map((k) => (
                <button key={k} className={gateName === k ? "on" : ""} onClick={() => setFree(k)}>
                  {k}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CmosDiagram({ g, v, out, up, down }: { g: (typeof GATES)[string]; v: Record<string, number>; out: number; up: boolean; down: boolean }) {
  const W = 220;
  const H = 260;
  const cx = W / 2;
  // Render a series/parallel network between y0 and y1 around x
  const els: React.ReactNode[] = [];
  let key = 0;
  const draw = (n: Net, x: number, y0: number, y1: number, pmos: boolean, live: boolean) => {
    if (n.t === "fet") {
      const on = conducts(n, v, pmos);
      const lit = live && on;
      const ym = (y0 + y1) / 2;
      const col = lit ? (pmos ? "var(--sig-high)" : "#60a5fa") : "var(--line-2)";
      els.push(
        <g key={key++}>
          <line x1={x} y1={y0} x2={x} y2={ym - 14} stroke={col} strokeWidth={3} />
          <line x1={x} y1={ym + 14} x2={x} y2={y1} stroke={col} strokeWidth={3} />
          <rect x={x - 13} y={ym - 14} width={26} height={28} rx={6} className={`fet${on ? " on" : ""}${pmos ? " p" : " n"}`} />
          {on ? <line x1={x} y1={ym - 14} x2={x} y2={ym + 14} stroke={col} strokeWidth={3} /> : <line x1={x} y1={ym - 10} x2={x + 9} y2={ym + 6} stroke="var(--text-3)" strokeWidth={2.5} strokeLinecap="round" />}
          <text x={x - 20} y={ym + 4} textAnchor="end" className="fet-label">
            {pmos ? "P" : "N"}
            <tspan className={v[n.input] ? "hi" : "lo"}>{n.input}</tspan>
          </text>
        </g>,
      );
      return;
    }
    if (n.t === "ser") {
      const step = (y1 - y0) / n.kids.length;
      n.kids.forEach((k, i) => draw(k, x, y0 + i * step, y0 + (i + 1) * step, pmos, live));
    } else {
      const spread = 56;
      const xs = n.kids.map((_, i) => x + (i - (n.kids.length - 1) / 2) * spread);
      const col = live ? (pmos ? "var(--sig-high)" : "#60a5fa") : "var(--line-2)";
      els.push(<line key={key++} x1={xs[0]} y1={y0} x2={xs[xs.length - 1]} y2={y0} stroke={col} strokeWidth={3} />);
      els.push(<line key={key++} x1={xs[0]} y1={y1} x2={xs[xs.length - 1]} y2={y1} stroke={col} strokeWidth={3} />);
      n.kids.forEach((k, i) => draw(k, xs[i]!, y0, y1, pmos, live && conducts(k, v, pmos)));
    }
  };
  draw(g.pull, cx, 30, 120, true, up);
  draw(g.down, cx, 140, 230, false, down);
  return (
    <svg width={W + 40} height={H} className="cmos">
      <line x1={20} y1={30} x2={W + 20} y2={30} className="rail vdd" />
      <text x={W + 22} y={34} className="rail-label">
        VDD (1)
      </text>
      <line x1={20} y1={230} x2={W + 20} y2={230} className="rail gnd" />
      <text x={W + 22} y={234} className="rail-label">
        GND (0)
      </text>
      {els}
      <line x1={cx} y1={120} x2={cx} y2={140} stroke={out ? "var(--sig-high)" : "#60a5fa"} strokeWidth={3} />
      <line x1={cx} y1={130} x2={W + 10} y2={130} stroke={out ? "var(--sig-high)" : "#60a5fa"} strokeWidth={3} />
      <circle cx={W + 14} cy={130} r={9} fill={out ? "var(--sig-high)" : "var(--led-off)"} stroke="var(--part-stroke)" />
      <text x={W + 14} y={150} textAnchor="middle" className="rail-label">
        out
      </text>
    </svg>
  );
}
