import { useLabText } from "./labText";
import { RunnerSprite } from "./Runner";
import { readRun, writeRun, readScore, saveKey } from "../state/pixelScores";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  columns,
  firstGateBoard,
  moveRun,
  openingBoard,
  routeTargets,
  startRun,
  tracks,
  type Run,
  type Invert,
} from "../game/pixelRun";
import type { Locale } from "../i18n";
import { recordMoves } from "../game/consoleProgram";
import "./pixelRun.css";

const copy = {
  en: [
    "Slide to collect ⚡",
    "Flip",
    "Undo",
    "Clear!",
    "Next",
    "Retry",
    "Best",
    "All clear!",
    "Play again",
    "Moves",
    "Gates",
  ],
  pt: [
    "Deslize e colete ⚡",
    "Inverter",
    "Voltar",
    "Pronto!",
    "Avançar",
    "Repetir",
    "Recorde",
    "Completou!",
    "Rejogar",
    "Jogadas",
    "Portas",
  ],
  hi: [
    "खिसककर ⚡ लें",
    "पलटें",
    "वापस",
    "पूरा!",
    "आगे",
    "फिर से",
    "श्रेष्ठ",
    "सब पूरे!",
    "फिर खेलें",
    "चालें",
    "गेट",
  ],
  fr: [
    "Glisse vers ⚡",
    "Inverser",
    "Retour",
    "Bravo !",
    "Suite",
    "Rejouer",
    "Record",
    "Terminé !",
    "Rejouer",
    "Coups",
    "Portes",
  ],
  "zh-CN": [
    "滑动收集 ⚡",
    "取反",
    "撤销",
    "过关！",
    "下一关",
    "重试",
    "最佳",
    "全部通关！",
    "再玩一次",
    "步数",
    "逻辑门",
  ],
  "zh-TW": [
    "滑動收集 ⚡",
    "反相",
    "復原",
    "過關！",
    "下一關",
    "重試",
    "最佳",
    "全部通關！",
    "再玩一次",
    "步數",
    "邏輯閘",
  ],
} as const;

const gateCopy = {
  en: ["Your NOT", "opens", "open"],
  pt: ["Sua NOT", "abre", "livre"],
  hi: ["आपका NOT", "खोलें", "खुला"],
  fr: ["Ton NOT", "ouvre", "libre"],
  "zh-CN": ["你的 NOT", "开启", "已开启"],
  "zh-TW": ["你的 NOT", "開啟", "已開啟"],
} as const;

const boardName = {
  en: "Board",
  pt: "Fase",
  fr: "Niveau",
  hi: "स्तर",
  "zh-CN": "关卡",
  "zh-TW": "關卡",
};
const x = (cell: number) => (cell % columns) * 16 + 8;
const y = (cell: number) => Math.floor(cell / columns) * 16 + 8;
const coordinates = (cell: number) =>
  String.fromCharCode(65 + (cell % columns)) + (1 + Math.floor(cell / columns));
interface PixelProps {
  runner?: string;
  replay?: import("./ArcadeProgram").Replay;
  input: { key: string; seq: number; board?: number };
  onManual?: (state: { run: Run; scores: number[] }) => void;
  resume?: Run;
  locale: Locale;
  customBoard?: readonly string[];
  invert?: Invert;
  onRecord?: (moves: ReturnType<typeof recordMoves>) => void;
  onWin?: (level: number) => void;
}

export function PixelRun(props: PixelProps) {
  const layout = props.customBoard?.join("");
  return <RunScreen key={layout} {...props} layout={layout} />;
}
function RunScreen({
  runner = "",
  input,
  locale,
  invert,
  onWin,
  onRecord,
  onManual,
  resume,
  layout,
  replay,
}: PixelProps & { layout?: string }) {
  const { say } = useLabText();
  const maps = useMemo(() => (layout ? [layout] : tracks), [layout]);
  const [slide, flip, undo, clear, , retry, best, all, again, moves, gates] = copy[locale];
  const [scores, setScores] = useState(() => (layout ? [0] : readScore()));
  const [manual, setRun] = useState(
    () =>
      resume ??
      (layout ? undefined : readRun(!!invert)) ??
      startRun(openingBoard(scores, !!invert && !layout), maps),
  );
  useEffect(() => {
    if (!layout) writeRun(manual, !!invert);
    onRecord?.(recordMoves(manual));
  }, [manual, onRecord, layout, invert]);
  useEffect(() => {
    onManual?.({ run: manual, scores });
  }, [manual, scores, onManual]);
  const run = useMemo(
    () =>
      replay
        ? replay.keys.reduce(
            (r, key) => (r.bolts.length ? moveRun(r, key, invert, maps) : r),
            startRun(layout ? 0 : replay.board, maps),
          )
        : manual,
    [manual, replay, invert, maps, layout],
  );
  const last = useRef(input.seq);
  useEffect(() => {
    if (input.seq === last.current) return;
    last.current = input.seq;
    if (replay) return;
    if (input.board !== undefined && maps[input.board]) {
      setRun(startRun(input.board, maps));
      return;
    }
    if (!layout && input.key === "a" && !run.bolts.length) {
      setRun(startRun(openingBoard(scores, false), maps));
      return;
    }
    const updated = moveRun(run, input.key, invert, maps);
    setRun(updated);
    if (run.bolts.length && !updated.bolts.length) {
      const records = [...scores];
      records[run.board] = Math.min(scores[run.board] || Infinity, updated.moves);
      setScores(records);
      if (layout) return;
      try {
        localStorage.setItem(saveKey, JSON.stringify(records));
      } catch {
        /* Records remain in memory when browser storage is disabled. */
      }
      onWin?.(run.board + 1);
    }
  }, [input.board, input.seq, input.key, run, scores, invert, onWin, maps, layout, replay]);
  const level = maps[run.board]!;
  const previous = run.previous.at(-1)?.position;
  const won = !run.bolts.length;
  const final =
    layout || replay
      ? run.board === maps.length - 1
      : scores.every((score, i) => score > 0 && score === routeTargets()[i]);
  const map = Array.from(level);
  const available = map.flatMap((v, i) =>
    v === "1" || v === "0" ? [coordinates(i) + "=" + v] : [],
  );
  const [yourNot, opens, open] = gateCopy[locale];
  const previousBit = run.previous.at(-1)?.bit;
  const flipped = previousBit !== undefined && previousBit !== run.bit;
  const chip = invert ? yourNot : "NOT";
  const transition = flipped ? previousBit + " → " + chip + " → " + run.bit : "";
  const needFlip = map.includes(String(1 - run.bit));
  const gateTip = needFlip && (!run.moves || (!layout && run.board === firstGateBoard));
  const status = won
    ? final
      ? all
      : clear
    : [
        transition,
        coordinates(run.position),
        "⚡ " + run.bolts.map(coordinates).join(" "),
        "A=" + run.bit,
        available.length ? gates + " " + available.join(" ") : "",
        moves + " " + run.moves,
      ]
        .filter(Boolean)
        .join(". ");
  return (
    <section data-pixel-run="" aria-label={say("Pixel Run")}>
      <div data-pixel-hud="">
        <b>
          {run.board + 1}/{maps.length}
        </b>
        <span>⚡ {run.bolts.length}</span>
        <span title={moves}>↦ {run.moves}</span>
        <b>A = {run.bit}</b>
      </div>
      <span data-pixel-live="" role="status" aria-atomic="true">
        {status}
      </span>
      <svg viewBox="0 0 144 80" aria-hidden="true" shapeRendering="crispEdges">
        <path
          stroke="var(--pixel-grid)"
          fill="none"
          d="M8 8H136M8 24H136M8 40H136M8 56H136M8 72H136M8 8V72M24 8V72M40 8V72M56 8V72M72 8V72M88 8V72M104 8V72M120 8V72M136 8V72"
        />
        {previous !== undefined && (
          <line
            x1={x(previous)}
            y1={y(previous)}
            x2={x(run.position)}
            y2={y(run.position)}
            stroke="var(--pixel-trail)"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
        )}
        {map.map((v, i) => (
          <g key={i} transform={"translate(" + x(i) + " " + y(i) + ")"}>
            {v === "#" ? (
              <>
                <rect x="-8" y="-8" width="16" height="16" fill="var(--pixel-edge)" />
                <rect x="-7" y="-7" width="14" height="14" fill="var(--pixel-wall)" />
                <path d="M-6 5V-6H6" fill="none" stroke="var(--pixel-bevel)" strokeWidth="2" />
                <path d="M0 -4V4M-4 0H4" stroke="var(--pixel-screw)" strokeWidth="2" />
              </>
            ) : v === "0" || v === "1" ? (
              <g
                key={run.bit}
                data-pixel-gate={v}
                data-open={Number(v) === run.bit}
                data-flipped={flipped}
                stroke={Number(v) === run.bit ? "var(--pixel-pass)" : "var(--pixel-block)"}
              >
                <rect
                  x="-7"
                  y="-7"
                  width="14"
                  height="14"
                  strokeDasharray={Number(v) === run.bit ? "3 3" : undefined}
                  fill="var(--pixel-gate)"
                  strokeWidth="2"
                />
                <path
                  d={v === "0" ? "M-2 -3H2V3H-2Z" : "M-2 -1L0 -3V3M-2 3H2"}
                  strokeWidth="2"
                  fill="none"
                />
              </g>
            ) : run.bolts.includes(i) ? (
              <g data-charge="">
                <path d="M1 -7H6L2 -2H6L-3 7L-1 1H-6Z" fill="var(--pixel-gold)" />
                <path d="M0 -4H2L-1 -1H-2Z" fill="var(--pixel-shine)" />
              </g>
            ) : (
              <rect x="-1" y="-1" width="2" height="2" fill="var(--pixel-dot)" />
            )}
          </g>
        ))}
        <g
          data-pixel-bot=""
          transform={"translate(" + x(run.position) + " " + y(run.position) + ")"}
        >
          <RunnerSprite pixels={runner} />
        </g>
      </svg>
      {won ? (
        <div data-pixel-victory="">
          <b>{final ? all : clear}</b>
          <span>
            {moves} {run.moves} {replay ? say("· CPU") : "· " + best + " " + scores[run.board]}
          </span>
          <span>
            {replay ? (
              "✓"
            ) : (
              <>
                A · {final ? again : boardName[locale] + " " + (openingBoard(scores, false) + 1)} ·
                B {retry}
              </>
            )}
          </span>
        </div>
      ) : (
        <div data-pixel-tip="">
          {replay ? (say("Mini-Beta")) : flipped ? (
            <span key={run.bit} data-pixel-flip="">
              {transition}
              {map.includes(String(run.bit)) ? " · " + open : ""}
            </span>
          ) : gateTip ? (
            <span data-pixel-hint="">
              A · {chip} {opens} {1 - run.bit}
            </span>
          ) : !run.moves && !available.length ? (
            slide
          ) : (
            <>
              <span>A {flip}</span>
              <span>B {undo}</span>
            </>
          )}
        </div>
      )}
    </section>
  );
}
