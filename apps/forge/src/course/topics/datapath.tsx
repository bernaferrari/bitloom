import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import type { Text } from "../../i18n";
import { decode, OP_BY_NAME, regName } from "../../beta/isa";
import { sfx } from "../../ui/sound";
import type { TopicContent } from "../content";
import { Goal, T, useSolveWhen, useTx, type WidgetProps } from "../kit";
import {
  activeWires,
  BYPASS_PROG,
  canSwap,
  CONTROL_ROUNDS,
  cpiOf,
  cycleSig,
  depKey,
  deps,
  effectText,
  emptyTable,
  fill,
  FILL_PROG,
  HAZARD_PROG,
  judge,
  LOADUSE_PROG,
  LOOP,
  minNops,
  NOP,
  nopHazards,
  optLabel,
  PATHS,
  PC0,
  refFor,
  ROM_ROWS,
  runLoop,
  runProgram,
  schedule,
  show,
  SIG_NAME,
  SIGS,
  START,
  STAGES,
  step,
  SUM_ANSWER,
  SUM_LABELS,
  SUM_PROGRAM,
  TRAP_ROUNDS,
  WORDS,
  ZERO_CTL,
  type BranchSetup,
  type BypassPath,
  type Ctl,
  type Effect,
  type PI,
  type RomRow,
  type RomTable,
  type Round,
  type Sched,
  type Sig,
  type SlotPick,
  type Trace,
  type WireId,
} from "./datapath.logic";
import "./datapath.css";

/* ======================================================================
 *                         THE BETA DATAPATH (SVG)
 * ====================================================================== */

type CompId =
  | "pcsel"
  | "pc"
  | "pc4"
  | "imem"
  | "ctl"
  | "sxt"
  | "bradd"
  | "ra2sel"
  | "wasel"
  | "regfile"
  | "z"
  | "asel"
  | "bsel"
  | "alu"
  | "dmem"
  | "wdsel";
type Pt = [number, number];

interface WireDef {
  id: WireId;
  pts: Pt[];
  from: CompId;
  to: CompId;
  /** When the value reaches this wire during the animated clock cycle (0…MAX_STAGE). */
  stage: number;
  lab?: Pt;
  val?: (tr: Trace) => string;
  dots?: Pt[];
}

const num = (v: number) => String(v);
const MAX_STAGE = 8;

const WIRES: WireDef[] = [
  {
    id: "pcout",
    pts: [
      [115, 124],
      [115, 170],
    ],
    from: "pc",
    to: "imem",
    stage: 0,
    lab: [93, 158],
    val: (r) => num(r.pc),
  },
  {
    id: "pcadd",
    pts: [
      [115, 146],
      [185, 146],
      [185, 124],
    ],
    from: "pc",
    to: "pc4",
    stage: 0,
    dots: [[115, 146]],
  },
  {
    id: "ins",
    pts: [
      [180, 210],
      [210, 210],
    ],
    from: "imem",
    to: "imem",
    stage: 1,
  },
  {
    id: "op",
    pts: [
      [210, 445],
      [232, 445],
    ],
    from: "imem",
    to: "imem",
    stage: 1,
    dots: [[210, 445]],
  },
  {
    id: "pc4top",
    pts: [
      [185, 96],
      [185, 50],
    ],
    from: "pc4",
    to: "pcsel",
    stage: 1,
  },
  {
    id: "pc4br",
    pts: [
      [185, 84],
      [380, 84],
      [380, 96],
    ],
    from: "pc4",
    to: "bradd",
    stage: 2,
    lab: [290, 84],
    val: (r) => num(r.pc4),
    dots: [[185, 84]],
  },
  {
    id: "pc4wd",
    pts: [
      [185, 84],
      [812, 84],
      [812, 395],
      [820, 395],
    ],
    from: "pc4",
    to: "wdsel",
    stage: 2,
    lab: [740, 84],
    val: (r) => num(r.pc4),
    dots: [[185, 84]],
  },
  {
    id: "illop",
    pts: [
      [80, 38],
      [80, 50],
    ],
    from: "pcsel",
    to: "pcsel",
    stage: 2,
  },
  {
    id: "xadr",
    pts: [
      [45, 38],
      [45, 50],
    ],
    from: "pcsel",
    to: "pcsel",
    stage: 2,
  },
  {
    id: "fC",
    pts: [
      [210, 144],
      [240, 144],
    ],
    from: "imem",
    to: "sxt",
    stage: 2,
    dots: [[210, 144]],
  },
  {
    id: "fRa",
    pts: [
      [210, 195],
      [330, 195],
    ],
    from: "imem",
    to: "regfile",
    stage: 2,
    lab: [262, 195],
    val: (r) => regName(r.ra),
    dots: [[210, 195]],
  },
  {
    id: "fRb",
    pts: [
      [210, 235],
      [275, 235],
    ],
    from: "imem",
    to: "ra2sel",
    stage: 2,
    dots: [[210, 235]],
  },
  {
    id: "fRc2",
    pts: [
      [210, 255],
      [275, 255],
    ],
    from: "imem",
    to: "ra2sel",
    stage: 2,
    dots: [[210, 255]],
  },
  {
    id: "fRcW",
    pts: [
      [210, 255],
      [240, 255],
      [240, 290],
      [275, 290],
    ],
    from: "imem",
    to: "wasel",
    stage: 2,
    dots: [
      [210, 255],
      [240, 255],
    ],
  },
  {
    id: "xp",
    pts: [
      [258, 310],
      [275, 310],
    ],
    from: "wasel",
    to: "wasel",
    stage: 2,
  },
  {
    id: "ra2",
    pts: [
      [295, 245],
      [330, 245],
    ],
    from: "ra2sel",
    to: "regfile",
    stage: 3,
    lab: [312, 245],
    val: (r) => regName(r.ra2),
  },
  {
    id: "wa",
    pts: [
      [295, 300],
      [330, 300],
    ],
    from: "wasel",
    to: "regfile",
    stage: 3,
    lab: [312, 300],
    val: (r) => regName(r.wa),
  },
  {
    id: "sxt",
    pts: [
      [300, 144],
      [538, 144],
      [538, 300],
      [550, 300],
    ],
    from: "sxt",
    to: "bsel",
    stage: 3,
    lab: [350, 144],
    val: (r) => num(r.c),
  },
  {
    id: "sxtbr",
    pts: [
      [300, 144],
      [410, 144],
      [410, 126],
    ],
    from: "sxt",
    to: "bradd",
    stage: 3,
    dots: [[410, 144]],
  },
  {
    id: "rd1",
    pts: [
      [470, 210],
      [550, 210],
    ],
    from: "regfile",
    to: "asel",
    stage: 4,
    lab: [519, 210],
    val: (r) => num(r.rd1),
  },
  {
    id: "jt",
    pts: [
      [470, 210],
      [478, 210],
      [478, 10],
      [115, 10],
      [115, 50],
    ],
    from: "regfile",
    to: "pcsel",
    stage: 4,
    lab: [380, 10],
    val: (r) => num(r.jt),
    dots: [[478, 210]],
  },
  {
    id: "zin",
    pts: [
      [470, 210],
      [495, 210],
      [495, 226],
    ],
    from: "regfile",
    to: "z",
    stage: 4,
    dots: [[495, 210]],
  },
  {
    id: "rd2",
    pts: [
      [470, 280],
      [550, 280],
    ],
    from: "regfile",
    to: "bsel",
    stage: 4,
    lab: [514, 280],
    val: (r) => num(r.rd2),
  },
  {
    id: "rd2m",
    pts: [
      [470, 280],
      [490, 280],
      [490, 380],
      [690, 380],
    ],
    from: "regfile",
    to: "dmem",
    stage: 4,
    lab: [600, 380],
    val: (r) => num(r.rd2),
    dots: [[490, 280]],
  },
  {
    id: "br",
    pts: [
      [432, 111],
      [450, 111],
      [450, 22],
      [150, 22],
      [150, 50],
    ],
    from: "bradd",
    to: "pcsel",
    stage: 4,
    lab: [300, 22],
    val: (r) => num(r.br),
  },
  {
    id: "brA",
    pts: [
      [432, 111],
      [544, 111],
      [544, 185],
      [550, 185],
    ],
    from: "bradd",
    to: "asel",
    stage: 4,
    lab: [508, 111],
    val: (r) => num(r.br),
    dots: [[450, 111]],
  },
  {
    id: "aIn",
    pts: [
      [570, 200],
      [600, 200],
    ],
    from: "asel",
    to: "alu",
    stage: 5,
    lab: [585, 189],
    val: (r) => num(r.a),
  },
  {
    id: "bIn",
    pts: [
      [570, 290],
      [600, 290],
    ],
    from: "bsel",
    to: "alu",
    stage: 5,
    lab: [585, 301],
    val: (r) => num(r.b),
  },
  {
    id: "aluWd",
    pts: [
      [660, 245],
      [800, 245],
      [800, 420],
      [820, 420],
    ],
    from: "alu",
    to: "wdsel",
    stage: 6,
    lab: [738, 245],
    val: (r) => num(r.alu),
  },
  {
    id: "aluAdr",
    pts: [
      [660, 245],
      [675, 245],
      [675, 330],
      [690, 330],
    ],
    from: "alu",
    to: "dmem",
    stage: 6,
    lab: [675, 292],
    val: (r) => num(r.alu),
    dots: [[675, 245]],
  },
  {
    id: "mem",
    pts: [
      [740, 400],
      [740, 445],
      [820, 445],
    ],
    from: "dmem",
    to: "wdsel",
    stage: 7,
    lab: [780, 445],
    val: (r) => num(r.memRd),
  },
  {
    id: "wd",
    pts: [
      [840, 420],
      [862, 420],
      [862, 490],
      [420, 490],
      [420, 330],
    ],
    from: "wdsel",
    to: "regfile",
    stage: 8,
    lab: [640, 490],
    val: (r) => num(r.wd),
  },
  {
    id: "pcin",
    pts: [
      [115, 74],
      [115, 96],
    ],
    from: "pcsel",
    to: "pc",
    stage: 8,
    lab: [93, 85],
    val: (r) => num(r.pcNext),
  },
];

interface CompDef {
  id: CompId;
  kind: "rect" | "mux" | "muxh" | "alu";
  x: number;
  y: number;
  w: number;
  h: number;
  name: string[];
  at: Pt;
  sig?: Sig;
  sigAt?: Pt;
}

const COMPS: CompDef[] = [
  {
    id: "pcsel",
    kind: "muxh",
    x: 30,
    y: 50,
    w: 170,
    h: 24,
    name: [],
    at: [115, 66],
    sig: "pcsel",
    sigAt: [115, 66],
  },
  { id: "pc", kind: "rect", x: 75, y: 96, w: 80, h: 28, name: ["PC"], at: [115, 114] },
  { id: "pc4", kind: "rect", x: 166, y: 96, w: 38, h: 28, name: ["+4"], at: [185, 114] },
  {
    id: "imem",
    kind: "rect",
    x: 40,
    y: 170,
    w: 140,
    h: 80,
    name: ["Instruction", "Memory"],
    at: [110, 202],
  },
  { id: "ctl", kind: "rect", x: 232, y: 425, w: 110, h: 42, name: ["Control"], at: [287, 441] },
  { id: "sxt", kind: "rect", x: 240, y: 132, w: 60, h: 24, name: ["SXT(C)"], at: [270, 148] },
  { id: "bradd", kind: "rect", x: 360, y: 96, w: 72, h: 30, name: ["PC+4+4·C"], at: [396, 115] },
  {
    id: "ra2sel",
    kind: "mux",
    x: 275,
    y: 225,
    w: 20,
    h: 40,
    name: [],
    at: [285, 245],
    sig: "ra2sel",
    sigAt: [285, 219],
  },
  {
    id: "wasel",
    kind: "mux",
    x: 275,
    y: 280,
    w: 20,
    h: 40,
    name: [],
    at: [285, 300],
    sig: "wasel",
    sigAt: [285, 334],
  },
  {
    id: "regfile",
    kind: "rect",
    x: 330,
    y: 170,
    w: 140,
    h: 160,
    name: ["Register", "File"],
    at: [400, 246],
    sig: "werf",
    sigAt: [400, 187],
  },
  { id: "z", kind: "rect", x: 480, y: 226, w: 32, h: 22, name: ["Z"], at: [496, 241] },
  {
    id: "asel",
    kind: "mux",
    x: 550,
    y: 175,
    w: 20,
    h: 50,
    name: [],
    at: [560, 200],
    sig: "asel",
    sigAt: [578, 168],
  },
  {
    id: "bsel",
    kind: "mux",
    x: 550,
    y: 268,
    w: 20,
    h: 44,
    name: [],
    at: [560, 290],
    sig: "bsel",
    sigAt: [570, 326],
  },
  {
    id: "alu",
    kind: "alu",
    x: 600,
    y: 180,
    w: 60,
    h: 130,
    name: ["ALU"],
    at: [634, 249],
    sig: "alufn",
    sigAt: [636, 326],
  },
  {
    id: "dmem",
    kind: "rect",
    x: 690,
    y: 310,
    w: 100,
    h: 90,
    name: ["Data", "Memory"],
    at: [740, 350],
    sig: "mwr",
    sigAt: [740, 326],
  },
  {
    id: "wdsel",
    kind: "mux",
    x: 820,
    y: 380,
    w: 20,
    h: 80,
    name: [],
    at: [830, 420],
    sig: "wdsel",
    sigAt: [830, 474],
  },
];

const PORTS: [number, number, string, "start" | "end" | "middle"][] = [
  [336, 198, "RA1", "start"],
  [336, 248, "RA2", "start"],
  [336, 303, "WA", "start"],
  [464, 213, "RD1", "end"],
  [464, 283, "RD2", "end"],
  [420, 324, "WD", "middle"],
  [695, 334, "Adr", "start"],
  [695, 384, "WD", "start"],
  [740, 396, "RD", "middle"],
  [186, 206, "ID", "start"],
];

function shapeOf(c: CompDef) {
  const { x, y, w, h } = c;
  switch (c.kind) {
    case "rect":
      return <rect className="dp-shape" x={x} y={y} width={w} height={h} rx={7} />;
    case "mux":
      return (
        <polygon
          className="dp-shape"
          points={`${x},${y} ${x + w},${y + 6} ${x + w},${y + h - 6} ${x},${y + h}`}
        />
      );
    case "muxh":
      return (
        <polygon
          className="dp-shape"
          points={`${x},${y} ${x + w},${y} ${x + w - 20},${y + h} ${x + 20},${y + h}`}
        />
      );
    case "alu":
      return (
        <polygon
          className="dp-shape"
          points={`${x},${y} ${x + w},${y + 32} ${x + w},${y + h - 32} ${x},${y + h} ${x},${y + 78} ${x + 14},${y + 65} ${x},${y + 52}`}
        />
      );
  }
}

const pathD = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

function ValueTag({ at, text, tone }: { at: Pt; text: string; tone?: string }) {
  const w = Math.max(16, text.length * 5.6 + 8);
  return (
    <g className={`dp-val${tone ? " " + tone : ""}`} transform={`translate(${at[0]} ${at[1]})`}>
      <rect x={-w / 2} y={-7.5} width={w} height={15} rx={4} />
      <text y={3.2}>{text}</text>
    </g>
  );
}

type Mark = "done" | "hint" | "bad";

interface DPProps {
  /** wires used by the current control word */
  active: Set<WireId>;
  /** wires currently glowing */
  lit: Set<WireId>;
  ctl?: Ctl | null;
  tr?: Trace | null;
  opName?: string;
  instr?: string;
  onPick?: (c: CompId) => void;
  marks?: Partial<Record<CompId, Mark>>;
  shake?: { id: CompId; n: number } | null;
}

function Datapath({ active, lit, ctl, tr, opName, instr, onPick, marks = {}, shake }: DPProps) {
  const glow = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const litComp = new Set<CompId>();
  for (const w of WIRES)
    if (lit.has(w.id)) {
      litComp.add(w.from);
      litComp.add(w.to);
    }
  const wcls = (id: WireId) => (lit.has(id) ? "lit" : active.has(id) ? "armed" : "");
  return (
    <div className="dp-scroll">
      <svg
        className={`dp-svg${onPick ? " pickable" : ""}`}
        viewBox="0 0 880 500"
        role="img"
        aria-label="Beta datapath"
      >
        <defs>
          <filter id={glow} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* instruction bus */}
        <path d="M210 144 V445" className={`dp-bus ${wcls("ins")}`} />
        {WIRES.map((w) => (
          <path key={w.id} d={pathD(w.pts)} className={`dp-wire ${wcls(w.id)}`} />
        ))}
        <g filter={`url(#${glow})`}>
          {lit.has("ins") && <path d="M210 144 V445" className="dp-wire lit glow" />}
          {WIRES.filter((w) => lit.has(w.id)).map((w) => (
            <path key={w.id} d={pathD(w.pts)} className="dp-wire lit glow" />
          ))}
        </g>
        {WIRES.filter((w) => lit.has(w.id)).map((w) => (
          <path key={w.id} d={pathD(w.pts)} className="dp-flow" />
        ))}
        {WIRES.flatMap((w) =>
          (w.dots ?? []).map((p, i) => (
            <circle
              key={`${w.id}${i}`}
              cx={p[0]}
              cy={p[1]}
              r={3}
              className={`dp-dot ${wcls(w.id)}`}
            />
          )),
        )}
        {/* constants */}
        <text x={80} y={33} className={`dp-const ${wcls("illop")}`}>
          ILLOP
        </text>
        <text x={45} y={33} className={`dp-const ${wcls("xadr")}`}>
          XADR
        </text>
        <text x={254} y={313} className={`dp-const forge-end ${wcls("xp")}`}>
          XP
        </text>
        {COMPS.map((c) => {
          const m = marks[c.id];
          const cls = [
            "dp-comp",
            litComp.has(c.id) ? "lit" : "",
            m ?? "",
            c.id === "ctl" ? "ctl" : "",
          ].join(" ");
          const shaking = shake?.id === c.id;
          return (
            <g
              key={c.id + (shaking ? `s${shake!.n}` : "")}
              className={cls + (shaking ? " shake" : "")}
              onClick={onPick ? () => onPick(c.id) : undefined}
            >
              <rect
                className="dp-hit"
                x={c.x - 8}
                y={c.y - 8}
                width={c.w + 16}
                height={c.h + 16}
                rx={10}
              />
              {shapeOf(c)}
              {c.name.map((line, i) => (
                <text key={i} x={c.at[0]} y={c.at[1] + i * 13} className="dp-name">
                  {c.id === "z" && tr && lit.has("zin") ? `Z=${tr.z}` : line}
                </text>
              ))}
              {c.id === "ctl" && (
                <text x={287} y={457} className="dp-sig-t">
                  <tspan className="v">{opName ?? "opcode"}</tspan>
                </text>
              )}
              {c.sig && c.sigAt && (
                <text x={c.sigAt[0]} y={c.sigAt[1] + 3} className="dp-sig-t">
                  {SIG_NAME[c.sig]}
                  {ctl && <tspan className="v"> {optLabel(c.sig, ctl[c.sig])}</tspan>}
                </text>
              )}
            </g>
          );
        })}
        {PORTS.map(([x, y, s, a], i) => (
          <text key={i} x={x} y={y} className="dp-port" textAnchor={a}>
            {s}
          </text>
        ))}
        {tr && instr && lit.has("ins") && <ValueTag at={[110, 268]} text={instr} tone="bus" />}
        {tr &&
          WIRES.map((w) =>
            w.val && w.lab && lit.has(w.id) && !(w.id === "aluAdr" && lit.has("aluWd")) ? (
              <ValueTag key={w.id} at={w.lab} text={w.val(tr)} />
            ) : null,
          )}
      </svg>
    </div>
  );
}

/** Steps the clock-cycle animation: stage t = -1 (idle) … MAX_STAGE (done). */
function useStager(ms = 190) {
  const [t, setT] = useState(-1);
  useEffect(() => {
    if (t < 0 || t >= MAX_STAGE) return;
    const id = setTimeout(() => {
      sfx("tick");
      setT(t + 1);
    }, ms);
    return () => clearTimeout(id);
  }, [t, ms]);
  return { t, run: () => setT(0), reset: () => setT(-1), done: t >= MAX_STAGE };
}
const litAt = (active: Set<WireId>, t: number) =>
  new Set(WIRES.filter((w) => active.has(w.id) && w.stage <= t).map((w) => w.id));

/* ---------- small shared bits ---------- */

function MachineChips({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className="dp-chips">
      {items.map(([k, v]) => (
        <span key={k} className="dp-chip">
          <i>{k}</i>
          <b>{v}</b>
        </span>
      ))}
    </div>
  );
}

const startChips = (): [string, ReactNode][] => [
  ["R1", 5],
  ["R2", 7],
  ["R3", 0],
  ["R6", 40],
  ["Mem[8]", 42],
  ["PC", PC0],
];

function EffectList({ list, tone }: { list: Effect[]; tone?: "good" | "bad" }) {
  return (
    <div className={`dp-effects ${tone ?? ""}`}>
      {list.map((e, i) => (
        <span key={i} className="mono">
          {effectText(e)}
        </span>
      ))}
    </div>
  );
}

/* ======================================================================
 *                  BETA 1 · FOLLOW THE INSTRUCTION
 * ====================================================================== */

type FollowKey = "ADD" | "ADDC" | "LD" | "ST" | "BEQ" | "JMP";
const FOLLOW: Record<FollowKey, { word: number; steps: CompId[][]; fact: Text }> = {
  ADD: {
    word: WORDS.ADD,
    steps: [
      ["pc"],
      ["imem", "pc4"],
      ["ra2sel"],
      ["regfile"],
      ["asel", "bsel"],
      ["alu"],
      ["wdsel"],
      ["wasel", "regfile"],
      ["pcsel"],
    ],
    fact: T(
      "ADD reads two registers, adds them and writes the answer back. Data memory sits idle the whole time.",
      "ADD lê dois registradores, soma e escreve a resposta de volta. A memória de dados fica parada o tempo todo.",
    ),
  },
  ADDC: {
    word: WORDS.ADDC,
    steps: [
      ["pc"],
      ["imem", "pc4"],
      ["regfile", "sxt"],
      ["asel", "bsel"],
      ["alu"],
      ["wdsel"],
      ["wasel", "regfile"],
      ["pcsel"],
    ],
    fact: T(
      "ADDC swaps register Rb for the constant hidden inside the instruction. Picking between them is BSEL's whole job.",
      "ADDC troca o registrador Rb pela constante escondida dentro da instrução. Escolher entre os dois é todo o trabalho do BSEL.",
    ),
  },
  LD: {
    word: WORDS.LD,
    steps: [
      ["pc"],
      ["imem", "pc4"],
      ["regfile", "sxt"],
      ["asel", "bsel"],
      ["alu"],
      ["dmem"],
      ["wdsel"],
      ["wasel", "regfile"],
      ["pcsel"],
    ],
    fact: T(
      "LD takes the longest trip of all: through the ALU to compute the address, then through data memory. Its path decides how fast the clock can tick!",
      "LD faz a viagem mais longa: passa pela ULA para calcular o endereço e depois pela memória de dados. O caminho dele decide a velocidade do clock!",
    ),
  },
  ST: {
    word: WORDS.ST,
    steps: [
      ["pc"],
      ["imem", "pc4"],
      ["ra2sel"],
      ["regfile", "sxt"],
      ["asel", "bsel"],
      ["alu"],
      ["dmem"],
      ["pcsel"],
    ],
    fact: T(
      "ST is the only instruction that writes memory, and it writes no register at all. RA2SEL picks Rc so its value can travel to memory.",
      "ST é a única instrução que escreve na memória, e não escreve nenhum registrador. O RA2SEL escolhe Rc para o valor dele ir até a memória.",
    ),
  },
  BEQ: {
    word: WORDS.BEQ,
    steps: [
      ["pc"],
      ["imem", "pc4"],
      ["regfile", "sxt"],
      ["z", "bradd"],
      ["pcsel", "wdsel"],
      ["wasel", "regfile"],
    ],
    fact: T(
      "BEQ asks Z: 'is Ra zero?' Then PCSEL picks the branch target or PC+4. The ALU gets to take a nap.",
      "BEQ pergunta ao Z: 'Ra é zero?' Então o PCSEL escolhe o alvo do desvio ou PC+4. A ULA pode tirar uma soneca.",
    ),
  },
  JMP: {
    word: WORDS.JMP,
    steps: [["pc"], ["imem", "pc4"], ["regfile"], ["pcsel", "wdsel"], ["wasel", "regfile"]],
    fact: T(
      "JMP sends Ra's value straight into the PC and saves PC+4 in Rc, so the program can come back later. That's how procedures return.",
      "JMP manda o valor de Ra direto para o PC e guarda PC+4 em Rc, para o programa poder voltar depois. É assim que procedimentos retornam.",
    ),
  },
};

const CAPTION: Record<CompId, Text> = {
  pc: T("PC: remembers where we are in the program.", "PC: lembra onde estamos no programa."),
  imem: T(
    "Instruction memory: hands over the instruction stored at that address.",
    "Memória de instruções: entrega a instrução guardada naquele endereço.",
  ),
  pc4: T(
    "+4 adder: works out the address of the next instruction.",
    "Somador +4: calcula o endereço da próxima instrução.",
  ),
  regfile: T(
    "Register file: reads (or writes) the registers named in the instruction.",
    "Banco de registradores: lê (ou escreve) os registradores citados na instrução.",
  ),
  ra2sel: T(
    "RA2SEL: decides whether Rb or Rc names the second register to read.",
    "RA2SEL: decide se Rb ou Rc é o segundo registrador a ler.",
  ),
  sxt: T(
    "Sign-extend: stretches the 16-bit constant to 32 bits, keeping its sign.",
    "Extensão de sinal: estica a constante de 16 bits para 32, mantendo o sinal.",
  ),
  asel: T("ASEL: chooses the ALU's A input.", "ASEL: escolhe a entrada A da ULA."),
  bsel: T(
    "BSEL: chooses register Rb or the constant for the ALU's B input.",
    "BSEL: escolhe o registrador Rb ou a constante para a entrada B da ULA.",
  ),
  alu: T("ALU: does the arithmetic.", "ULA: faz a conta."),
  dmem: T(
    "Data memory: reads or writes a word at the address the ALU computed.",
    "Memória de dados: lê ou escreve uma palavra no endereço calculado pela ULA.",
  ),
  wdsel: T(
    "WDSEL: chooses what gets written back: PC+4, the ALU result or memory data.",
    "WDSEL: escolhe o que será escrito: PC+4, o resultado da ULA ou o dado da memória.",
  ),
  wasel: T(
    "WASEL: chooses which register receives it: Rc (or XP for traps).",
    "WASEL: escolhe qual registrador recebe: Rc (ou XP em exceções).",
  ),
  pcsel: T(
    "PCSEL: chooses the next PC. Then the clock ticks!",
    "PCSEL: escolhe o próximo PC. Aí o clock bate!",
  ),
  bradd: T(
    "Branch adder: computes PC+4+4·C, where the branch would go.",
    "Somador de desvio: calcula PC+4+4·C, para onde o desvio iria.",
  ),
  z: T("Z: checks whether Ra is zero.", "Z: verifica se Ra é zero."),
  ctl: T(
    "Control: reads the opcode and sets every switch. It's always busy, so follow the data instead!",
    "Controle: lê o opcode e ajusta todas as chaves. Ele está sempre ocupado, então siga os dados!",
  ),
};

function DpFollow({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [key, setKey] = useState<FollowKey | null>(null);
  const [stepI, setStepI] = useState(0);
  const [got, setGot] = useState<CompId[]>([]);
  const [reached, setReached] = useState<CompId[]>([]);
  const [traced, setTraced] = useState<FollowKey[]>([]);
  const [shake, setShake] = useState<{ id: CompId; n: number } | null>(null);
  const [miss, setMiss] = useState(0);
  const [msg, setMsg] = useState<{ text: Text; tone: "good" | "bad" | "" } | null>(null);
  useSolveWhen(traced.length >= 3, onSolve, solved);

  const f = key ? FOLLOW[key] : null;
  const ref = useMemo(() => (key ? fill(refFor(key)) : null), [key]);
  const active = useMemo(() => (ref ? activeWires(ref) : new Set<WireId>()), [ref]);
  const tr = useMemo(() => (f && ref ? step(START(), f.word, ref).tr : null), [f, ref]);
  const finished = !!f && stepI >= f.steps.length;
  const lit = new Set(
    WIRES.filter((w) => active.has(w.id) && reached.includes(w.from) && reached.includes(w.to)).map(
      (w) => w.id,
    ),
  );

  const choose = (k: FollowKey) => {
    sfx("click");
    setKey(k);
    setStepI(0);
    setGot([]);
    setReached([]);
    setMiss(0);
    setMsg({
      text: T(
        "Where does every instruction start? Tap it.",
        "Onde toda instrução começa? Toque nela.",
      ),
      tone: "",
    });
  };

  const pick = (c: CompId) => {
    if (!f || !key) {
      setMsg({
        text: T("First choose an instruction above.", "Primeiro escolha uma instrução acima."),
        tone: "bad",
      });
      return;
    }
    if (finished) return;
    const group = f.steps[stepI];
    if (group.includes(c) && !got.includes(c)) {
      const g2 = [...got, c];
      setReached((r) => (r.includes(c) ? r : [...r, c]));
      setMsg({ text: CAPTION[c], tone: "good" });
      setMiss(0);
      if (g2.length === group.length) {
        setGot([]);
        setStepI(stepI + 1);
        if (stepI + 1 === f.steps.length) {
          setTraced((x) => (x.includes(key) ? x : [...x, key]));
          setMsg({ text: f.fact, tone: "good" });
          sfx("unlock");
        } else sfx("connect");
      } else {
        setGot(g2);
        sfx("connect");
      }
      return;
    }
    if (c === "ctl") {
      setMsg({ text: CAPTION.ctl, tone: "" });
      return;
    }
    const later = f.steps.slice(stepI + 1).some((g) => g.includes(c));
    const before = reached.includes(c) || got.includes(c);
    setMsg({
      text: later
        ? T(
            "That part is used, but not yet. What does the data reach first?",
            "Essa peça é usada, mas ainda não. Aonde os dados chegam primeiro?",
          )
        : before
          ? T(
              "Already visited. Where does the data go next?",
              "Já passou por aí. Para onde os dados vão agora?",
            )
          : T(`${key} doesn't use this part at all.`, `${key} nem usa essa peça.`),
      tone: "bad",
    });
    setShake({ id: c, n: (shake?.n ?? 0) + 1 });
    setMiss(miss + 1);
    sfx("fail");
  };

  const marks: Partial<Record<CompId, Mark>> = {};
  for (const c of reached) marks[c] = "done";
  if (f && !finished && miss >= 2)
    for (const c of f.steps[stepI]) if (!got.includes(c)) marks[c] = "hint";

  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Pick an instruction, then tap the parts of the Beta it travels through, in order. Trace 3 different instructions.",
          "Escolha uma instrução e toque nas peças do Beta por onde ela passa, em ordem. Trace 3 instruções diferentes.",
        )}
        done={solved}
        sub={`${Math.min(traced.length, 3)}/3`}
      />
      <div className="w-row">
        {(Object.keys(FOLLOW) as FollowKey[]).map((k) => (
          <button
            key={k}
            className={`dp-pick${key === k ? " on" : ""}${traced.includes(k) ? " got" : ""}`}
            onClick={() => choose(k)}
          >
            {traced.includes(k) && <span className="tick">✓</span>}
            {k}
          </button>
        ))}
      </div>
      {f && key && (
        <div className="dp-instr">
          <b className="mono">{show(f.word, PC0)}</b>
          <span>{OP_BY_NAME.get(key)?.desc}</span>
          <span className="dp-steps">
            {f.steps.map((_, i) => (
              <i key={i} className={i < stepI ? "on" : i === stepI ? "cur" : ""} />
            ))}
          </span>
        </div>
      )}
      <Datapath
        active={active}
        lit={lit}
        tr={tr}
        instr={f ? show(f.word, PC0) : undefined}
        opName={key ?? undefined}
        onPick={pick}
        marks={marks}
        shake={shake}
      />
      <p className={`dp-msg ${msg?.tone ?? ""}`}>
        {msg
          ? t(msg.text)
          : t(
              T(
                "Tip: wires light up as the data reaches them, with the real values on them (R1 = 5, R2 = 7).",
                "Dica: os fios acendem quando os dados passam, mostrando os valores reais (R1 = 5, R2 = 7).",
              ),
            )}
      </p>
    </div>
  );
}

/* ======================================================================
 *              BETA 2 & 4 · BE THE CONTROL UNIT (rounds)
 * ====================================================================== */

function SigToggle({
  s,
  v,
  state,
  onTap,
}: {
  s: Sig;
  v: Ctl[Sig];
  state?: "bad" | "dc" | "good";
  onTap?: () => void;
}) {
  const on = s !== "alufn" && v !== 0;
  return (
    <button
      className={`dp-sig${on ? " on" : ""}${state ? " " + state : ""}`}
      onClick={onTap}
      disabled={!onTap}
    >
      <small>{SIG_NAME[s]}</small>
      <b>{state === "dc" ? "X" : optLabel(s, v)}</b>
      {s !== "alufn" && s !== "werf" && s !== "mwr" && state !== "dc" && <i>{v}</i>}
    </button>
  );
}

const ROUND_TEXT: Record<string, Text> = {
  ILLOP: T(
    "Opcode 000001 — no such instruction exists! The Beta must call the operating system for help.",
    "Opcode 000001 — essa instrução não existe! O Beta precisa chamar o sistema operacional.",
  ),
  IRQ: T(
    "⚡ A key was pressed: interrupt! The ADD that was just fetched must NOT run. Jump to the interrupt handler instead.",
    "⚡ Uma tecla foi apertada: interrupção! O ADD recém-buscado NÃO deve rodar. Pule para o tratador de interrupções.",
  ),
};

function RoundsWidget({
  onSolve,
  solved,
  rounds,
  goal,
  note,
}: WidgetProps & { rounds: Round[]; goal: Text; note: Text }) {
  const t = useTx();
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(0);
  const [ctl, setCtl] = useState<Ctl>({ ...ZERO_CTL });
  const [verdict, setVerdict] = useState<ReturnType<typeof judge> | null>(null);
  const [pending, setPending] = useState(false);
  const stager = useStager();
  const round = rounds[idx];
  const res = useMemo(() => judge(round, ctl), [round, ctl]);
  const active = useMemo(() => activeWires(ctl), [ctl]);
  useSolveWhen(done >= rounds.length, onSolve, solved);

  useEffect(() => {
    if (!pending || !stager.done) return;
    setPending(false);
    setVerdict(res);
    if (res.ok) {
      sfx("pass");
      setDone((d) => Math.max(d, idx + 1));
    } else sfx("fail");
  }, [pending, stager.done, res, idx]);

  const tap = (s: Sig) => {
    sfx("tick");
    setCtl(cycleSig(ctl, s));
    setVerdict(null);
    setPending(false);
    stager.reset();
  };
  const run = () => {
    sfx("click");
    setVerdict(null);
    setPending(true);
    stager.run();
  };
  const go = (i: number) => {
    setIdx(i);
    setCtl({ ...ZERO_CTL });
    setVerdict(null);
    setPending(false);
    stager.reset();
  };
  const lit = stager.t >= 0 ? litAt(active, stager.t) : new Set<WireId>();
  const name = round.irq ? "IRQ" : round.key === "ILLOP" ? "???" : round.key;
  const special = round.key === "ILLOP" ? ROUND_TEXT.ILLOP : round.irq ? ROUND_TEXT.IRQ : null;
  const instr = round.key === "ILLOP" ? "opcode 000001 ???" : show(round.word, PC0);
  const sigState = (s: Sig): "bad" | "dc" | undefined => {
    if (!verdict) return undefined;
    if (!verdict.ok && verdict.wrong.includes(s)) return "bad";
    if (verdict.ok && round.ref[s] === undefined) return "dc";
    return undefined;
  };

  return (
    <div className="forge-w">
      <Goal text={goal} done={solved} sub={`${Math.min(done, rounds.length)}/${rounds.length}`} />
      <div className="w-row ">
        {rounds.map((r, i) => (
          <button
            key={r.key}
            className={`dp-pick sm${i === idx ? " on" : ""}${i < done ? " got" : ""}`}
            disabled={i > done}
            onClick={() => go(i)}
          >
            {i < done && <span className="tick">✓</span>}
            {r.irq ? "IRQ" : r.key === "ILLOP" ? "ILLOP" : r.key}
          </button>
        ))}
      </div>
      <div className={`dp-instr${round.irq || round.key === "ILLOP" ? " trap" : ""}`}>
        <b className="mono">{round.irq ? `⚡ IRQ · ${instr}` : instr}</b>
        <span>{special ? t(special) : OP_BY_NAME.get(round.key)?.desc}</span>
        <MachineChips items={startChips()} />
      </div>
      <Datapath
        active={active}
        lit={lit}
        ctl={ctl}
        tr={stager.t >= 0 ? res.tr : null}
        instr={instr}
        opName={name}
      />
      <div className="dp-sigs">
        {SIGS.map((s) => (
          <SigToggle key={s} s={s} v={ctl[s]} state={sigState(s)} onTap={() => tap(s)} />
        ))}
      </div>
      <div className="w-row">
        <button className="btn go" onClick={run} disabled={pending}>
          ▶ {t(T("Run one clock cycle", "Rodar um ciclo de clock"))}
        </button>
        {verdict?.ok && idx < rounds.length - 1 && (
          <button className="btn primary" onClick={() => go(idx + 1)}>
            {t(T("Next instruction", "Próxima instrução"))} →
          </button>
        )}
      </div>
      {verdict && (
        <div className={`dp-verdict ${verdict.ok ? "good" : "bad"}`}>
          {verdict.ok ? (
            <>
              <b>
                ✓{" "}
                {t(
                  T(
                    "Correct! The datapath did exactly the right thing.",
                    "Correto! O datapath fez exatamente a coisa certa.",
                  ),
                )}
              </b>
              <EffectList list={verdict.got} tone="good" />
              {round.ref && SIGS.some((s) => round.ref[s] === undefined) && (
                <span className="w-note">
                  {t(
                    T(
                      "Switches marked X were 'don't care': this instruction ignores them.",
                      "Chaves marcadas com X eram 'tanto faz': esta instrução as ignora.",
                    ),
                  )}
                </span>
              )}
            </>
          ) : verdict.lucky ? (
            <>
              <b>
                ≈{" "}
                {t(
                  T(
                    "Same result this time — but only by luck!",
                    "Mesmo resultado desta vez — mas só por sorte!",
                  ),
                )}
              </b>
              <span>
                {t(
                  T(
                    "With other register values these switches would break things:",
                    "Com outros valores nos registradores estas chaves dariam errado:",
                  ),
                )}{" "}
                <b className="mono">{verdict.wrong.map((s) => SIG_NAME[s]).join(", ")}</b>
              </span>
            </>
          ) : (
            <>
              <b>✗ {t(T("Not quite. Compare:", "Ainda não. Compare:"))}</b>
              <div className="dp-compare">
                <div>
                  <small>{t(T("Should happen", "Deveria acontecer"))}</small>
                  <EffectList list={verdict.exp} tone="good" />
                </div>
                <div>
                  <small>{t(T("Your switches did", "Suas chaves fizeram"))}</small>
                  <EffectList list={verdict.got} tone="bad" />
                </div>
              </div>
              <span className="w-note">
                {t(
                  T(
                    `${verdict.wrong.length} switch${verdict.wrong.length === 1 ? " is" : "es are"} wrong (marked in red).`,
                    `${verdict.wrong.length} chave${verdict.wrong.length === 1 ? " está errada" : "s estão erradas"} (em vermelho).`,
                  ),
                )}
              </span>
            </>
          )}
        </div>
      )}
      <p className="w-note">{t(note)}</p>
    </div>
  );
}

function DpControl(p: WidgetProps) {
  return (
    <RoundsWidget
      {...p}
      rounds={CONTROL_ROUNDS}
      goal={T(
        "You are the control unit! Tap the switches so each instruction does the right thing, then run the clock. Get all 6 right.",
        "Você é a unidade de controle! Toque nas chaves para cada instrução fazer a coisa certa e rode o clock. Acerte as 6.",
      )}
      note={T(
        "Tap a switch to cycle its value. Dashed wires show where your settings will send data; ▶ runs it with real numbers.",
        "Toque numa chave para trocar o valor. Fios tracejados mostram para onde suas chaves mandam os dados; ▶ roda com números reais.",
      )}
    />
  );
}

function DpTrap(p: WidgetProps) {
  return (
    <RoundsWidget
      {...p}
      rounds={TRAP_ROUNDS}
      goal={T(
        "Something unexpected happened! Set the switches so the Beta saves PC+4 in XP and jumps to the right handler. Handle both cases.",
        "Algo inesperado aconteceu! Ajuste as chaves para o Beta guardar PC+4 em XP e pular para o tratador certo. Resolva os dois casos.",
      )}
      note={T(
        "ILLOP = address 4 (unknown opcode), XADR = address 8 (interrupt). XP is register R30.",
        "ILLOP = endereço 4 (opcode desconhecido), XADR = endereço 8 (interrupção). XP é o registrador R30.",
      )}
    />
  );
}

/* ======================================================================
 *                    BETA 3 · PROGRAM THE CONTROL ROM
 * ====================================================================== */

function DpRom({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [table, setTable] = useState<RomTable>(emptyTable);
  const run = useMemo(() => runProgram(table), [table]);
  const [k, setK] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const n = run.steps.length;
  const finished = k >= n;
  useSolveWhen(finished && run.ok, onSolve, solved);

  useEffect(() => {
    if (!playing) return;
    if (k >= n) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setK(k + 1), 380);
    return () => clearTimeout(id);
  }, [playing, k, n]);
  useEffect(() => {
    if (finished && !run.ok) sfx("fail");
  }, [finished, run.ok]);

  const edit = (row: RomRow, s: Sig) => {
    sfx("tick");
    setTable({ ...table, [row]: cycleSig(table[row], s) });
    setK(-1);
    setPlaying(false);
  };
  const cur = k >= 0 && k < n ? run.steps[k] : null;
  const after = cur ? (run.steps[k + 1]?.m ?? run.final) : finished ? run.final : run.steps[0]?.m;
  const ctl = cur ? (cur.row ? table[cur.row] : fill(refFor("ILLOP"))) : null;
  const active = ctl ? activeWires(ctl) : new Set<WireId>();
  const regs = after?.regs ?? [];
  const mem = after?.mem ?? {};

  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Fill the control ROM: one row of switches per instruction. Then run the program — it must leave 6 + 11 + 25 = 42 in Mem[96].",
          "Preencha a ROM de controle: uma linha de chaves por instrução. Depois rode o programa — ele deve deixar 6 + 11 + 25 = 42 em Mem[96].",
        )}
        done={solved}
      />
      <div className="dp-scroll">
        <table className="dp-rom">
          <thead>
            <tr>
              <th />
              {SIGS.map((s) => (
                <th key={s}>{SIG_NAME[s]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROM_ROWS.map((row) => (
              <tr key={row} className={cur?.row === row ? "cur" : ""}>
                <th className="mono">{row}</th>
                {SIGS.map((s) => {
                  const v = table[row][s];
                  return (
                    <td key={s}>
                      <button
                        className={`dp-cellbtn${s !== "alufn" && v !== 0 ? " on" : ""}`}
                        onClick={() => edit(row, s)}
                      >
                        {optLabel(s, v)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="w-split">
        <div className="dp-listing">
          {SUM_PROGRAM.map((w, i) => {
            const pc = i * 4;
            const opn = w === 0 ? "" : (decode(w).op?.name ?? "");
            const text = w === 0 ? "HALT()" : show(w, pc, SUM_LABELS);
            return (
              <div key={i} className={`dp-line${cur?.tr.pc === pc ? " cur" : ""}`}>
                <span className="addr">{pc}</span>
                <span className="lbl">{SUM_LABELS.get(pc) ? SUM_LABELS.get(pc) + ":" : ""}</span>
                <span className="mono">{text}</span>
                {opn && text.split("(")[0] !== opn && <span className="tag">{opn}</span>}
              </div>
            );
          })}
        </div>
        <div className="w-col">
          <MachineChips
            items={[
              [t(T("cycle", "ciclo")), Math.max(0, Math.min(k + 1, n))],
              ["R1 (i)", regs[1] ?? 0],
              ["R2 (sum)", regs[2] ?? 0],
              ["R3 (count)", regs[3] ?? 0],
              ["R4", regs[4] ?? 0],
            ]}
          />
          <MachineChips
            items={[
              ["Mem[64]", mem[64] ?? 0],
              ["Mem[68]", mem[68] ?? 0],
              ["Mem[72]", mem[72] ?? 0],
              [
                "Mem[96]",
                <span className={mem[96] === SUM_ANSWER ? "good" : ""}>{mem[96] ?? 0}</span>,
              ],
            ]}
          />
          <div className="w-row">
            <button
              className="btn go"
              onClick={() => {
                sfx("click");
                if (finished) setK(0);
                else if (k < 0) setK(0);
                setPlaying(true);
              }}
              disabled={playing}
            >
              ▶ {t(T("Run", "Rodar"))}
            </button>
            <button
              className="btn"
              onClick={() => (setPlaying(false), setK(Math.min(k + 1, n)))}
              disabled={finished}
            >
              ⏭ {t(T("Step", "Passo"))}
            </button>
            <button
              className="btn ghost"
              onClick={() => (setPlaying(false), setK(n))}
              disabled={finished}
            >
              ⏩
            </button>
            <button className="btn ghost" onClick={() => (setPlaying(false), setK(-1))}>
              ⟲
            </button>
          </div>
        </div>
      </div>
      <Datapath
        active={active}
        lit={active}
        ctl={ctl}
        tr={cur?.tr ?? null}
        instr={cur ? show(cur.tr.word, cur.tr.pc, SUM_LABELS) : undefined}
        opName={cur?.row ?? undefined}
      />
      {finished && (
        <div className={`dp-verdict ${run.ok ? "good" : "bad"}`}>
          {run.ok ? (
            <b>
              ✓{" "}
              {t(
                T(
                  `Mem[96] = 42 after ${n} cycles. Your control ROM runs real programs!`,
                  `Mem[96] = 42 depois de ${n} ciclos. Sua ROM de controle roda programas de verdade!`,
                ),
              )}
            </b>
          ) : run.reason === "timeout" ? (
            <b>
              ✗{" "}
              {t(
                T(
                  "The program never reached HALT — it's stuck in a loop or wandering. Check the branch row and who writes R3.",
                  "O programa nunca chegou ao HALT — ficou preso num laço ou perdido. Confira a linha do desvio e quem escreve R3.",
                ),
              )}
            </b>
          ) : run.reason === "offend" ? (
            <b>
              ✗{" "}
              {t(
                T(
                  "The PC jumped outside the program. Check PCSEL.",
                  "O PC pulou para fora do programa. Confira o PCSEL.",
                ),
              )}
            </b>
          ) : (
            <b>
              ✗{" "}
              {t(
                T(
                  `It halted, but Mem[96] = ${run.final.mem[96] ?? 0} and R2 = ${run.final.regs[2]}. Step through and find the first instruction that misbehaves.`,
                  `Parou, mas Mem[96] = ${run.final.mem[96] ?? 0} e R2 = ${run.final.regs[2]}. Vá passo a passo e ache a primeira instrução que erra.`,
                ),
              )}
            </b>
          )}
        </div>
      )}
      <p className="w-note">
        {t(
          T(
            "CMOVE(c, Rx) is ADDC(R31, c, Rx) and BR(loop) is BEQ(R31, loop, R31), so they use those rows. R31 always reads 0.",
            "CMOVE(c, Rx) é ADDC(R31, c, Rx) e BR(loop) é BEQ(R31, loop, R31), então usam essas linhas. R31 sempre vale 0.",
          ),
        )}
      </p>
    </div>
  );
}

/* ======================================================================
 *                        PIPELINE DIAGRAM (SVG)
 * ====================================================================== */

interface GCell {
  s: string;
  cls: string;
}
interface GRow {
  label: string;
  tag?: string;
  cells: Record<number, GCell>;
  cls?: string;
}
interface GArrow {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  ok: boolean;
  /** horizontal nudge so several arrows in one column don't overlap */
  dx?: number;
}

function PipeGrid({
  rows,
  cycles,
  cw = 40,
  ch = 34,
  lw = 150,
  onCell,
  onCol,
  colHi,
  shake,
  arrows = [],
}: {
  rows: GRow[];
  cycles: number;
  cw?: number;
  ch?: number;
  lw?: number;
  onCell?: (r: number, c: number) => void;
  onCol?: (c: number) => void;
  colHi?: number;
  shake?: { key: string; n: number } | null;
  arrows?: GArrow[];
}) {
  const mk = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const H0 = onCol ? 36 : 26;
  const W = lw + cycles * cw + 6;
  const H = H0 + rows.length * ch + 6;
  const cx = (c: number) => lw + (c - 1) * cw + cw / 2;
  const cy = (r: number) => H0 + r * ch + ch / 2;
  const small = ch < 30;
  return (
    <div className="dp-scroll">
      <svg
        className={`dp-grid${small ? " small" : ""}`}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
      >
        <defs>
          <marker
            id={`${mk}ok`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" className="dp-arrowhead ok" />
          </marker>
          <pattern
            id={`${mk}hatch`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="6" fill="var(--forge-paint-result-wash)" />
            <rect width="2.5" height="6" fill="var(--forge-paint-result-line)" />
          </pattern>
          <marker
            id={`${mk}bad`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" className="dp-arrowhead bad" />
          </marker>
        </defs>
        {colHi !== undefined && (
          <rect className="dp-colhi" x={lw + (colHi - 1) * cw} y={0} width={cw} height={H} rx={6} />
        )}
        {Array.from({ length: cycles }, (_, i) => i + 1).map((c) => {
          const key = `col:${c}`;
          const sh = shake?.key === key;
          return (
            <g
              key={c + (sh ? `s${shake!.n}` : "")}
              className={`dp-colh${onCol ? " tap" : ""}${sh ? " shake" : ""}`}
              onClick={onCol ? () => onCol(c) : undefined}
            >
              <rect x={lw + (c - 1) * cw + 2} y={2} width={cw - 4} height={H0 - 6} rx={5} />
              <text x={cx(c)} y={H0 / 2 + 3}>
                {c}
              </text>
            </g>
          );
        })}
        {rows.map((row, r) => (
          <g key={r} className={`dp-prow ${row.cls ?? ""}`}>
            <text x={6} y={cy(r) + 4} className="dp-plabel">
              {row.label}
            </text>
            {row.tag && (
              <text x={lw - 6} y={cy(r) + 4} className="dp-ptag" textAnchor="end">
                {row.tag}
              </text>
            )}
            {Array.from({ length: cycles }, (_, i) => i + 1).map((c) => {
              const cell = row.cells[c];
              const key = `${r}:${c}`;
              const sh = shake?.key === key;
              return (
                <g
                  key={c + (sh ? `s${shake!.n}` : "")}
                  className={`dp-cell ${cell ? cell.cls : "empty"}${onCell && !cell ? " tap" : ""}${sh ? " shake" : ""}`}
                  onClick={onCell ? () => onCell(r, c) : undefined}
                >
                  <rect
                    x={lw + (c - 1) * cw + 2}
                    y={H0 + r * ch + 2}
                    width={cw - 4}
                    height={ch - 4}
                    rx={small ? 4 : 7}
                    fill={cell?.cls.includes("stall") ? `url(#${mk}hatch)` : undefined}
                  />
                  {cell && (
                    <text x={cx(c)} y={cy(r) + (small ? 3.5 : 4)}>
                      {cell.s}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {arrows.map((a, i) => {
          const x1 = cx(a.c1);
          const y1 = cy(a.r1) + ch / 2 - 5;
          const x2 = cx(a.c2);
          const y2 = cy(a.r2) - ch / 2 + 4;
          const dx = a.dx ?? 6;
          const d =
            a.c1 === a.c2
              ? `M${x1 + dx} ${y1} L${x2 + dx} ${y2}`
              : `M${x1} ${y1} C${x1} ${(y1 + y2) / 2 + 10}, ${x2} ${(y1 + y2) / 2 - 10}, ${x2} ${y2}`;
          return (
            <path
              key={i}
              d={d}
              className={`dp-parrow ${a.ok ? "ok" : "bad"}`}
              markerEnd={`url(#${mk}${a.ok ? "ok" : "bad"})`}
            />
          );
        })}
      </svg>
    </div>
  );
}

/** Grid rows from an interlocked schedule (stalls shown as hatched repeats). */
function schedRows(
  prog: PI[],
  s: Sched,
  opts: { errRf?: Set<number>; annul?: Set<number>; tags?: Record<number, string> } = {},
): GRow[] {
  return prog.map((ins, i) => {
    const cells: Record<number, GCell> = {};
    const ifStart = i === 0 ? 1 : s.rfStart[i - 1];
    const nop = ins.kind === "nop";
    const annul = opts.annul?.has(i);
    for (let c = ifStart; c < s.rfStart[i]; c++)
      cells[c] = { s: "IF", cls: `st-IF${c < s.rfStart[i] - 1 ? " stall" : ""}` };
    for (let c = s.rfStart[i]; c <= s.rf[i]; c++)
      cells[c] = {
        s: "RF",
        cls: `st-RF${c < s.rf[i] ? " stall" : ""}${c === s.rf[i] && opts.errRf?.has(i) ? " err" : ""}`,
      };
    cells[s.rf[i] + 1] = { s: "ALU", cls: "st-ALU" };
    cells[s.rf[i] + 2] = { s: "MEM", cls: "st-MEM" };
    cells[s.rf[i] + 3] = { s: "WB", cls: "st-WB" };
    if (annul)
      for (const c of Object.keys(cells).map(Number))
        if (c >= s.rfStart[i]) cells[c] = { s: "✕", cls: "annul" };
    if (nop && !annul) for (const c of Object.keys(cells)) cells[Number(c)].cls += " nop";
    return { label: ins.t, cells, cls: nop ? "nop" : "", tag: opts.tags?.[i] };
  });
}

/** No interlocks at all: every instruction marches one stage per cycle. */
const flowSched = (n: number): Sched => {
  const rf = Array.from({ length: n }, (_, i) => i + 2);
  return { rf, rfStart: rf, stalls: 0, cycles: n ? n + 4 : 0, uses: [] };
};

function Readouts({
  cycles,
  real,
  target,
  extra,
}: {
  cycles: number;
  real: number;
  target?: number;
  extra?: [string, ReactNode, boolean?][];
}) {
  const t = useTx();
  const cpi = cpiOf(cycles, real);
  return (
    <div className="w-row">
      <div className={`readout${target !== undefined && cycles <= target ? " forge-accent" : ""}`}>
        <b>{cycles}</b>
        <span>{t(T("cycles", "ciclos"))}</span>
      </div>
      <div className="readout">
        <b>{real}</b>
        <span>{t(T("instructions", "instruções"))}</span>
      </div>
      <div className={`readout${cpi <= 1.0001 ? " forge-accent" : cpi >= 1.5 ? " warn" : ""}`}>
        <b>{cpi.toFixed(2)}</b>
        <span>CPI</span>
      </div>
      {extra?.map(([k, v, warn]) => (
        <div key={k} className={`readout${warn ? " warn" : ""}`}>
          <b>{v}</b>
          <span>{k}</span>
        </div>
      ))}
    </div>
  );
}

/* ======================================================================
 *                   PIPE 1 · FILL THE PIPELINE DIAGRAM
 * ====================================================================== */

function PipeFill({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const n = FILL_PROG.length;
  const [placed, setPlaced] = useState<number[]>(() => FILL_PROG.map((_, i) => (i === 0 ? 5 : 0)));
  const [col, setCol] = useState<number | null>(null);
  const [shake, setShake] = useState<{ key: string; n: number } | null>(null);
  const [msg, setMsg] = useState<{ text: Text; tone: string } | null>(null);
  const full = placed.every((p) => p === 5);
  useSolveWhen(full && col === 5, onSolve, solved);

  const bump = (key: string) => setShake({ key, n: (shake?.n ?? 0) + 1 });
  const onCell = (r: number, c: number) => {
    if (placed[r] >= 5) return;
    const s = placed[r];
    const want = r + 1 + s;
    const stage = STAGES[s];
    const have = s >= 1 && c >= r + 1 && c < r + 1 + s;
    if (have) return;
    if (c === want) {
      sfx("click");
      const p = placed.slice();
      p[r]++;
      setPlaced(p);
      setMsg(null);
      if (p.every((x) => x === 5)) {
        sfx("unlock");
        setMsg({
          text: T(
            "Diagram complete! Now: in which cycle are all five stages busy at once? Tap that cycle's number.",
            "Diagrama completo! Agora: em qual ciclo os cinco estágios estão ocupados ao mesmo tempo? Toque no número do ciclo.",
          ),
          tone: "good",
        });
      }
      return;
    }
    sfx("fail");
    bump(`${r}:${c}`);
    const busy = c - s - 1;
    if (busy >= 0 && busy < n && busy !== r)
      setMsg({
        text: T(
          `${stage} is busy with ${FILL_PROG[busy].op} in cycle ${c}. One instruction per stage!`,
          `${stage} está ocupado com ${FILL_PROG[busy].op} no ciclo ${c}. Uma instrução por estágio!`,
        ),
        tone: "bad",
      });
    else if (c < want)
      setMsg({
        text: T(
          `Too early: ${stage} comes after ${s ? STAGES[s - 1] : "the instruction before it is fetched"}.`,
          `Cedo demais: ${stage} vem depois de ${s ? STAGES[s - 1] : "buscar a instrução anterior"}.`,
        ),
        tone: "bad",
      });
    else
      setMsg({
        text: T(
          `No waiting in a hazard-free pipeline: ${stage} happens the very next cycle.`,
          `Num pipeline sem hazards ninguém espera: ${stage} acontece logo no ciclo seguinte.`,
        ),
        tone: "bad",
      });
  };
  const onCol = (c: number) => {
    if (!full || col === 5) return;
    const busy = FILL_PROG.filter((_, i) => c >= i + 1 && c <= i + 5).length;
    if (c === 5) {
      setCol(5);
      sfx("pass");
      setMsg({
        text: T(
          "Yes! In cycle 5 the Beta is working on five instructions at once. From here on, one instruction finishes every cycle.",
          "Isso! No ciclo 5 o Beta trabalha em cinco instruções ao mesmo tempo. Daí em diante, uma instrução termina a cada ciclo.",
        ),
        tone: "good",
      });
    } else {
      sfx("fail");
      bump(`col:${c}`);
      setMsg({
        text: T(
          `In cycle ${c} only ${busy} stage${busy === 1 ? " is" : "s are"} busy.`,
          `No ciclo ${c} só ${busy} estágio${busy === 1 ? " está ocupado" : "s estão ocupados"}.`,
        ),
        tone: "bad",
      });
    }
  };
  const rows: GRow[] = FILL_PROG.map((ins, i) => {
    const cells: Record<number, GCell> = {};
    for (let s = 0; s < placed[i]; s++) cells[i + 1 + s] = { s: STAGES[s], cls: `st-${STAGES[s]}` };
    return { label: ins.t, cells };
  });
  const filled = placed.reduce((a, b) => a + b, 0);
  return (
    <div className="forge-w">
      <Goal
        text={T(
          "Tap the grid to move each instruction through IF → RF → ALU → MEM → WB. The first row shows how. Then find the cycle where every stage is busy.",
          "Toque na grade para levar cada instrução por IF → RF → ALU → MEM → WB. A primeira linha mostra como. Depois ache o ciclo em que todos os estágios estão ocupados.",
        )}
        done={solved}
        sub={`${filled}/${n * 5}${full ? " · " + (col === 5 ? "✓" : "?") : ""}`}
      />
      <div className="dp-legend">
        {STAGES.map((s) => (
          <span key={s} className={`dp-stchip st-${s}`}>
            {s}
          </span>
        ))}
      </div>
      <PipeGrid
        rows={rows}
        cycles={9}
        cw={46}
        ch={46}
        lw={146}
        onCell={onCell}
        onCol={full ? onCol : undefined}
        colHi={col ?? undefined}
        shake={shake}
      />
      <p className={`dp-msg ${msg?.tone ?? ""}`}>
        {msg
          ? t(msg.text)
          : t(
              T(
                "Each tap places the next stage of that row. Time runs left → right.",
                "Cada toque coloca o próximo estágio daquela linha. O tempo corre da esquerda → direita.",
              ),
            )}
      </p>
      <Readouts
        cycles={9}
        real={n}
        extra={[[t(T("without pipelining", "sem pipeline")), `${n * 5}`]]}
      />
    </div>
  );
}

/* ======================================================================
 *                 PIPE 2 · DATA HAZARDS: FIND & STALL
 * ====================================================================== */

function InstrChips({
  ins,
  onSrc,
  found,
  shake,
  idx,
}: {
  ins: PI;
  onSrc?: (k: number) => void;
  found?: Set<string>;
  shake?: { key: string; n: number } | null;
  idx: number;
}) {
  return (
    <span className="dp-ins mono">
      <b>{ins.op}</b>(
      {ins.args.map((a, j) => {
        const isSrc = a.src !== undefined;
        const key = `${idx}:${a.src}`;
        const hit = isSrc && found?.has(key);
        return (
          <span key={j}>
            {j > 0 && ", "}
            {isSrc && onSrc ? (
              <button
                key={shake?.key === key ? `${key}s${shake.n}` : key}
                className={`dp-reg${hit ? " hit" : ""}${shake?.key === key ? " shake" : ""}`}
                onClick={() => onSrc(a.src!)}
              >
                {a.s}
              </button>
            ) : (
              <span className={`dp-regt${isSrc ? "" : " dst"}${hit ? " hit" : ""}`}>{a.s}</span>
            )}
          </span>
        );
      })}
      )
    </span>
  );
}

function PipeStall({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const hzKeys = useMemo(() => new Set(nopHazards(HAZARD_PROG).map(depKey)), []);
  const best = useMemo(() => minNops(HAZARD_PROG), []);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<("nop" | number)[]>(() => HAZARD_PROG.map((_, i) => i));
  const [shake, setShake] = useState<{ key: string; n: number } | null>(null);
  const [msg, setMsg] = useState<{ text: Text; tone: string } | null>(null);
  const phase = found.size >= hzKeys.size ? "fix" : "find";
  const prog = items.map((x) => (x === "nop" ? NOP : HAZARD_PROG[x]));
  const hz = nopHazards(prog);
  const nops = items.filter((x) => x === "nop").length;
  const s = flowSched(prog.length);
  const win = phase === "fix" && hz.length === 0 && nops === best;
  useSolveWhen(win, onSolve, solved);

  const tapSrc = (i: number, k: number) => {
    const key = `${i}:${k}`;
    const ins = HAZARD_PROG[i];
    const reg = ins.src[k];
    if (hzKeys.has(key)) {
      if (found.has(key)) return;
      const d = nopHazards(HAZARD_PROG).find((x) => depKey(x) === key)!;
      sfx("connect");
      const f2 = new Set(found).add(key);
      setFound(f2);
      setMsg({
        text: T(
          `Hazard! ${ins.op} reads R${reg} in cycle ${i + 2}, but ${HAZARD_PROG[d.p].op} only writes it at the end of cycle ${d.p + 5}.${f2.size === hzKeys.size ? " Now add NOPs to fix them." : ""}`,
          `Hazard! ${ins.op} lê R${reg} no ciclo ${i + 2}, mas ${HAZARD_PROG[d.p].op} só escreve no fim do ciclo ${d.p + 5}.${f2.size === hzKeys.size ? " Agora coloque NOPs para consertar." : ""}`,
        ),
        tone: "bad",
      });
      return;
    }
    sfx("fail");
    setShake({ key, n: (shake?.n ?? 0) + 1 });
    const writer = deps(HAZARD_PROG).find((x) => depKey(x) === key);
    setMsg({
      text: writer
        ? T(
            `R${reg} was written long enough ago — no hazard.`,
            `R${reg} foi escrito há tempo suficiente — sem hazard.`,
          )
        : T(
            `No earlier instruction writes R${reg}, so its value is already safe in the register file.`,
            `Nenhuma instrução anterior escreve R${reg}, então o valor já está seguro no banco de registradores.`,
          ),
      tone: "",
    });
  };
  const addNop = (at: number) => {
    if (nops >= 10) return;
    sfx("drop");
    const x = items.slice();
    x.splice(at, 0, "nop");
    setItems(x);
  };
  const delNop = (at: number) => {
    sfx("pick");
    setItems(items.filter((_, i) => i !== at));
  };

  const errRf = new Set(
    phase === "fix" ? hz.map((d) => d.i) : [...found].map((k) => Number(k.split(":")[0])),
  );
  const rows = schedRows(prog, s, { errRf });
  const arrows: GArrow[] =
    phase === "fix"
      ? hz.map((d) => ({ r1: d.p, c1: s.rf[d.p] + 3, r2: d.i, c2: s.rf[d.i], ok: false }))
      : [];
  if (phase === "find")
    for (const key of found) {
      const d = nopHazards(HAZARD_PROG).find((x) => depKey(x) === key)!;
      arrows.push({ r1: d.p, c1: d.p + 5, r2: d.i, c2: d.i + 2, ok: false });
    }

  return (
    <div className="forge-w">
      <Goal
        text={
          phase === "find"
            ? T(
                "Find the data hazards: tap each register that is read before the instruction that writes it has finished.",
                "Ache os hazards de dados: toque em cada registrador que é lido antes de a instrução que o escreve terminar.",
              )
            : T(
                `Now fix them with NOPs (no bypassing, no interlocks). Use as few as possible: ${best} is the minimum.`,
                `Agora conserte com NOPs (sem bypass, sem travas). Use o mínimo possível: ${best} é o mínimo.`,
              )
        }
        done={solved}
        sub={
          phase === "find"
            ? `${found.size}/${hzKeys.size}`
            : `NOPs ${nops} · ${t(T("hazards", "hazards"))} ${hz.length}`
        }
      />
      <div className="dp-prog">
        {items.map((x, i) => (
          <div key={i} className="dp-progrow">
            {phase === "fix" && i > 0 && (
              <button className="dp-gap" onClick={() => addNop(i)} title="NOP">
                + NOP
              </button>
            )}
            {x === "nop" ? (
              <div className="dp-pline nop">
                <span className="mono">NOP()</span>
                <button className="btn sm ghost" onClick={() => delNop(i)}>
                  ✕
                </button>
              </div>
            ) : (
              <div className={`dp-pline${errRf.has(i) && phase === "fix" ? " bad" : ""}`}>
                <InstrChips
                  ins={HAZARD_PROG[x]}
                  idx={x}
                  onSrc={phase === "find" ? (k) => tapSrc(x, k) : undefined}
                  found={found}
                  shake={shake}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <PipeGrid
        rows={rows}
        cycles={Math.max(s.cycles, 8)}
        cw={34}
        ch={30}
        lw={140}
        arrows={arrows}
      />
      <p className={`dp-msg ${win ? "good" : (msg?.tone ?? "")}`}>
        {win
          ? t(
              T(
                `Hazard-free with just ${best} NOPs! XORC doesn't need R3 or R5, so it quietly fills one of the waiting slots.`,
                `Sem hazards com só ${best} NOPs! O XORC não precisa de R3 nem R5, então ocupa sem barulho uma das vagas de espera.`,
              ),
            )
          : phase === "fix" && hz.length === 0
            ? t(
                T(
                  `No hazards — but ${nops} NOPs. Can you do it with ${best}? (Hint: an independent instruction can sit between a producer and its consumer.)`,
                  `Sem hazards — mas com ${nops} NOPs. Consegue com ${best}? (Dica: uma instrução independente pode ficar entre quem produz e quem consome.)`,
                ),
              )
            : msg
              ? t(msg.text)
              : t(
                  T(
                    "Registers are written at the end of WB and read in RF. Red arrows: a value needed before it exists.",
                    "Registradores são escritos no fim do WB e lidos no RF. Setas vermelhas: um valor necessário antes de existir.",
                  ),
                )}
      </p>
      {phase === "fix" && (
        <Readouts
          cycles={s.cycles}
          real={HAZARD_PROG.length}
          extra={[["NOPs", nops, nops > best]]}
        />
      )}
    </div>
  );
}

/* ======================================================================
 *                       PIPE 3 · BYPASSING
 * ====================================================================== */

const PATH_LABEL: Record<BypassPath, Text> = {
  RF: T("wait for RF", "esperar RF"),
  ALU: T("ALU bypass", "bypass ALU"),
  MEM: T("MEM bypass", "bypass MEM"),
  WB: T("WB bypass", "bypass WB"),
};

function PipeBypass({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const prog = BYPASS_PROG;
  const ds = useMemo(() => deps(prog), [prog]);
  const [pick, setPick] = useState<Record<string, BypassPath>>({});
  const s = schedule(prog, { mode: "pick", pick });
  const allOk = s.uses.every((u) => u.ok);
  const target = prog.length + 4;
  const win = allOk && s.cycles === target;
  useSolveWhen(win, onSolve, solved);
  const useOf = (key: string) => s.uses.find((u) => depKey(u.dep) === key)!;

  const cyclePick = (key: string) => {
    const cur = pick[key] ?? "RF";
    const next = PATHS[(PATHS.indexOf(cur) + 1) % PATHS.length];
    sfx(next === "RF" ? "off" : "on");
    setPick({ ...pick, [key]: next });
  };
  const errRf = new Set(s.uses.filter((u) => !u.ok).map((u) => u.dep.i));
  const rows = schedRows(prog, s, { errRf });
  const arrows: GArrow[] = s.uses
    .filter((u) => u.chosen !== "RF" && u.ok)
    .map((u) => ({
      r1: u.dep.p,
      c1: s.rf[u.dep.i],
      r2: u.dep.i,
      c2: s.rf[u.dep.i],
      ok: true,
      dx: 9 + u.dep.k * 5,
    }));
  const used = new Set(s.uses.filter((u) => u.ok && u.chosen !== "RF").map((u) => u.chosen));
  const firstBad = s.uses.find((u) => !u.ok);

  return (
    <div className="forge-w">
      <Goal
        text={T(
          `The hardware now stalls automatically. Choose a bypass for every dependency so nothing waits: reach CPI 1.00 (${target} cycles).`,
          `O hardware agora para sozinho. Escolha um bypass para cada dependência para ninguém esperar: chegue a CPI 1,00 (${target} ciclos).`,
        )}
        done={solved}
        sub={`${s.cycles} ${t(T("cycles", "ciclos"))} · ${t(T("stalls", "paradas"))} ${s.stalls}`}
      />
      <div className="dp-legend">
        {(["ALU", "MEM", "WB"] as const).map((p) => (
          <span key={p} className={`dp-bypass${used.has(p) ? " on" : ""}`}>
            {p} → RF
          </span>
        ))}
      </div>
      <PipeGrid
        rows={rows}
        cycles={Math.max(s.cycles, target)}
        cw={34}
        ch={32}
        lw={140}
        arrows={arrows}
      />
      <div className="dp-deps">
        {ds.map((d) => {
          const key = depKey(d);
          const u = useOf(key);
          const chosen = pick[key] ?? "RF";
          return (
            <div key={key} className={`dp-dep${!u.ok ? " bad" : chosen !== "RF" ? " good" : ""}`}>
              <span className="mono">
                <b>{prog[d.i].op}</b> ← R{d.reg} <span className="dim">{t(T("from", "de"))}</span>{" "}
                <b>{prog[d.p].op}</b>
              </span>
              <button className={`dp-pathbtn p-${chosen}`} onClick={() => cyclePick(key)}>
                {t(PATH_LABEL[chosen])}
              </button>
            </div>
          );
        })}
      </div>
      <p className={`dp-msg ${win ? "good" : firstBad ? "bad" : ""}`}>
        {win
          ? t(
              T(
                "CPI 1.00! Every value is grabbed from wherever it is at the moment it's needed — no waiting at all.",
                "CPI 1,00! Cada valor é pego de onde estiver no momento em que é preciso — sem esperar nada.",
              ),
            )
          : firstBad
            ? t(
                T(
                  `In cycle ${s.rf[firstBad.dep.i]}, ${prog[firstBad.dep.p].op} is ${firstBad.path === "RF" ? "already back in the register file" : `in ${firstBad.path}`}, not ${firstBad.chosen}. That bypass carries some other instruction's value!`,
                  `No ciclo ${s.rf[firstBad.dep.i]}, ${prog[firstBad.dep.p].op} ${firstBad.path === "RF" ? "já voltou ao banco de registradores" : `está em ${firstBad.path}`}, não em ${firstBad.chosen}. Esse bypass carrega o valor de outra instrução!`,
                ),
              )
            : t(
                T(
                  "Tap a dependency to cycle its source. Ask: when the reader is in RF, which stage is the writer in?",
                  "Toque numa dependência para trocar a origem. Pergunte: quando quem lê está no RF, em que estágio está quem escreve?",
                ),
              )}
      </p>
      <Readouts
        cycles={s.cycles}
        real={prog.length}
        target={target}
        extra={[[t(T("stalls", "paradas")), s.stalls, s.stalls > 0]]}
      />
    </div>
  );
}

/* ======================================================================
 *                 PIPE 4 · LOAD-USE & COMPILER SCHEDULING
 * ====================================================================== */

function PipeLoadUse({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [order, setOrder] = useState<number[]>(() => LOADUSE_PROG.map((_, i) => i));
  const [msg, setMsg] = useState<{ text: Text; tone: string } | null>(null);
  const [shake, setShake] = useState<{ i: number; n: number } | null>(null);
  const prog = order.map((i) => LOADUSE_PROG[i]);
  const s = schedule(prog, { mode: "full" });
  const target = prog.length + 4;
  const win = s.cycles === target;
  useSolveWhen(win, onSolve, solved);

  const move = (j: number, dir: -1 | 1) => {
    const k = j + dir;
    if (k < 0 || k >= prog.length) return;
    const [a, b] = dir < 0 ? [prog[k], prog[j]] : [prog[j], prog[k]];
    const ok = canSwap(a, b);
    if (!ok.ok) {
      sfx("fail");
      setShake({ i: j, n: (shake?.n ?? 0) + 1 });
      const r = `R${ok.reg}`;
      setMsg({
        text:
          ok.why === "raw"
            ? T(
                `${b.op} needs ${r} from ${a.op} — it can't go first.`,
                `${b.op} precisa de ${r} vindo de ${a.op} — não pode ir antes.`,
              )
            : ok.why === "war"
              ? T(
                  `${a.op} must read ${r} before ${b.op} overwrites it.`,
                  `${a.op} precisa ler ${r} antes de ${b.op} sobrescrevê-lo.`,
                )
              : ok.why === "waw"
                ? T(
                    `Both write ${r}; swapping them changes the final value.`,
                    `Os dois escrevem ${r}; trocar muda o valor final.`,
                  )
                : T(
                    "Loads and stores keep their order — they might touch the same memory word.",
                    "Loads e stores mantêm a ordem — podem mexer na mesma palavra da memória.",
                  ),
        tone: "bad",
      });
      return;
    }
    sfx("click");
    const o = order.slice();
    [o[j], o[k]] = [o[k], o[j]];
    setOrder(o);
    setMsg(null);
  };
  const stalled = new Set(prog.map((_, i) => i).filter((i) => s.rf[i] > s.rfStart[i]));
  const rows = schedRows(prog, s, {
    tags: Object.fromEntries([...stalled].map((i) => [i, "stall"])),
  });
  const arrows: GArrow[] = s.uses
    .filter((u) => u.path !== "RF")
    .map((u) => ({
      r1: u.dep.p,
      c1: s.rf[u.dep.i],
      r2: u.dep.i,
      c2: s.rf[u.dep.i],
      ok: true,
      dx: 9 + u.dep.k * 5,
    }));

  return (
    <div className="forge-w">
      <Goal
        text={T(
          `Full bypassing is on, yet loads still cause stalls. Reorder the instructions (without changing what the program computes) to finish in ${target} cycles.`,
          `O bypass completo está ligado, mas loads ainda causam paradas. Reordene as instruções (sem mudar o que o programa calcula) para terminar em ${target} ciclos.`,
        )}
        done={solved}
        sub={`${s.cycles}/${target} ${t(T("cycles", "ciclos"))}`}
      />
      <div className="dp-prog">
        {prog.map((ins, j) => (
          <div
            key={`${order[j]}${shake?.i === j ? `s${shake.n}` : ""}`}
            className={`dp-pline${stalled.has(j) ? " warn" : ""}${shake?.i === j ? " shake" : ""}`}
          >
            <span className="dp-ord">{j + 1}</span>
            <InstrChips ins={ins} idx={j} />
            {ins.kind === "ld" && <span className="dp-tag">LD</span>}
            <span className="dp-moves">
              <button
                className="btn sm"
                onClick={() => move(j, -1)}
                disabled={j === 0}
                aria-label="up"
              >
                ▲
              </button>
              <button
                className="btn sm"
                onClick={() => move(j, 1)}
                disabled={j === prog.length - 1}
                aria-label="down"
              >
                ▼
              </button>
            </span>
          </div>
        ))}
      </div>
      <PipeGrid
        rows={rows}
        cycles={Math.max(s.cycles, 12)}
        cw={32}
        ch={30}
        lw={140}
        arrows={arrows}
      />
      <p className={`dp-msg ${win ? "good" : (msg?.tone ?? "")}`}>
        {win
          ? t(
              T(
                "Zero stalls! Each load now has an independent instruction behind it, so its data is ready (via the MEM bypass) just in time.",
                "Zero paradas! Cada load agora tem uma instrução independente logo atrás, então o dado fica pronto (pelo bypass do MEM) bem na hora.",
              ),
            )
          : msg
            ? t(msg.text)
            : t(
                T(
                  "A loaded value only exists at the end of MEM. If the very next instruction needs it, the pipeline must wait one cycle (hatched cells).",
                  "Um valor carregado só existe no fim do MEM. Se a instrução seguinte precisa dele, o pipeline espera um ciclo (células hachuradas).",
                ),
              )}
      </p>
      <Readouts
        cycles={s.cycles}
        real={prog.length}
        target={target}
        extra={[[t(T("stalls", "paradas")), s.stalls, s.stalls > 0]]}
      />
    </div>
  );
}

/* ======================================================================
 *                    PIPE 5 · CONTROL HAZARDS (BRANCHES)
 * ====================================================================== */

const SLOT_MSG: Record<string, Text> = {
  annul: T(
    "Annul: each taken branch throws away the instruction fetched behind it (✕ rows).",
    "Anular: cada desvio tomado joga fora a instrução buscada logo atrás (linhas ✕).",
  ),
  NOP: T(
    "A NOP in the delay slot wastes a cycle on every iteration — even worse than annulling!",
    "Um NOP no slot de atraso desperdiça um ciclo em toda iteração — pior ainda que anular!",
  ),
  A: T(
    "Now BNE tests the old i: the loop runs one extra time (R1 ends at 5).",
    "Agora o BNE testa o i antigo: o laço roda uma vez a mais (R1 termina em 5).",
  ),
  B: T(
    "ADD doesn't affect the branch decision, and it runs every iteration anyway — a perfect filler!",
    "O ADD não afeta a decisão do desvio e roda em toda iteração mesmo — o recheio perfeito!",
  ),
  C: T(
    "BNE reads R3 before CMPLTC sets it: the loop exits after one pass!",
    "O BNE lê R3 antes de o CMPLTC calculá-lo: o laço sai depois de uma volta!",
  ),
};

function PipeBranch({ onSolve, solved }: WidgetProps) {
  const t = useTx();
  const [setup, setSetup] = useState<BranchSetup>({ mode: "annul", slot: null });
  const run = useMemo(() => runLoop(setup), [setup]);
  const win = run.wasted === 0 && run.correct;
  useSolveWhen(win, onSolve, solved);
  const prog = run.rows.map((r) => r.ins);
  const s = schedule(prog, { mode: "full" });
  const annul = new Set(run.rows.map((r, i) => (r.annulled ? i : -1)).filter((i) => i >= 0));
  const tags: Record<number, string> = {};
  run.rows.forEach((r, i) => {
    if (r.annulled) tags[i] = "annul";
    else if (r.slot) tags[i] = "slot";
  });
  const rows = schedRows(prog, s, { annul, tags });
  const useful = run.rows.length - run.wasted;
  const setMode = (mode: "annul" | "delay") => {
    sfx("click");
    setSetup({ mode, slot: setup.slot });
  };
  const setSlot = (slot: SlotPick) => {
    sfx("drop");
    setSetup({ mode: "delay", slot });
  };
  const body = (["A", "B", "C"] as const).filter(
    (x) => !(setup.mode === "delay" && setup.slot === x),
  );
  const msgKey = setup.mode === "annul" ? "annul" : (setup.slot ?? "NOP");

  return (
    <div className="forge-w">
      <Goal
        text={T(
          "This loop adds 1+2+3+4. The branch is decided in RF, so one instruction behind it is always already fetched. Make the loop waste 0 cycles and still end with R1 = 4, R2 = 10.",
          "Este laço soma 1+2+3+4. O desvio é decidido no RF, então uma instrução atrás dele já foi buscada. Faça o laço desperdiçar 0 ciclos e ainda terminar com R1 = 4, R2 = 10.",
        )}
        done={solved}
        sub={`${t(T("wasted", "desperdiçados"))}: ${run.wasted}`}
      />
      <div className="w-row">
        <button
          className={`toggle-big dp-mode${setup.mode === "annul" ? " on" : ""}`}
          onClick={() => setMode("annul")}
        >
          {t(T("Annul", "Anular"))}
        </button>
        <button
          className={`toggle-big dp-mode${setup.mode === "delay" ? " on" : ""}`}
          onClick={() => setMode("delay")}
        >
          {t(T("Delay slot", "Slot de atraso"))}
        </button>
      </div>
      <div className="w-split">
        <div className="dp-listing">
          {body.map((id, i) => (
            <div key={id} className="dp-line">
              <span className="lbl">{i === 0 ? "loop:" : ""}</span>
              <span className="mono">{LOOP[id].t}</span>
            </div>
          ))}
          <div className="dp-line br">
            <span className="lbl" />
            <span className="mono">{LOOP.D.t}</span>
          </div>
          {setup.mode === "delay" && (
            <div className="dp-line slot">
              <span className="lbl">slot</span>
              <span className="mono">{setup.slot ? LOOP[setup.slot].t : "NOP()"}</span>
            </div>
          )}
          <div className="dp-line">
            <span className="lbl" />
            <span className="mono">{LOOP.E.t}</span>
          </div>
        </div>
        {setup.mode === "delay" && (
          <div className="w-col">
            <span className="w-note">
              {t(
                T(
                  "What goes in the delay slot? (it runs after BNE, every time)",
                  "O que vai no slot de atraso? (roda depois do BNE, sempre)",
                ),
              )}
            </span>
            <div className="dp-slotpick">
              {([null, "A", "B", "C"] as SlotPick[]).map((x) => (
                <button
                  key={x ?? "nop"}
                  className={`dp-pick sm${setup.slot === x ? " on" : ""}`}
                  onClick={() => setSlot(x)}
                >
                  <span className="mono">{x ? LOOP[x].t : "NOP()"}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <PipeGrid rows={rows} cycles={s.cycles} cw={24} ch={22} lw={150} />
      <p className={`dp-msg ${win ? "good" : run.correct ? "" : "bad"}`}>{t(SLOT_MSG[msgKey])}</p>
      <Readouts
        cycles={s.cycles}
        real={useful}
        extra={[
          [t(T("wasted", "desperdiçados")), run.wasted, run.wasted > 0],
          ["R1", <span className={run.r1 === 4 ? "good" : "bad-text"}>{run.r1}</span>],
          ["R2", <span className={run.r2 === 10 ? "good" : "bad-text"}>{run.r2}</span>],
        ]}
      />
    </div>
  );
}

/* ======================================================================
 *                              CONTENT
 * ====================================================================== */

export const content: TopicContent[] = [
  {
    id: "beta",
    sections: [
      {
        id: "follow",
        title: T("Follow the instruction", "Siga a instrução"),
        simple: T(
          "Every instruction takes a trip through the same machine. The PC says where it lives, memory hands it over, the register file gives its numbers, the ALU does the math and the answer flows back. Different instructions just take different roads.",
          "Toda instrução faz uma viagem pela mesma máquina. O PC diz onde ela mora, a memória a entrega, o banco de registradores dá os números, a ULA faz a conta e a resposta volta. Instruções diferentes só pegam caminhos diferentes.",
        ),
        deeper: T(
          "The single-cycle Beta completes one instruction per clock. The PC addresses instruction memory; the decoded fields drive the register file's two combinational read ports (RA1, RA2) and its clocked write port (WA, WD, WERF); the 16-bit literal is sign-extended; the ALU result either is written back or addresses data memory. Multiplexers (ASEL, BSEL, RA2SEL, WASEL, WDSEL, PCSEL) let one fixed set of wires serve every instruction format. Only the PC, register file and memories hold state, so the clock period must cover the slowest combinational path — normally LD: PC → IMEM → RF → ALU → DMEM → WDSEL → register-file setup.",
          "O Beta de ciclo único completa uma instrução por clock. O PC endereça a memória de instruções; os campos decodificados acionam as duas portas de leitura combinacionais do banco de registradores (RA1, RA2) e sua porta de escrita sincronizada (WA, WD, WERF); o literal de 16 bits tem o sinal estendido; o resultado da ULA é escrito de volta ou endereça a memória de dados. Multiplexadores (ASEL, BSEL, RA2SEL, WASEL, WDSEL, PCSEL) deixam um único conjunto fixo de fios servir a todos os formatos de instrução. Só o PC, o banco de registradores e as memórias guardam estado, então o período do clock precisa cobrir o caminho combinacional mais lento — normalmente o do LD: PC → IMEM → RF → ULA → DMEM → WDSEL → setup do banco.",
        ),
        widget: "dp-follow",
      },
      {
        id: "control",
        title: T("Be the control unit", "Seja a unidade de controle"),
        simple: T(
          "The wires never change — only the switches do. The control unit reads the opcode and flips every switch: which inputs the ALU gets, what math it does, whether to write a register or memory, and where the PC goes next.",
          "Os fios nunca mudam — só as chaves. A unidade de controle lê o opcode e vira cada chave: quais entradas a ULA recebe, que conta ela faz, se escreve um registrador ou a memória, e para onde o PC vai depois.",
        ),
        deeper: T(
          "Control signals are a pure function of the opcode (plus Z for conditional branches), so the control unit is combinational — often literally a ROM indexed by the 6-bit opcode. ALUFN selects the operation; BSEL picks Rb or the sign-extended literal (OP vs. OPC formats); RA2SEL routes Rc to the second read port so ST can store it; WDSEL picks PC+4 (the link value of JMP/BEQ), the ALU or memory (LD). WERF and MWR gate every state change, so they must never be wrong, whereas many other signals are don't-cares for a given instruction — a freedom designers use to simplify the logic.",
          "Os sinais de controle são função pura do opcode (mais Z nos desvios condicionais), então a unidade de controle é combinacional — muitas vezes literalmente uma ROM indexada pelo opcode de 6 bits. ALUFN escolhe a operação; BSEL escolhe Rb ou o literal com sinal estendido (formatos OP e OPC); RA2SEL leva Rc à segunda porta de leitura para o ST poder guardá-lo; WDSEL escolhe PC+4 (o valor de retorno de JMP/BEQ), a ULA ou a memória (LD). WERF e MWR controlam toda mudança de estado, então nunca podem errar, enquanto vários outros sinais são 'tanto faz' para uma dada instrução — liberdade que projetistas usam para simplificar a lógica.",
        ),
        widget: "dp-control",
      },
      {
        id: "rom",
        title: T("Program the control ROM", "Programe a ROM de controle"),
        simple: T(
          "Now you build the brain for real: one row of switches for each kind of instruction. The Beta then runs a little program that adds up three numbers using only your table. If the answer comes out 42, your control unit works!",
          "Agora você monta o cérebro de verdade: uma linha de chaves para cada tipo de instrução. O Beta então roda um programinha que soma três números usando só a sua tabela. Se a resposta der 42, sua unidade de controle funciona!",
        ),
        deeper: T(
          "A control ROM maps each opcode to a control word; every unused opcode maps to the ILLOP trap row. Because BEQ/BNE depend on Z, their PCSEL entry is really a function (Z ? 1 : 0), implemented either by feeding Z into the ROM's address or with a little logic after it. Testing a control unit by running one program is weak evidence: a wrong entry stays hidden until some instruction depends on it (here, a BEQ with WERF = 0 still 'works' because it writes R31, but would break CALL, which links through LP). Real verification sweeps every opcode against the ISA specification.",
          "Uma ROM de controle mapeia cada opcode para uma palavra de controle; todo opcode não usado vai para a linha de exceção ILLOP. Como BEQ/BNE dependem de Z, a entrada PCSEL deles é na verdade uma função (Z ? 1 : 0), implementada colocando Z no endereço da ROM ou com um pouco de lógica depois dela. Testar uma unidade de controle rodando um só programa é evidência fraca: uma entrada errada fica escondida até alguma instrução depender dela (aqui, um BEQ com WERF = 0 ainda 'funciona' porque escreve em R31, mas quebraria o CALL, que guarda o retorno em LP). A verificação real testa todos os opcodes contra a especificação do ISA.",
        ),
        widget: "dp-rom",
      },
      {
        id: "traps",
        title: T("When things go wrong: traps", "Quando algo dá errado: exceções"),
        simple: T(
          "What if the Beta meets an opcode that doesn't exist, or someone presses a key? It writes down where it was (PC+4) in a special register called XP, then jumps to a fixed address where the operating system's helper code lives.",
          "E se o Beta encontrar um opcode que não existe, ou alguém apertar uma tecla? Ele anota onde estava (PC+4) num registrador especial chamado XP e pula para um endereço fixo onde mora o código de ajuda do sistema operacional.",
        ),
        deeper: T(
          "Exceptions reuse the existing datapath: WASEL selects register 30 (XP) as the write address, WDSEL routes PC+4 into it, and PCSEL selects a constant handler address — ILLOP for unimplemented opcodes (synchronous: caused by the instruction itself) or XADR for interrupts (asynchronous: caused by I/O). An interrupted instruction never executes, so its handler resumes at XP − 4; an illegal instruction can be emulated in software and execution resumed at XP. In the real Beta the handler addresses also set the supervisor bit (PC[31] = 1), which is how the operating system gains privileges user code lacks.",
          "Exceções reaproveitam o datapath: WASEL escolhe o registrador 30 (XP) como destino, WDSEL leva PC+4 até ele e PCSEL escolhe um endereço constante de tratador — ILLOP para opcodes não implementados (síncrona: causada pela própria instrução) ou XADR para interrupções (assíncrona: causada por E/S). Uma instrução interrompida nunca executa, então o tratador retoma em XP − 4; uma instrução ilegal pode ser emulada em software e a execução retomada em XP. No Beta real os endereços dos tratadores também ligam o bit de supervisor (PC[31] = 1), que é como o sistema operacional ganha privilégios que o código do usuário não tem.",
        ),
        widget: "dp-trap",
      },
    ],
    widgets: { "dp-follow": DpFollow, "dp-control": DpControl, "dp-rom": DpRom, "dp-trap": DpTrap },
  },
  {
    id: "pipebeta",
    sections: [
      {
        id: "stages",
        title: T("Five instructions at once", "Cinco instruções ao mesmo tempo"),
        simple: T(
          "A laundry with a washer, a dryer and a folding table doesn't wait for one load to be folded before washing the next. The pipelined Beta works the same way: while one instruction is in the ALU, the next is reading registers and the one after that is being fetched.",
          "Uma lavanderia com lavadora, secadora e mesa de dobrar não espera uma leva ficar dobrada para lavar a próxima. O Beta com pipeline faz igual: enquanto uma instrução está na ULA, a seguinte lê registradores e a outra está sendo buscada.",
        ),
        deeper: T(
          "The 5-stage Beta cuts the single-cycle path into IF, RF, ALU, MEM and WB, with pipeline registers between stages. Each instruction still needs about five cycles (latency), but once the pipeline is full one instruction completes per cycle, so throughput approaches 1/t_CLK, where t_CLK is set by the slowest stage plus register overhead. The pipeline diagram — instructions down, cycles across — is the standard tool for reasoning about which instruction occupies which stage when, and it is exactly what we will use to spot hazards.",
          "O Beta de 5 estágios corta o caminho de ciclo único em IF, RF, ALU, MEM e WB, com registradores de pipeline entre os estágios. Cada instrução ainda leva uns cinco ciclos (latência), mas com o pipeline cheio uma instrução termina por ciclo, então a vazão se aproxima de 1/t_CLK, onde t_CLK é dado pelo estágio mais lento mais o custo dos registradores. O diagrama de pipeline — instruções para baixo, ciclos para o lado — é a ferramenta padrão para saber qual instrução ocupa qual estágio e quando, e é exatamente o que usaremos para achar hazards.",
        ),
        widget: "pipe-diagram",
      },
      {
        id: "hazards",
        title: T("Data hazards and NOPs", "Hazards de dados e NOPs"),
        simple: T(
          "If SUB needs the answer that ADD is still working on, it would read an old, wrong number from the register file. The simplest fix is to wait by putting 'do nothing' instructions (NOPs) in between — but every NOP is a wasted cycle.",
          "Se o SUB precisa da resposta que o ADD ainda está calculando, ele leria um número velho e errado do banco de registradores. O conserto mais simples é esperar, colocando instruções 'não faça nada' (NOPs) no meio — mas cada NOP é um ciclo perdido.",
        ),
        deeper: T(
          "A read-after-write (RAW) hazard occurs when an instruction reads a register in RF before an earlier instruction has written it in WB. Here the register file is written at the end of WB, so a consumer must trail its producer by at least four instructions: three NOPs for adjacent ones. Independent instructions placed in between count toward that distance for free. Software NOPs bake the pipeline depth into the program; hardware interlocks (stalling the consumer in RF and injecting bubbles) cost the same cycles but keep the ISA independent of the implementation.",
          "Um hazard de leitura após escrita (RAW) acontece quando uma instrução lê um registrador no RF antes que uma instrução anterior o tenha escrito no WB. Aqui o banco é escrito no fim do WB, então quem consome precisa estar pelo menos quatro instruções atrás de quem produz: três NOPs se forem vizinhas. Instruções independentes no meio contam de graça para essa distância. NOPs em software amarram a profundidade do pipeline ao programa; travas em hardware (segurar o consumidor no RF e injetar bolhas) custam os mesmos ciclos, mas deixam o ISA independente da implementação.",
        ),
        widget: "pipe-stall",
      },
      {
        id: "bypass",
        title: T("Bypassing: grab it early", "Bypass: pegue o valor antes"),
        simple: T(
          "Why wait for the answer to be written down when you can grab it straight from the person who just worked it out? Bypass wires carry a fresh result from the ALU, MEM or WB stage right back to the instruction that needs it.",
          "Por que esperar a resposta ser anotada se dá para pegá-la direto de quem acabou de calcular? Fios de bypass levam um resultado fresquinho do estágio ALU, MEM ou WB de volta para a instrução que precisa dele.",
        ),
        deeper: T(
          "The value a consumer needs usually exists in the pipeline long before WB: an ALU result is ready at the end of the ALU stage. Bypass multiplexers at the RF stage's operand outputs pick the most recent producer among the ALU, MEM and WB stages by comparing their destination register fields with the consumer's Ra/Rb (ignoring R31), and fall back to the register file otherwise. With full bypassing, ALU-to-ALU dependences cost zero stalls and CPI returns to 1, at the price of extra wires, comparators and a longer critical path through the RF stage.",
          "O valor que o consumidor precisa geralmente já existe no pipeline muito antes do WB: um resultado da ULA fica pronto no fim do estágio ALU. Multiplexadores de bypass nas saídas de operandos do estágio RF escolhem o produtor mais recente entre os estágios ALU, MEM e WB comparando seus registradores de destino com Ra/Rb do consumidor (ignorando R31), e usam o banco de registradores caso contrário. Com bypass completo, dependências entre operações da ULA custam zero paradas e o CPI volta a 1, ao preço de mais fios, comparadores e um caminho crítico maior no estágio RF.",
        ),
        widget: "pipe-bypass",
      },
      {
        id: "loaduse",
        title: T("Load-use: let the compiler help", "Load-use: o compilador ajuda"),
        simple: T(
          "A load only gets its number from memory late in the pipeline, so even a bypass can't deliver it in time for the very next instruction: one bubble remains. A clever compiler fills that gap by moving an unrelated instruction in between.",
          "Um load só recebe o número da memória tarde no pipeline, então nem o bypass consegue entregá-lo a tempo para a instrução seguinte: sobra uma bolha. Um compilador esperto preenche esse buraco colocando uma instrução não relacionada no meio.",
        ),
        deeper: T(
          "In this model a load's data appears at the end of MEM, so a dependent instruction immediately after it must stall one cycle even with full bypassing (two cycles in designs where memory data only arrives in WB). Instruction scheduling moves independent instructions into that load delay slot. A swap is legal only if it preserves every RAW, WAR and WAW ordering between the two instructions, plus memory ordering for loads and stores that might alias. This is why compilers model pipeline latencies — and why out-of-order processors perform the same scheduling dynamically, in hardware.",
          "Neste modelo o dado de um load aparece no fim do MEM, então uma instrução dependente logo depois precisa parar um ciclo mesmo com bypass completo (dois ciclos em projetos em que o dado da memória só chega no WB). O escalonamento de instruções move instruções independentes para esse slot de atraso do load. Uma troca só é válida se preservar toda ordem RAW, WAR e WAW entre as duas instruções, além da ordem de memória entre loads e stores que possam se sobrepor. Por isso compiladores modelam as latências do pipeline — e processadores fora de ordem fazem o mesmo escalonamento dinamicamente, em hardware.",
        ),
        widget: "pipe-loaduse",
      },
      {
        id: "branches",
        title: T("Branches: control hazards", "Desvios: hazards de controle"),
        simple: T(
          "When the Beta sees a branch, it has already started fetching the next instruction before it knows where to go. It can throw that instruction away (a wasted cycle), or the rule can say 'the instruction after a branch always runs' — and then the compiler puts something useful there.",
          "Quando o Beta vê um desvio, ele já começou a buscar a próxima instrução antes de saber para onde ir. Ele pode jogar essa instrução fora (um ciclo perdido), ou a regra pode dizer 'a instrução depois do desvio sempre roda' — e aí o compilador coloca algo útil ali.",
        ),
        deeper: T(
          "This Beta decides branches in RF, one stage after fetch, so exactly one sequential instruction is already in flight. Annulment squashes it into a NOP when the branch is taken: a one-cycle penalty per taken branch (effectively predicting not-taken). A branch delay slot instead defines that instruction to always execute, shifting the work to the compiler, which must find an instruction the branch doesn't depend on; filling the slot with a NOP is worse than annulling. Deeper pipelines resolve branches later and rely on branch prediction, where each misprediction costs as many cycles as stages flushed.",
          "Este Beta decide desvios no RF, um estágio depois da busca, então exatamente uma instrução sequencial já está a caminho. A anulação a transforma em NOP quando o desvio é tomado: um ciclo de penalidade por desvio tomado (na prática, prever 'não tomado'). Já um slot de atraso define que essa instrução sempre executa, passando o trabalho ao compilador, que precisa achar uma instrução da qual o desvio não dependa; preencher o slot com NOP é pior que anular. Pipelines mais profundos resolvem desvios mais tarde e dependem de previsão de desvios, onde cada erro custa tantos ciclos quanto estágios descartados.",
        ),
        widget: "pipe-branch",
      },
    ],
    widgets: {
      "pipe-diagram": PipeFill,
      "pipe-stall": PipeStall,
      "pipe-bypass": PipeBypass,
      "pipe-loaduse": PipeLoadUse,
      "pipe-branch": PipeBranch,
    },
  },
];
