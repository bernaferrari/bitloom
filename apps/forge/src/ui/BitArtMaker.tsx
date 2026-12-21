import { runnerCopy } from "./Runner";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  drawingCode,
  fromDrawingCode,
  readDrawing,
  saveDrawing,
  splitDrawing,
  type Drawing,
  type Shelf,
} from "../game/bitArtMaker";
import type { Locale } from "../i18n";
import { machineText } from "./machineText";
import { artCopy } from "./bitArtCopy";
import { makerCopy } from "./bitArtMakerCopy";
import { Tile } from "./BitArtTile";
import { I } from "./icons";
import { sfx } from "./sound";
import "./bitArtMaker.css";

type Play = (drawing: Drawing, restart?: boolean) => void;

export function ArtCodeForm({
  locale,
  play,
  close,
}: {
  locale: Locale;
  play: Play;
  close: () => void;
}) {
  const m = makerCopy[locale];
  const t = machineText(locale);
  const input = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);
  useLayoutEffect(() => input.current?.focus(), []);
  return (
    <form
      data-enter-art=""
      onSubmit={(e) => {
        e.preventDefault();
        const d = fromDrawingCode(input.current?.value);
        if (d) play(d, true);
        else {
          setInvalid(true);
          input.current?.focus();
        }
      }}
    >
      <input
        ref={input}
        aria-label={m.code}
        placeholder="BA1-XXXX-XXXX-XXXX-XXXX"
        maxLength={64}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={invalid}
        aria-describedby={invalid ? "art-code-error" : undefined}
        onChange={() => setInvalid(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
      />
      <button data-go="" type="submit">
        <I.play />
        {t.play}
      </button>
      <button type="button" aria-label={t.close} onClick={close}>
        <I.x />
      </button>
      {invalid && (
        <span role="alert" id="art-code-error">
          {m.invalid}
        </span>
      )}
    </form>
  );
}

export function ShareDrawing({ locale, code }: { locale: Locale; code: string }) {
  const m = makerCopy[locale];
  const input = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ code: string; copied: boolean }>();
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback({ code, copied: true });
    } catch {
      input.current?.select();
      setFeedback({ code, copied: false });
    }
  }
  const status = feedback?.code === code ? feedback.copied : undefined;
  return (
    <div data-share-art="">
      <div>
        <input
          aria-label={m.code}
          readOnly
          value={code}
          ref={input}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
        <button type="button" onClick={copy}>
          {status ? <I.check /> : <I.copy />}
          {status ? m.copied : m.copy}
        </button>
      </div>
      <span role="status">{status === false ? m.manual : m.send}</span>
    </div>
  );
}

// Interpolate skipped cells so one fast swipe is a continuous, undoable stroke.
function stroke(pixels: number[], from: number, to: number, ink: number, mirror: boolean) {
  const next = pixels.slice();
  const x = from % 8,
    y = Math.floor(from / 8),
    dx = (to % 8) - x,
    dy = Math.floor(to / 8) - y;
  const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
  for (let k = 0; k <= steps; k++) {
    const col = Math.round(x + (dx * k) / steps),
      row = Math.round(y + (dy * k) / steps);
    next[8 * row + col] = ink;
    if (mirror) next[8 * row + 7 - col] = ink;
  }
  return next;
}

interface Stroke {
  pointer: number;
  last: number;
  ink: number;
  pixels: number[];
}

export function ArtMaker({
  character,
  locale,
  shelf,
  templates,
  onBack,
  play,
}: {
  locale: Locale;
  character: boolean;
  shelf: Shelf;
  templates: { name: string; pixels: number[] }[];
  onBack: () => void;
  play: Play;
}) {
  const m = makerCopy[locale];
  const t = machineText(locale);
  const [drawing, setDrawing] = useState(readDrawing);
  const [saved, setSaved] = useState<boolean>();
  const [mirror, setMirror] = useState(false);
  const [past, setPast] = useState<Drawing[]>([]);
  const [future, setFuture] = useState<Drawing[]>([]);
  const [cursor, setCursor] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<Stroke>(undefined);
  const code = drawingCode(drawing);
  const preview = useMemo(() => (code ? splitDrawing(drawing) : undefined), [code, drawing]);
  const lit = drawing.pixels.reduce((sum, v) => sum + v, 0);
  useLayoutEffect(() => {
    grid.current?.closest("[data-machine]")?.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  function commit(next: Drawing) {
    setDrawing(next);
    setSaved(saveDrawing(next));
  }
  function update(next: Drawing) {
    setPast([...past.slice(-63), drawing]);
    setFuture([]);
    commit(next);
  }
  function undo() {
    const previous = past.at(-1);
    if (!previous) return;
    setFuture([...future, drawing]);
    setPast(past.slice(0, -1));
    commit(previous);
  }
  function redo() {
    const next = future.at(-1);
    if (!next) return;
    setPast([...past, drawing]);
    setFuture(future.slice(0, -1));
    commit(next);
  }
  function navigate(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const col = index % 8;
    let next = index;
    switch (e.key) {
      case "ArrowUp":
        if (index >= 8) next -= 8;
        break;
      case "ArrowDown":
        if (index < 56) next += 8;
        break;
      case "ArrowLeft":
        if (col > 0) next--;
        break;
      case "ArrowRight":
        if (col < 7) next++;
        break;
      case "Home":
        next -= col;
        break;
      case "End":
        next += 7 - col;
        break;
      default:
        return;
    }
    e.preventDefault();
    grid.current?.querySelectorAll("button")[next]?.focus();
  }
  function begin(index: number, pointer?: number) {
    const ink = 1 - drawing.pixels[index]!;
    const pixels = stroke(drawing.pixels, index, index, ink, mirror);
    if (pointer !== undefined) {
      grid.current?.setPointerCapture(pointer);
      drag.current = { pointer, last: index, ink, pixels };
    }
    setCursor(index);
    update({ ...drawing, pixels });
    sfx(ink ? "on" : "off");
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || e.pointerId !== state.pointer) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) * 8) / box.width),
      y = Math.floor(((e.clientY - box.top) * 8) / box.height);
    if (x < 0 || x >= 8 || y < 0 || y >= 8) return;
    const i = y * 8 + x;
    if (i === state.last) return;
    state.pixels = stroke(state.pixels, state.last, i, state.ink, mirror);
    state.last = i;
    commit({ ...drawing, pixels: state.pixels });
  }
  return (
    <section
      data-studio=""
      data-art-studio=""
      data-maker=""
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === "Escape") {
          e.preventDefault();
          onBack();
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        }
      }}
    >
      <div data-art-top="">
        <div>
          <small>{character ? "Pixel Run · Bit Art" : "Bit Art"}</small>
          <h1>{character ? runnerCopy[locale][3] : m.make}</h1>
        </div>
        <button type="button" onClick={onBack}>
          <I.arrowLeft />
          {m.back}
        </button>
      </div>
      <p>
        <span data-draw-long="">{character ? m.drawShort : m.draw}</span>
        <span data-draw-short="">{m.drawShort}</span>
        {character && " " + m.goal}
      </p>
      <div data-maker-layout="">
        <div data-drawing="">
          <div data-ink-title="">
            <span>{artCopy[locale][0]}</span>
            <span>{lit}/64</span>
          </div>
          <div
            data-ink=""
            role="group"
            aria-label={m.keyboard}
            ref={grid}
            onPointerMove={move}
            onPointerUp={move}
            onLostPointerCapture={() => {
              drag.current = undefined;
            }}
          >
            {drawing.pixels.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-label={String.fromCharCode(65 + (i % 8)) + (1 + Math.floor(i / 8))}
                aria-pressed={!!v}
                tabIndex={i === cursor ? 0 : -1}
                onFocus={() => setCursor(i)}
                onKeyDown={(e) => navigate(e, i)}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0 || drag.current) return;
                  e.preventDefault();
                  begin(i, e.pointerId);
                }}
                onClick={(e) => {
                  if (e.detail === 0) begin(i);
                }}
              />
            ))}
          </div>
          <div data-paint-tools="">
            <button
              type="button"
              title={m.undo}
              aria-label={m.undo}
              disabled={!past.length}
              onClick={undo}
            >
              <I.undo />
            </button>
            <button
              type="button"
              title={m.redo}
              aria-label={m.redo}
              disabled={!future.length}
              onClick={redo}
            >
              <I.redo />
            </button>
            <button type="button" aria-pressed={mirror} onClick={() => setMirror(!mirror)}>
              <svg
                width="17"
                height="17"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M6 4v10H1z M12 4v10h5z M9 1v16" />
              </svg>
              {m.mirror}
            </button>
            <button
              type="button"
              disabled={!lit}
              onClick={() => update({ ...drawing, pixels: Array<number>(64).fill(0) })}
            >
              <I.trash />
              {m.clear}
            </button>
          </div>
        </div>
        <div data-art-build="">
          <div data-depth="">
            <strong>{m.gates}</strong>
            <div role="group" aria-label={m.gates}>
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={n === drawing.depth}
                  onClick={() => {
                    if (n !== drawing.depth) update({ ...drawing, depth: n });
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div data-preview-art="">
            <div>
              <strong>{m.layers}</strong>
              <button
                type="button"
                disabled={!code}
                onClick={() => {
                  update({ ...drawing, seed: (drawing.seed + 1) % 64 });
                  sfx("pick");
                }}
              >
                <I.reset />
                {m.shuffle}
              </button>
            </div>
            <div data-pieces="">
              {preview ? (
                preview.plate.layers.map((layer, i) => (
                  <div key={i}>
                    <Tile bits={layer} />
                  </div>
                ))
              ) : (
                <span role="status">{m.empty}</span>
              )}
            </div>
            {!character && <p>{m.goal}</p>}
          </div>
          <button data-go="" type="button" disabled={!code} onClick={() => play(drawing, true)}>
            <I.play />
            {m.preview}
          </button>
          {code && <ShareDrawing locale={locale} code={code} />}
          {saved === false && <span role="status">{m.unavailable}</span>}
        </div>
      </div>
      {templates.length > 0 && (
        <div data-art-stamps="">
          <strong>{m.stamps}</strong>
          {templates.map(({ name, pixels }) => (
            <button
              type="button"
              key={name}
              aria-label={m.stamps + " · " + name}
              onClick={() => {
                if (pixels.some((bit, i) => drawing.pixels[i] !== bit))
                  update({ ...drawing, pixels });
                grid.current?.scrollIntoView({ block: "nearest" });
              }}
            >
              <Tile bits={pixels} />
            </button>
          ))}
        </div>
      )}
      {shelf.recent.length > 0 && (
        <div data-art-recent="">
          <strong>{m.recent}</strong>
          {shelf.recent.map((item) => {
            const source = fromDrawingCode(item.code)!;
            return (
              <button
                key={item.code}
                title={item.code}
                type="button"
                aria-label={
                  item.code +
                  " · " +
                  m.gates +
                  " " +
                  source.depth +
                  (item.won ? " · " + t.solved : "")
                }
                onClick={() => play(source)}
              >
                <Tile bits={source.pixels} />
                <small>{source.depth}</small>
                {item.won && <I.check size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
