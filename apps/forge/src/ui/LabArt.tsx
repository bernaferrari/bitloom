import type { ReactNode } from "react";
import "./screenKit.css";

/*
 * One small drawing per lab, following the board's own laws (see screenKit.tsx): a green wire is 1,
 * a grey wire is 0 and a blue cable is a bus. Each shows the moment the lab is about.
 */
export type LabArtKind =
  | "loop"
  | "datapath"
  | "stages"
  | "cache"
  | "bug"
  | "chip"
  | "duo"
  | "cores"
  | "states"
  | "catch"
  | "pixels"
  | "gpu"
  | "scan";

function Box({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label?: string }) {
  return (
    <>
      <rect className="cs-kit-part" x={x} y={y} width={w} height={h} rx={3} />
      {label && (
        <text
          className="cs-kit-art-label"
          x={x + w / 2}
          y={y + h / 2}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
      )}
    </>
  );
}

/** A 16×8 screen; `on` picks the tone of each pixel. */
function Screen({
  x,
  y,
  size,
  on,
}: {
  x: number;
  y: number;
  size: number;
  on: (col: number, row: number) => string | undefined;
}) {
  return (
    <>
      <rect className="cs-kit-lcd" x={x - 4} y={y - 4} width={16 * size + 8} height={8 * size + 8} rx={4} />
      {Array.from({ length: 128 }, (_, i) => {
        const tone = on(i % 16, Math.floor(i / 16));
        return (
          tone && (
            <rect
              key={i}
              className="cs-lab-pixel"
              data-tone={tone}
              x={x + (i % 16) * size}
              y={y + Math.floor(i / 16) * size}
              width={size - 1}
              height={size - 1}
            />
          )
        );
      })}
    </>
  );
}

const WAVE = [4, 2, 1, 1, 2, 4, 5, 6, 6, 5, 4, 2, 1, 1, 2, 4];
const wave = (col: number, row: number) =>
  row < WAVE[col]! ? undefined : ["a", "b", "c", "d"][(col ^ row) & 3];

function stages(): ReactNode {
  const names = ["IF", "ID", "EX", "ME", "WB"];
  return [0, 1, 2].map((row) =>
    names.map((name, i) => {
      const hold = row === 2 && i > 1;
      return (
        <g key={`${row}${name}`}>
          <rect
            className="cs-lab-stage"
            data-tone={i === 2 ? "now" : undefined}
            x={18 + (row + i + Number(hold)) * 26}
            y={16 + row * 23}
            width={23}
            height={18}
            rx={3}
          />
          <text
            className="cs-lab-code"
            x={29.5 + (row + i + Number(hold)) * 26}
            y={25 + row * 23}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {name}
          </text>
        </g>
      );
    }),
  );
}

const ART: Record<LabArtKind, () => ReactNode> = {
  loop: () => (
    <>
      {["addu", "addiu", "bne", "sw"].map((op, i) => (
        <g key={op}>
          {i === 2 && <rect className="cs-kit-pc" x={62} y={49} width={92} height={18} rx={3} />}
          <text className="cs-kit-art-code" x={72} y={22 + i * 18} dominantBaseline="central">
            {op}
          </text>
        </g>
      ))}
      <path className="cs-kit-w cs-kit-live" d="M58 58H40V22h16" />
      <path className="cs-kit-w cs-kit-live" d="M51 17l5 5-5 5" />
      <Box x={172} y={34} w={44} h={28} label="15" />
    </>
  ),
  datapath: () => (
    <>
      <path className="cs-kit-bus" d="M66 34h38" />
      <path className="cs-lab-cut" d="M66 62h14M92 62h12" />
      <path className="cs-kit-bus" d="M148 48h26" />
      <Box x={20} y={22} w={46} h={52} label="REG" />
      <path className="cs-kit-part" d="M104 20l44 16v24l-44 16V56l8-8-8-8z" />
      <text className="cs-kit-art-label" x={130} y={48} textAnchor="middle" dominantBaseline="central">
        ALU
      </text>
      <Box x={174} y={26} w={46} h={44} label="RAM" />
    </>
  ),
  stages,
  cache: () => (
    <>
      <Box x={14} y={30} w={48} h={36} label="CPU" />
      <path className="cs-kit-bus" d="M62 48h20M148 48h26" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          className="cs-lab-stage"
          data-tone={i === 1 ? "now" : undefined}
          x={82}
          y={14 + i * 18}
          width={66}
          height={14}
          rx={2}
        />
      ))}
      <Box x={174} y={18} w={52} h={60} label="RAM" />
    </>
  ),
  bug: () => (
    <>
      <Box x={16} y={32} w={54} h={32} label="EX" />
      <Box x={168} y={32} w={56} h={32} label="ME" />
      <path className="cs-kit-bus" d="M70 48h98" />
      <path className="cs-lab-cut" d="M196 32V14H122M106 14H42v18" />
      <path className="cs-lab-fault" d="M108 8l12 12M120 8l-12 12" />
    </>
  ),
  chip: () => (
    <>
      {[26, 37, 48, 59, 70].map((y, i) => (
        <path key={y} className={i % 2 ? "cs-kit-w" : "cs-kit-w cs-kit-live"} d={`M62 ${y}h22M156 ${y}h22`} />
      ))}
      <Box x={84} y={14} w={72} h={68} label="8-bit" />
      <circle className="cs-kit-dotmark" cx={92} cy={22} r={2} />
    </>
  ),
  duo: () => (
    <>
      <path className="cs-kit-bus" d="M70 26h30c10 0 10 14 20 14M70 70h30c10 0 10-14 20-14" />
      <Box x={18} y={12} w={52} h={28} label="A" />
      <Box x={18} y={56} w={52} h={28} label="B" />
      <Box x={120} y={26} w={84} h={44} label="RAM[0]" />
    </>
  ),
  cores: () =>
    Array.from({ length: 8 }, (_, i) => (
      <rect
        key={i}
        className={i === 5 ? "cs-lab-wrong" : "cs-kit-part"}
        x={34 + (i % 4) * 45}
        y={14 + Math.floor(i / 4) * 37}
        width={36}
        height={30}
        rx={3}
      />
    )),
  states: () => (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const at = (n: number) => {
          const angle = (n / 10) * Math.PI * 2 - Math.PI / 2;
          return [120 + Math.cos(angle) * 88, 48 + Math.sin(angle) * 34] as const;
        };
        const [x, y] = at(i),
          [x2, y2] = at(i + 1);
        return (
          <g key={i}>
            <path className={i < 3 ? "cs-kit-w cs-kit-live" : "cs-kit-w"} d={`M${x} ${y}L${x2} ${y2}`} />
            <circle className="cs-lab-state" data-tone={i === 3 ? "now" : undefined} cx={x} cy={y} r={7} />
          </g>
        );
      })}
    </>
  ),
  catch: () => (
    <Screen
      x={64}
      y={20}
      size={7}
      on={(c, r) =>
        r === 7 && c > 5 && c < 10
          ? "c"
          : (r === 6 && (c === 7 || c === 8)) || (c === 10 && r === 1) || (r === 2 && c > 8 && c < 12) || (c === 10 && r === 3)
            ? r > 4
              ? "c"
              : "d"
            : undefined
      }
    />
  ),
  pixels: () => <Screen x={64} y={20} size={7} on={wave} />,
  gpu: () => (
    <>
      <Box x={14} y={30} w={56} h={36} label="RV32" />
      <path className="cs-kit-bus" d="M70 48h34" />
      <Screen x={112} y={20} size={7} on={wave} />
    </>
  ),
  scan: () => (
    <Screen
      x={64}
      y={20}
      size={7}
      on={(c, r) => (r === 4 && c === 9 ? "now" : r < 4 || (r === 4 && c < 9) ? wave(c, (r + 3) % 8) ?? "a" : undefined)}
    />
  ),
};

export function LabArt({ kind }: { kind: LabArtKind }) {
  return (
    <svg
      className="cs-kit-art"
      data-lit=""
      viewBox="0 0 240 96"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {ART[kind]()}
    </svg>
  );
}
