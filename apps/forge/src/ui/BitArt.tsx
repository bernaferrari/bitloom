import { PlayPicture } from "./Runner";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  fromDrawingCode,
  playDrawing,
  readShelf,
  saveShelf,
  splitDrawing,
  type Drawing,
  type Shelf,
} from "../game/bitArtMaker";
import { ArtMaker, ArtCodeForm, ShareDrawing } from "./BitArtMaker";
import { Tile } from "./BitArtTile";
import { makerCopy } from "./bitArtMakerCopy";
import type { Locale } from "../i18n";
import {
  artHardware,
  label,
  ops,
  paint,
  plates,
  readArt,
  saveArt,
  suggest,
  type Op,
} from "../game/bitArt";
import type { getProgress } from "../state/storage";
import { machineText } from "./machineText";
import { artGoal, buildArtCircuit } from "../game/bitArtCircuit";
import { engine, loadProject } from "../state/editor";
import { rememberChallenge } from "../state/share";
import { artCopy, probeCopy, studioCopy } from "./bitArtCopy";
import { sfx } from "./sound";
import { I } from "./icons";
import "./bitArt.css";

const wirePicture = {
  en: "Wire the picture", pt: "Ligue o desenho", fr: "Câble le dessin",
  hi: "चित्र के तार जोड़ें", "zh-CN": "为图案接线", "zh-TW": "為圖案接線",
};

export function useBitArt(progress: ReturnType<typeof getProgress>, locale: Locale) {
  const [save, setSave] = useState(readArt);
  const { index, rows, wins } = save;
  const [probe, setProbe] = useState<number>();
  const [slot, setSlot] = useState(0);
  const [history, setHistory] = useState<Op[][]>([]);
  const [hint, setHint] = useState<ReturnType<typeof suggest>>();
  const hardware = useMemo(() => artHardware(progress), [progress]);
  const [making, setMaking] = useState<false | "picture" | "character">(false);
  const [shelf, setShelf] = useState(readShelf);
  const [storageFailed, setStorageFailed] = useState(false);
  const print = shelf.playing ? shelf.recent[0] : undefined;
  const drawing = useMemo(() => fromDrawingCode(print?.code), [print?.code]);
  const picture = useMemo(() => (drawing ? splitDrawing(drawing) : undefined), [drawing]);
  const plate = picture?.plate ?? plates[index]!;
  const row = print?.row ?? rows[index]!;
  const result = paint(plate, row, hardware.gates);
  const code = print?.code ?? "gallery:" + (index + 1);
  const goal = useMemo(() => artGoal(plate, row, code), [plate, row, code]);
  function inspectCircuit(repair = false) {
    if (!goal) return;
    const mismatch = result.output.findIndex((v, i) => v !== plate.target[i]);
    const cell = probe ?? (mismatch >= 0 ? mismatch : Math.max(0, plate.target.indexOf(1)));
    const name =
      "Bit Art · " +
      (print?.code ?? index + 1) +
      " · " +
      String.fromCharCode(65 + (cell % 8)) +
      (1 + Math.floor(cell / 8));
    const project = buildArtCircuit(row, name, repair);
    rememberChallenge(project.id, goal);
    loadProject(project);
    const switches = project.circuits[project.main]!.parts.filter((p) => p.kind === "switch");
    switches.forEach((part, i) => engine.setInput(part.id, plate.layers[i]![cell]!));
  }
  const count = wins.filter(Boolean).length;
  const copy = artCopy[locale];
  function commit(data: typeof save) {
    setSave(data);
    saveArt(data);
    setHint(undefined);
  }
  function updateShelf(next: Shelf) {
    setShelf(next);
    setStorageFailed(!saveShelf(next));
  }
  function reset() {
    setMaking(false);
    setHint(undefined);
    setProbe(undefined);
    setSlot(0);
    setHistory([]);
    sfx("pick");
  }
  function play(d: Drawing, restart = false) {
    reset();
    updateShelf(playDrawing(shelf, d, restart));
  }
  function go(i: number) {
    reset();
    if (shelf.playing) updateShelf({ ...shelf, playing: false });
    commit({ ...save, index: i });
  }
  function next() {
    if (drawing) return play({ ...drawing, seed: (drawing.seed + 1) % 64 }, true);
    const i = plates.map((_, k) => (index + k + 1) % plates.length).find((k) => !wins[k]);
    go(i ?? (index + 1) % plates.length);
  }
  function change(sockets: Op[]) {
    const solved = paint(plate, sockets, hardware.gates).won;
    sfx(solved ? "success" : "connect");
    if (print) {
      setHint(undefined);
      updateShelf({
        playing: true,
        recent: [{ ...print, row: sockets, won: solved || print.won }, ...shelf.recent.slice(1)],
      });
      return;
    }
    const nextRows = rows.slice();
    nextRows[index] = sockets;
    const nextWins = wins.slice();
    if (solved) nextWins[index] = sockets;
    commit({ ...save, rows: nextRows, wins: nextWins });
  }
  function put(op: Op) {
    if (row[slot] === op) return;
    setHistory([...history.slice(-31), row]);
    const updated = row.slice();
    updated[slot] = op;
    change(updated);
  }
  function undo() {
    const prev = history.at(-1);
    if (prev) {
      setSlot(prev.findIndex((v, i) => v !== row[i]));
      change(prev);
      setHistory(history.slice(0, -1));
    }
  }
  function key(k: string) {
    if (making) return;
    if (k === "b") return undo();
    if (k === "a") {
      if (result.won) return next();
      const op = row[slot];
      return put(ops[op ? (ops.indexOf(op) + 1) % ops.length : 0]!);
    }
    if (k === "up" || k === "down") {
      if (drawing) return;
      go((index + (k === "up" ? -1 : 1) + plates.length) % plates.length);
    } else setSlot((slot + (k === "left" ? -1 : 1) + row.length) % row.length);
  }
  function reveal() {
    const suggestion = suggest(plate, row);
    if (suggestion) {
      setHint(suggestion);
      setSlot(suggestion.index);
    }
  }
  function inspect() {
    const cell = Array.from({ length: 64 }, (_, i) => ((probe ?? -1) + 1 + i) % 64).find(
      (i) => result.output[i] !== plate.target[i],
    );
    setProbe(cell);
  }
  return {
    making,
    setMaking,
    shelf,
    play,
    print,
    drawing,
    storageFailed,
    inspectCircuit: goal ? inspectCircuit : undefined,
    probe,
    setProbe,
    canUndo: !!history.length,
    inspect,
    count,
    copy,
    index,
    plate,
    row,
    result,
    slot,
    hardware,
    hint,
    put,
    setSlot,
    undo,
    go,
    next,
    key,
    reveal,
    wins,
    locale,
  };
}
type Art = ReturnType<typeof useBitArt>;

function ArtGallery({ art }: { art: Art }) {
  return (
    <details data-art-collection="">
      <summary>
        <I.grid /> {makerCopy[art.locale].collection}
        <span>
          {art.count}/{plates.length}
        </span>
        <I.chevronDown />
      </summary>
      <div data-art-gallery="">
        {plates.map((p, i) => (
          <button
            type="button"
            key={i}
            aria-label={"Bit Art " + (i + 1) + (art.wins[i] ? " ✓" : "")}
            aria-pressed={i === art.index}
            onClick={(e) => {
              const menu = e.currentTarget.closest("details")!;
              menu.open = false;
              menu.querySelector("summary")?.focus({ preventScroll: true });
              art.go(i);
            }}
          >
            {art.wins[i] ? <Tile bits={p.target} /> : String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </details>
  );
}

export function ArtStudio({
  art,
  back,
  playAs,
  build,
}: {
  art: Art;
  back: () => void;
  playAs: (pixels: string) => void;
  build: (op: Op) => void;
}) {
  const { copy, plate, row, slot, result, hardware, locale } = art;
  const [hover, setHover] = useState<number>();
  const [enter, setEnter] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const m = makerCopy[locale];
  useLayoutEffect(() => {
    top.current?.closest("[data-machine]")?.scrollTo({ top: 0, behavior: "instant" });
  }, [art.making, art.index, art.print?.code]);
  if (art.making)
    return (
      <ArtMaker
        locale={locale}
        character={art.making === "character"}
        shelf={art.shelf}
        templates={[
          ...(art.drawing ? [{ name: m.custom, pixels: art.drawing.pixels }] : []),
          ...plates.flatMap((p, i) =>
            art.wins[i] ? [{ name: "Bit Art " + (i + 1), pixels: p.target }] : [],
          ),
        ]}
        onBack={() => {
          if (art.making === "character") back();
          art.setMaking(false);
        }}
        play={art.play}
      />
    );
  const probe = art.probe ?? hover;
  const t = machineText(locale);
  const w = studioCopy[locale];
  const op = row[slot]!;
  const firstMissing = [op, ...row, ...ops].find((k) => !hardware.installed.has(k));
  const a = result.steps[slot]!,
    b = plate.layers[slot + 1]!,
    y = result.steps[slot + 1]!;
  const extra = slot < row.length - 1;
  const chain = row.length > 1;
  const won = result.won;
  const pairs = a.map((bit, i) => bit * 2 + b[i]!);
  const selected = probe === undefined ? undefined : pairs[probe];
  const peers = art.probe === undefined ? undefined : pairs.map((pair) => pair === selected);
  const paired = {
    en: "Squares with the same inputs",
    pt: "Quadrados com as mesmas entradas",
    fr: "Cases avec les mêmes entrées",
    hi: "एक जैसे इनपुट वाले खाने",
    "zh-CN": "输入相同的格子",
    "zh-TW": "輸入相同的格子",
  }[locale];
  function picture(bits: number[], name: string, kind: string) {
    return (
      <button
        type="button"
        data-picture={kind}
        aria-label={name}
        onKeyDown={(e) => {
          const selected = art.probe ?? 0;
          let next = selected;
          switch (e.key) {
            case "ArrowUp":
              next = Math.max(0, selected - 8);
              break;
            case "ArrowDown":
              next = Math.min(63, selected + 8);
              break;
            case "ArrowLeft":
              next = Math.max(0, selected - 1);
              break;
            case "ArrowRight":
              next = Math.min(63, selected + 1);
              break;
            case "Home":
              next = 0;
              break;
            case "End":
              next = 63;
              break;
            default:
              return;
          }
          e.preventDefault();
          setHover(undefined);
          art.setProbe(next);
        }}
        onPointerLeave={() => setHover(undefined)}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          setHover(cellAt(e));
        }}
        onClick={(e) => {
          if (e.detail === 0) {
            art.setProbe(((art.probe ?? -1) + 1) % 64);
            return;
          }
          const cell = cellAt(e);
          if (cell !== undefined) art.setProbe(cell);
        }}
      >
        <span>
          {name}
          {probe !== undefined && <b> · {bits[probe]}</b>}
        </span>
        <Tile bits={bits} probe={probe} peers={won ? undefined : peers} />
      </button>
    );
  }
  function cellAt(e: React.MouseEvent<HTMLButtonElement>) {
    const box = e.currentTarget.querySelector("svg")!.getBoundingClientRect();

    const x = Math.floor(((e.clientX - box.left) * 8) / box.width);
    const y = Math.floor(((e.clientY - box.top) * 8) / box.height);
    if (x >= 0 && x < 8 && y >= 0 && y < 8) return y * 8 + x;
    return undefined;
  }
  return (
    <section data-studio="" data-art-studio="" data-won={won}>
      <div data-art-top="" ref={top}>
        <div>
          <small>
            Bit Art ·{" "}
            {art.print ? m.custom + " · Pixel Run" : art.index + 1 + " / " + plates.length}
          </small>
          <h1>{art.print ? m.match : art.index === 0 ? w[3] : w[12]}</h1>
        </div>
        <div data-art-nav="">
          <button
            type="button"
            data-make-art=""
            onClick={() => {
              setEnter(false);
              art.setMaking("picture");
            }}
          >
            <I.edit />
            {m.make}
          </button>
          <button type="button" aria-expanded={enter} onClick={() => setEnter(!enter)}>
            <I.paste />
            {m.load}
          </button>
          {art.print ? (
            <button
              type="button"
              onClick={() => {
                setEnter(false);
                art.go(art.index);
              }}
            >
              <I.grid />
              {m.collection}
            </button>
          ) : (
            <button type="button" onClick={back}>
              <I.play />
              Pixel Run
            </button>
          )}
        </div>
      </div>
      {enter && (
        <ArtCodeForm
          locale={locale}
          play={(d) => {
            setEnter(false);
            art.play(d, true);
          }}
          close={() => setEnter(false)}
        />
      )}
      <p data-art-task="">{row.length === 1 ? w[4] : m.chain}</p>
      {row.length > 1 && (
        <div data-sockets="">
          {row.map((v, i) => (
            <button
              type="button"
              key={i}
              aria-label={copy[13] + " " + (i + 1) + " · " + label[v]}
              aria-pressed={i === slot}
              onClick={() => art.setSlot(i)}
            >
              <Tile bits={result.steps[i + 1]!} probe={probe} />
              <span>
                <span data-slot-label="">{copy[13]} </span>
                {i + 1}
              </span>
              <span data-step-equation="">
                {probe === undefined ? (
                  label[v]
                ) : (
                  <>
                    {result.steps[i]![probe]} {v === "anotb" ? "∧ ¬" : label[v]}{" "}
                    {plate.layers[i + 1]![probe]} = {result.steps[i + 1]![probe]}
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      <div data-art-board="">
        <div data-layer="" data-extra={chain}>
          {picture(a, slot ? "A ← " + w[2] + " " + slot : w[0], "a")}
          <strong data-art-op="">{label[op]}</strong>
          {picture(
            b,
            slot ? "B ← " + w[1].replace("B", String.fromCharCode(66 + slot)) : w[1],
            "b",
          )}
          <i>→</i>
          {picture(y, row.length === 1 ? w[2] : extra ? w[2] + " " + (slot + 1) : w[10], "y")}
          {extra
            ? picture(result.output, w[10], "final")
            : chain && (
                <span data-chain-end="" aria-hidden="true">
                  →
                </span>
              )}
          {picture(plate.target, copy[0], "target")}
        </div>
        <div data-probe-line="">
          <span aria-live={hover === undefined ? "polite" : "off"}>
            {probe === undefined ? (
              w[5]
            ) : (
              <>
                {String.fromCharCode(65 + (probe % 8))}
                {1 + Math.floor(probe / 8)} · {a[probe]} {op === "anotb" ? "AND NOT" : label[op]}{" "}
                {b[probe]} = {y[probe]}
                {extra ? " · " + w[10] + " " + result.output[probe] : ""} · {copy[0]}{" "}
                {plate.target[probe]}
              </>
            )}
          </span>
          <span data-match="" role="status">
            {won && "✓ "}
            <span>
              {won
                ? art.print
                  ? t.solved
                  : art.count === plates.length
                    ? copy[10]
                    : copy[15]
                : w[11]}{" "}
              ·{" "}
            </span>
            {result.matches}/64
          </span>
          {!peers && (
            <svg
              aria-hidden="true"
              data-art-meter=""
              viewBox="0 0 255 8"
              preserveAspectRatio="none"
            >
              {result.output.map((_, i) => (
                <rect
                  key={i}
                  width="3"
                  height="8"
                  rx="1"
                  x={i * 4}
                  fill={i < result.matches ? "#74edcc" : "#41516d"}
                />
              ))}
            </svg>
          )}
          {peers && (
            <div
              data-art-pairs=""
              role="group"
              aria-label={paired + " · " + peers.filter(Boolean).length}
            >
              <span>
                {paired} · {peers.filter(Boolean).length}
              </span>
              {hardware.gates[op].map((output, pair) => {
                const point = pairs.indexOf(pair);
                return (
                  <button
                    type="button"
                    key={pair}
                    disabled={point < 0}
                    aria-pressed={pair === selected}
                    aria-label={`${pair >> 1} ${label[op]} ${pair % 2} = ${output}`}
                    onClick={() => {
                      setHover(undefined);
                      art.setProbe(point);
                    }}
                  >
                    <b>{pair >> 1}</b>
                    <b>{pair % 2}</b> → <b>{output}</b>
                  </button>
                );
              })}
              <button
                type="button"
                aria-label={t.close}
                onClick={() => {
                  setHover(undefined);
                  art.setProbe(undefined);
                }}
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>
      <div data-art-ops="">
        {ops.map((k, i) => (
          <button key={k} type="button" aria-pressed={op === k} onClick={() => art.put(k)}>
            <b>
              {label[k]} {hardware.installed.has(k) && <I.chip size={14} />}
            </b>
            <span>{w[6 + i]}</span>
          </button>
        ))}
      </div>
      <div data-art-actions="">
        <button
          type="button"
          aria-label={t.rewind}
          title={t.rewind}
          disabled={!art.canUndo}
          onClick={art.undo}
        >
          <I.undo />
          <span>{t.rewind}</span>
        </button>
        {!won && (
          <button type="button" onClick={art.inspect}>
            {probeCopy[locale][probe === undefined ? 0 : 1]}
          </button>
        )}
        {art.drawing && (
          <button
            type="button"
            aria-label={m.replay}
            title={m.replay}
            data-art-replay=""
            onClick={() => art.play(art.drawing!, true)}
          >
            <I.reset />
            <span>{m.replay}</span>
          </button>
        )}
        {won && <PlayPicture locale={locale} pixels={result.output} play={playAs} />}
        {art.inspectCircuit && (
          <button data-art-inspect="" aria-label={t.inspect} title={t.inspect} type="button" onClick={() => art.inspectCircuit?.()}>
            <I.schematic />
            <span>{t.inspect}</span>
          </button>
        )}
        {!won && (
          <button type="button" onClick={art.reveal}>
            {art.hint
              ? copy[13] + " " + (art.hint.index + 1) + " → " + label[art.hint.op]
              : copy[8]}
          </button>
        )}

        {won && (
          <button data-go="" type="button" onClick={art.next}>
            {art.print ? m.remix : art.count === plates.length ? copy[14] : t.next} <I.arrowRight />
          </button>
        )}
      </div>
      {won && art.inspectCircuit && (
        <button data-wire-picture="" type="button" onClick={() => art.inspectCircuit?.(true)}>
          <I.schematic size={18} />
          {wirePicture[locale]}
          <I.arrowRight size={16} />
        </button>
      )}
      {art.print ? (
        <ShareDrawing code={art.print.code} locale={locale} />
      ) : (
        <ArtGallery art={art} />
      )}
      {art.storageFailed && <p role="status">{m.unavailable}</p>}
      <div data-art-hardware="">
        <span data-art-chips="">
          <I.chip size={17} />
          {hardware.installed.has(op)
            ? t.yourChip + " · " + label[op]
            : t.builtIn + " · " + label[op]}{" "}
          · {t.library} {hardware.installed.size}/4
        </span>
        {firstMissing && (
          <button type="button" onClick={() => build(firstMissing)}>
            {t.build} {label[firstMissing]} <I.arrowRight size={14} />
          </button>
        )}
      </div>
    </section>
  );
}
