import { type Drawing, StageDrawing } from "./StageDrawing";
import { createContext, useContext } from "react";
import { G, type Circuit } from "../model/types";
import type { PinSpec } from "../model/library";
import { stageIds } from "../game/pipelineCpu";
import type { PipelineFrame } from "../game/pipelineSignals";
import { instruction, registerName } from "../game/mips";
import type { Sig } from "./PartBody";

export const ChipDisplay = createContext<{
  miniature?: boolean;
  pipeline?: PipelineFrame;
  open?: (id: string) => void;
  pins?: ReadonlySet<string>;
  readouts?: Record<string, string>;
  drawings?: Record<string, Drawing> | null;
  compact?: boolean;
  registerGroup?: number;
  bankRow?: number | null;
}>({});

type Face = NonNullable<Circuit["face"]>;

// Render the same symbol in the library, on the board and in the debugger.
export function Illustration({ face, color }: { face: Face; color: string }) {
  return (
    <g stroke={color} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" fill="none">
      {face === "code" && (
        <>
          <path d="M-8 -37H46M-8 0H46M-8 37H46" />
          <path d="M-51 -16L-30 0 -51 16Z" strokeWidth={6} fill={color} />
        </>
      )}
      {face === "bank" &&
        [-32, 0, 32].map((y) => (
          <g key={y} transform={"translate(0 " + y + ")"}>
            <rect x={-46} y={-10} width={92} height={20} rx={5} strokeWidth={7} />
            <path d="M-22 -7V7" strokeWidth={7} />
          </g>
        ))}
      {face === "math" && (
        <>
          <path d="M-46 -44L-31 -44L-16 -12H16L31 -44H46V13L0 48L-46 13Z" />
          <path d="M-13 12H13M0 -1V25" strokeWidth={7} />
        </>
      )}
      {face === "memory" && (
        <>
          <rect x={-39} y={-36} width={78} height={72} rx={9} />
          <path d="M-20 -50V-36M0 -50V-36M20 -50V-36M-20 36V50M0 36V50M20 36V50M-17 -10H17M-17 10H17" />
        </>
      )}
    </g>
  );
}

export function ChipFace({
  instance,
  face,
  color,
  name,
  w,
  h,
  pins,
  sig,
  selected,
}: {
  instance: string;
  face: Face;
  color: string;
  name: string;
  w: number;
  h: number;
  pins: PinSpec[];
  sig: Record<string, Sig>;
  selected?: boolean;
}) {
  const {
    readouts,
    pins: focused,
    drawings,
    open,
    compact = false,
    pipeline,
    miniature,
  } = useContext(ChipDisplay);
  const stage = stageIds.findIndex((id) => id === instance);
  if (pipeline && stage >= 0 && w === 200 && h === 220) {
    const ir = pipeline.words[stage];
    const op = ir ? instruction(ir) : null;
    const active =
      (pipeline.hold && stage === 1) ||
      (pipeline.take && stage === 2) ||
      (pipeline.store && stage === 3);
    const detail = pipeline.detail[stage] ?? "";
    return (
      <g
        data-live-stage={instance}
        data-chip-package=""
        fontFamily="var(--mono)"
        fill="var(--stage-ink)"
        textAnchor="middle"
      >
        <rect
          width={200}
          height={126}
          y={57}
          fill="var(--panel)"
          stroke={active ? "var(--accent)" : "var(--stage-ink)"}
          strokeWidth={2.2}
          strokeDasharray={ir === 0 ? "8 6" : undefined}
        />
        {stage > 0 && (
          <path
            d="M14 57V183 M0 111L13 120L0 129"
            stroke={active ? "var(--accent)" : "var(--stage-ink)"}
            strokeWidth="2.2"
            fill="none"
          />
        )}
        <text
          x={94}
          y={32}
          fontFamily="var(--font)"
          fontSize={miniature ? 40 : 25}
          fontWeight={550}
          fill="var(--text)"
        >
          {miniature ? ["IF", "ID", "EX", "MEM", "WB"][stage] : name}
        </text>
        <text
          x={106}
          y={miniature ? 134 : 113}
          fontSize={miniature ? (op?.mnemonic.length === 5 ? 48 : 52) : op ? 34 : 29}
          fontWeight={560}
          fill={active ? "var(--accent-2)" : "var(--text)"}
        >
          {op?.mnemonic ?? (ir === 0 ? (miniature ? "—" : "Bubble") : "X")}
        </text>
        {!miniature && (
          <text x={106} y={152} fontSize={Math.min(23, 268 / (op?.args.length || 1))}>
            {op?.args}
          </text>
        )}
        {!miniature && ir !== 0 && (
          <text
            x={100}
            y={224}
            fontSize={Math.min(24, 312 / detail.length)}
            fontWeight={520}
            fill={active ? "var(--accent-2)" : "var(--text-2)"}
          >
            {detail}
          </text>
        )}
        {open && (
          <OpenChip
            name={name}
            instance={instance}
            x={0}
            y={0}
            width={200}
            height={miniature ? 180 : 55}
            arrowX={184}
            arrowY={15}
          />
        )}
      </g>
    );
  }
  const readout = readouts?.[instance];
  const visible = (p: PinSpec) => !focused || focused.has(instance + ":" + p.id);
  const drawing = focused && w === 200 && h === 220 ? drawings?.[instance] : undefined;
  const title = drawing && compact && name === "Instruction" ? "Fetch" : name;
  const outputs = pins.filter((p) => p.dir === "out" && visible(p));
  const output = outputs.find((p) => p.width > 1) ?? outputs[0];
  const value = output && sig[output.id];
  const short = (v?: Sig) => (!v ? "—" : v.u ? "X" : String(v.v >>> 0));
  let text =
    !value || value.u || value.w !== 32
      ? short(value)
      : "0x" + (value.v >>> 0).toString(16).toUpperCase().padStart(8, "0");
  if (outputs.length > 1 && outputs.every((p) => p.width === 1)) {
    const names = outputs.map((p) => (p.label ?? p.id) + " " + short(sig[p.id])).join("  ");
    text =
      names.length <= 16
        ? names
        : outputs
            .map((p) => short(sig[p.id]))
            .join("")
            .slice(0, 16);
  } else if (outputs[0]?.id === "A" && outputs[1]?.id === "B") {
    const pair = "A " + short(sig.A) + "  B " + short(sig.B);
    if (pair.length <= 16) text = pair;
  }
  // Leave the pin grid untouched for saved circuits. Dense chips use the center
  // column for the title when there is no room for a full-width header.
  const header = pins.every((pin) => pin.at * G >= 55);
  const footer = (output || readout) && pins.every((pin) => h - pin.at * G >= 52);
  const hasPair = text.startsWith("A ") && outputs[1]?.id === "B";
  if (readout) text = readout;
  const readoutLabel =
    !readout && output && !hasPair && (outputs.length === 1 || output.width > 1)
      ? output.label || output.id
      : "";
  const titleWidth = header ? w - 64 : w * 0.44;
  const maxChars = Math.floor(((header ? w / 2 : w * 0.28) - 16) / 9);
  return (
    <g data-chip-package="" data-illustrated={face}>
      <rect
        opacity={drawing ? 0 : 1}
        width={w}
        height={h}
        rx={11}
        fill="var(--panel)"
        stroke={selected ? "var(--accent)" : "var(--line-2)"}
        strokeWidth={1.5}
      />
      {drawing && <StageDrawing drawing={drawing} compact={compact} />}
      {!drawing && header && <path d={"M0 44H" + w} stroke="var(--line)" strokeWidth={1.3} />}
      {!drawing && (
        <g
          transform={
            "translate(" + (header ? 27 : w / 2) + " " + (header ? 22 : h / 2 - 15) + ") scale(.21)"
          }
        >
          <Illustration face={face} color={color} />
        </g>
      )}
      <text
        data-chip-caption={name}
        x={drawing ? w / 2 - 7 : header ? 49 : w / 2}
        y={drawing ? 15 : header ? 22 : h / 2 + 10}
        textAnchor={header && !drawing ? "start" : "middle"}
        dominantBaseline="central"
        fontFamily="var(--font)"
        fontWeight={600}
        fontSize={
          drawing
            ? Math.min(compact ? 28 : 20, (w - 46) / (0.55 * title.length))
            : Math.min(19, (titleWidth - (header && open ? 13 : 0)) / (0.6 * name.length))
        }
        fill="var(--text)"
      >
        {title}
      </text>
      {open && (
        <OpenChip
          instance={instance}
          name={name}
          x={header ? 4 : w * 0.25}
          y={drawing ? -6 : header ? 3 : h / 2 - 38}
          width={header ? w - 8 : w * 0.5}
          height={header ? (drawing ? (compact ? 82 : 50) : 38) : 76}
          arrowX={header ? w - 24 : w / 2 + 23}
          arrowY={header ? (drawing ? 9 : 16) : h / 2 - 21}
        />
      )}
      {pins.map((p) => {
        const label = p.label || p.id;
        const bit = p.width === 1 && sig[p.id];
        const input = p.dir === "in";
        if (drawing) return null;
        return (
          <g key={p.id} data-unused-pin={visible(p) ? undefined : ""}>
            <text
              data-terminal={p.id}
              x={p.dir === "in" ? (drawing ? 9 : 14) : w - (drawing ? 9 : 14)}
              y={p.at * G}
              dominantBaseline="central"
              textAnchor={p.dir === "in" ? "start" : "end"}
              fontFamily="var(--mono)"
              fontWeight={500}
              fontSize={drawing ? 14 : focused ? 17 : 14.5}
              fill="var(--text-2)"
            >
              {label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label}
            </text>
            {!drawing && header && bit && label.length <= 5 && (
              <text
                x={input ? 74 : w - 74}
                y={p.at * G}
                dominantBaseline="central"
                textAnchor="middle"
                fontFamily="var(--mono)"
                fontSize={14.5}
                fontWeight={600}
                fill={
                  bit.u ? "var(--sig-x-text)" : bit.v ? "var(--sig-high-text)" : "var(--text-3)"
                }
              >
                {short(bit)}
              </text>
            )}
          </g>
        );
      })}
      {!drawing && footer && (
        <g transform={"translate(0 " + (h - 41) + ")"}>
          <path
            d={"M1 0H" + (w - 1) + "v29q0 11 -11 11H12Q1 40 1 29Z"}
            fill={color}
            fillOpacity=".055"
          />
          <path d={"M0 0H" + w} stroke="var(--line)" strokeWidth={1.3} />
          {readoutLabel && (
            <text
              x={14}
              y={20}
              fontFamily="var(--mono)"
              fontSize={15}
              fontWeight={550}
              dominantBaseline="central"
              fill="var(--text-2)"
            >
              {readoutLabel.slice(0, 5)}
            </text>
          )}
          <text
            x={readoutLabel ? w - 14 : w / 2}
            y={20}
            dominantBaseline="central"
            xmlSpace="preserve"
            textAnchor={readoutLabel ? "end" : "middle"}
            fontSize={Math.min(
              17,
              (w - 36 - Math.min(5, readoutLabel.length) * 9) / (text.length * 0.62),
            )}
            fontFamily="var(--mono)"
            fontWeight={550}
            fill="var(--text)"
          >
            {text}
          </text>
        </g>
      )}
    </g>
  );
}

function OpenChip({
  instance,
  name,
  x,
  y,
  width,
  height,
  arrowX,
  arrowY,
}: {
  instance: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  arrowX: number;
  arrowY: number;
}) {
  const { open } = useContext(ChipDisplay);
  if (!open) return null;
  return (
    <g
      data-open-package=""
      role="button"
      tabIndex={0}
      aria-label={"Open " + name}
      onPointerDown={(e) => {
        if (e.button === 0 && !e.shiftKey && !e.ctrlKey) e.stopPropagation();
      }}
      onClick={(e) => {
        if (!e.shiftKey && !e.ctrlKey) {
          e.stopPropagation();
          open(instance);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          open(instance);
        }
      }}
    >
      <title>Open {name}</title>
      <rect x={x} y={y} width={width} height={height} rx={8} fill="transparent" />
      <path
        d={"M" + arrowX + " " + arrowY + "h11v11m0-11-11 11"}
        stroke="var(--text-3)"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

// All four instances share one definition. A single highlighted slot shows
// which physical row the selected port uses, including register zero.
export function RegisterBank({
  instance,
  name,
  width,
  height,
  children,
}: {
  instance: string;
  name: string;
  width: number;
  height: number;
  children: React.ReactNode;
}) {
  const { bankRow } = useContext(ChipDisplay);
  if (bankRow === undefined || !/^file[0-3]$/.test(instance)) return children;
  const row = bankRow !== null && instance === "file" + (bankRow >>> 3) ? bankRow : null;
  const color = "var(--sig-high-text)";
  return (
    <g data-chip-package="" data-register-bank={row ?? ""}>
      <rect
        width={width}
        height={height}
        rx={10}
        stroke={row === null ? "var(--line-2)" : color}
        strokeWidth={1.7}
        fill="var(--panel)"
      />
      <g transform={"translate(" + (width / 2 - 43) + " 15)"}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={i * 11}
            width={8}
            height={23}
            rx={2}
            fill={color}
            opacity={row !== null && row % 8 === i ? 1 : 0.2}
          />
        ))}
      </g>
      <text
        x={width / 2}
        y={height - 22}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={row === null ? 15 : 22}
        fill="var(--text)"
        fontFamily="var(--mono)"
        fontWeight={600}
      >
        {row === null ? "R×8" : registerName(row)}
      </text>
      <OpenChip
        instance={instance}
        name={name}
        x={9}
        y={height - 40}
        width={width - 18}
        height={38}
        arrowX={width - 25}
        arrowY={height - 28}
      />
    </g>
  );
}
