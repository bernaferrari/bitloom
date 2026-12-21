import { instruction, registerName, type sampleMips } from "../game/mips";

type Frame = ReturnType<typeof sampleMips>;
export type Drawing = {
  kind: "code" | "registers" | "operation" | "memory";
  value: string;
  mark: string;
  word?: number | null;
  second?: string;
};

// One snapshot supplies every drawing, including the mux that bypasses RAM.
export function stageDrawings(
  frame: Frame,
  stages: Record<string, string>,
): Record<string, Drawing> | null {
  if (frame.ir === null) return null;
  const { op, mnemonic, rs, rt, imm } = instruction(frame.ir);
  if (mnemonic === ".word") return null;
  const branch = op === 4 || op === 5;
  const symbol: Record<string, string> = {
    addu: "+",
    subu: "−",
    and: "&",
    or: "OR",
    xor: "⊕",
    bne: "≠",
    beq: "=",
  };
  const operator = symbol[mnemonic] ?? (imm < 0 ? "−" : "+");
  const a = frame.a ?? "X",
    b = frame.b ?? "X";
  const usesB = op === 0 || branch || op === 43;
  const math =
    branch || op === 43 || op === 35
      ? stages.execute!
      : a + " " + operator + " " + (op === 0 ? b : Math.abs(imm)) + " = " + (frame.result ?? "X");
  return {
    fetch: {
      kind: "code",
      value: "PC " + (frame.pc ?? "X"),
      mark: mnemonic,
      word: frame.ir,
      second: op === 0 ? "rd" : op === 9 || op === 35 ? "rt" : undefined,
    },
    bank: {
      kind: "registers",
      value: stages.bank!,
      mark: registerName(rs),
      second: usesB ? registerName(rt) : undefined,
    },
    execute: {
      kind: "operation",
      value: math.length > 16 ? stages.execute! : math,
      mark: operator,
    },
    data: {
      kind: "memory",
      value: stages.data!,
      word: op === 43 ? frame.b : frame.wd,
      mark: op === 35 ? "load" : op === 43 ? "store" : branch ? "idle" : "pass",
    },
  };
}

// Bit 31 is always on the left. Keep the same grouping on both sides of
// the datapath so a byte can be compared with the word inspector.
function Bits({ word, y }: { word: number | null | undefined; y: number }) {
  return (
    <g data-word-bits={word == null ? undefined : word >>> 0}>
      {Array.from({ length: 32 }, (_, i) => {
        const set = word != null && (word >>> (31 - i)) & 1;
        return (
          <rect
            key={i}
            x={16 + 5 * i + 4 * Math.floor(i / 8)}
            y={y}
            width={3.6}
            height={17}
            rx={0.8}
            fill={set ? "var(--sig-bus)" : "var(--line-2)"}
          />
        );
      })}
    </g>
  );
}
const ink = "var(--stage-ink)";
const paper = "var(--panel)";
function Code({ mark, word, second }: Drawing) {
  return (
    <>
      <path
        d="M17 58V48Q17 42 23 42H177Q183 42 183 48V58"
        fill={paper}
        stroke={ink}
        strokeWidth={2}
      />
      <path
        d="M8 67V57Q8 51 14 51H186Q192 51 192 57V67"
        fill={paper}
        stroke={ink}
        strokeWidth={2}
      />
      <rect
        x="0"
        y="60"
        width="200"
        height="112"
        rx="8"
        fill={paper}
        stroke={ink}
        strokeWidth="2.5"
      />
      <text x="100" y="96" fontWeight="600" fontSize="34" fill="var(--text)">
        {mark}
      </text>
      <path d="M0 129H200" stroke="var(--line-2)" strokeWidth="1.5" />
      <Bits y={142} word={word} />
      <rect data-field="A" x={45} y={137} width={31} height={27} rx={3} />
      <rect
        data-field={second === "rt" ? "write" : "B"}
        x={74}
        y={137}
        width={27}
        height={27}
        rx={3}
      />
      {second === "rd" && <rect data-field="write" x={101} y={137} width={28} height={27} rx={3} />}
    </>
  );
}
function Registers({ mark, second }: Drawing) {
  return (
    <>
      <rect y="48" width="200" height="124" rx="8" stroke={ink} strokeWidth="2.5" fill={paper} />
      <path d="M0 110H200M55 48V172" stroke={ink} strokeWidth="1.8" />
      {[mark, second].map((name, i) => (
        <g key={i} transform={"translate(0 " + (79 + i * 62) + ")"} opacity={name ? 1 : 0.42}>
          <rect data-field={i ? "B" : "A"} x="3" y="-28" width="194" height="56" rx="5" />
          <text x="28" fontSize="21" fill="var(--text-2)">
            {i ? "B" : "A"}
          </text>
          <text x="127" fontWeight="550" fontSize="29" fill="var(--text)">
            {name ?? "—"}
          </text>
        </g>
      ))}
    </>
  );
}
function Operation({ mark }: Drawing) {
  return (
    <>
      <path
        d="M0 46 Q0 40 6 41 L194 57Q200 58 200 64V156Q200 162 194 163L6 179Q0 180 0 174V117L23 110L0 103Z"
        fill={paper}
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {mark === "+" || mark === "−" ? (
        <path
          d={mark === "+" ? "M81 110H127M104 87V133" : "M81 110H127"}
          stroke="var(--text)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : (
        <text
          x="104"
          y="109"
          fill="var(--text)"
          fontWeight="550"
          fontFamily="var(--font)"
          fontSize={mark.length > 1 ? 34 : 54}
        >
          {mark}
        </text>
      )}
    </>
  );
}
function Memory({ mark, word }: Drawing) {
  const pass = mark === "pass";
  const idle = mark === "idle";
  return (
    <>
      <rect y="48" width="200" height="124" rx="8" stroke={ink} strokeWidth="2.5" fill={paper} />
      <g opacity={pass ? 0.48 : 1}>
        <path
          d={
            pass || idle
              ? "M16 67H184M16 81H184M16 95H184M16 109H184"
              : mark === "store"
                ? "M16 67H184M16 81H184"
                : "M16 95H184M16 109H184"
          }
          stroke="var(--line-2)"
          strokeWidth="5"
          strokeDasharray="17 4"
        />
        {!pass && !idle && <Bits word={word} y={mark === "store" ? 91 : 62} />}
      </g>
      {pass ? (
        <path
          d="M0 80H8V136Q8 144 16 144H176Q184 144 184 136V128Q184 120 192 120H200 M102 135L112 144L102 153"
          fill="none"
          stroke="var(--sig-bus)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3.8"
        />
      ) : (
        <text x="100" y="141" fontSize="22" fontWeight="550" fill="var(--text-2)">
          {idle ? "RAM" : mark === "load" ? "Read" : "Write"}
        </text>
      )}
    </>
  );
}

export function StageDrawing({ drawing, compact }: { drawing: Drawing; compact: boolean }) {
  const Part = { code: Code, registers: Registers, operation: Operation, memory: Memory }[
    drawing.kind
  ];
  return (
    <g
      data-stage-art={drawing.kind}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily="var(--mono)"
      pointerEvents="none"
    >
      <Part {...drawing} />
      {drawing.kind === "memory" && (
        <rect data-field="write" x="4" y="185" width="192" height="42" rx="6" />
      )}
      <text
        x="100"
        y="206"
        fontSize={Math.min(compact ? 29 : 21, 190 / (0.61 * drawing.value.length))}
        fill="var(--text)"
        fontWeight="500"
        xmlSpace="preserve"
      >
        {drawing.value}
      </text>
    </g>
  );
}
