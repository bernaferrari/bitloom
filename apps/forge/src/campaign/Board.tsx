import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from "react";
import { layout, gap, width } from "./diagram";
import { roundedPath } from "../model/geometry";
import { partGeom, type PinSpec } from "../model/library";
import type { Part, Wire } from "../model/types";
import type { Engine } from "../sim/engine";
import { I } from "../ui/icons";
import { address } from "./hardware";
import type { PathProject, Stage } from "./path";
import type { Words } from "./words";

function previewPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const middle = (a.x + b.x) / 2;
  return roundedPath([a, { x: middle, y: a.y }, { x: middle, y: b.y }, b], 8);
}
export function pinValue(engine: Engine, part: Part, pin: PinSpec) {
  const signal = engine.value(engine.netAt(part.id, pin.id, pin.dir), pin.width);
  return signal.u || signal.z ? "X" : String(signal.v);
}

export function pinName(p: PathProject, id: Stage, key: string) {
  const [part, pin] = key.split(".");
  const item = p.circuits[id]!.parts.find((q) => q.id === part)!;
  const terminal = partGeom(item, p).pins.find((q) => q.id === pin);
  const text =
    terminal?.label ?? ({ i0: "1", i1: "2", clk: "CLK" } as Record<string, string>)[pin!];
  return (item.label ?? part) + (text ? "." + text : "");
}

function Symbol({ kind }: { kind: string }) {
  if (kind === "nand" || kind === "or" || kind === "xor")
    return (
      <svg
        viewBox="0 0 52 34"
        width="38"
        height="26"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        aria-hidden="true"
      >
        <path d="M0 9h12 M0 25h12 M44 17h8" />
        {kind === "nand" ? (
          <>
            <path d="M11 3h15a14 14 0 010 28H11Z" />
            <circle cx="43" cy="17" r="3" />
          </>
        ) : (
          <>
            <path d="M10 3Q20 17 10 31Q34 31 44 17Q34 3 10 3Z" />
            {kind === "xor" && <path d="M5 3Q15 17 5 31" />}
          </>
        )}
      </svg>
    );
  if (kind === "chip") return <I.chip size={17} aria-hidden />;
  if (kind === "reg" || kind === "rom") return <I.layers size={16} aria-hidden />;
  return null;
}

export function Board({
  project,
  id,
  engine,
  selected,
  hint,
  choose,
  toggle,
  revisit,
  words,
  trace,
  suspect,
  fit,
}: {
  project: PathProject;
  id: Stage;
  engine: Engine;
  selected?: string;
  hint?: Wire;
  trace?: Set<string>;
  suspect?: string;
  fit: boolean;
  choose: (pin: string, start?: string) => void;
  toggle: (key: string) => void;
  revisit: (id: Stage) => void;
  words: Words;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(960);
  const c = project.circuits[id]!;
  const compact = size < 550;
  const drawing = useMemo(
    () => layout(project, id, compact, hint),
    [project.circuits, id, compact, hint],
  );
  const scale = (size - 8) / drawing.width;
  const zoom = fit
    ? Math.min(1, scale, Math.max(460, window.innerHeight * 0.66) / drawing.height)
    : Math.min(1.12, Math.max(0.85, scale));
  const preview = useRef<SVGPathElement>(null);
  const skipClick = useRef(false);
  const start = useRef<string | null>(null);
  const target = (node: Element | null) =>
    node?.closest<HTMLElement>("[data-pin-key]")?.dataset.pinKey;
  useLayoutEffect(() => {
    const element = host.current!;
    const measure = () => setSize(element.clientWidth);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const board = host.current!;
    if (fit) board.scrollTo(0, 0);
    const target = board.querySelector<HTMLElement>("[data-suspect], [data-guide]");
    if (target) target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [fit, suspect, hint]);
  const source = selected && drawing.ports.get(selected);
  const wires = hint ? [...c.wires, hint] : c.wires;
  return (
    <div
      className="cs-path-board"
      ref={host}
      role="region"
      aria-label={c.name}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          preview.current?.removeAttribute("d");
          start.current = null;
          skipClick.current = true;
        }
      }}
      onPointerDown={(event) => {
        skipClick.current = false;
        const key = event.button === 0 ? target(event.target as Element) : undefined;
        if (!key || !drawing.ports.get(key)?.selectable) return;
        start.current = key;
      }}
      onPointerMove={(event) => {
        if (!start.current || !preview.current || !event.buttons) return;
        const pin = drawing.ports.get(start.current);
        const bounds = preview.current.ownerSVGElement?.getBoundingClientRect();
        if (!pin || !bounds) return;
        const end = {
          x: (event.clientX - bounds.left) / zoom,
          y: (event.clientY - bounds.top) / zoom,
        };
        preview.current.setAttribute(
          "d",
          pin.dir === "out" ? previewPath(pin, end) : previewPath(end, pin),
        );
      }}
      onPointerLeave={() => {
        preview.current?.removeAttribute("d");
        start.current = null;
      }}
      onPointerUp={(event) => {
        preview.current?.removeAttribute("d");
        const first = start.current;
        start.current = null;
        const last = target(document.elementFromPoint(event.clientX, event.clientY));
        if (first && last && first !== last && drawing.ports.get(last)?.selectable) {
          skipClick.current = true;
          choose(last, first);
        }
      }}
      onPointerCancel={() => {
        preview.current?.removeAttribute("d");
        start.current = null;
      }}
    >
      <div
        className="cs-path-frame"
        style={
          {
            "--board-w": drawing.width + "px",
            "--board-h": drawing.height + "px",
            "--board-zoom": zoom,
          } as CSSProperties
        }
      >
        <div className="cs-path-drawing">
          <svg
            className="cs-path-wires"
            width={drawing.width}
            height={drawing.height}
            aria-hidden="true"
          >
            {wires.map((w) => {
              const from = drawing.ports.get(address(w.from)),
                to = drawing.ports.get(address(w.to));
              if (!from || !to) return null;
              const signal = engine.value(engine.netAt(w.from.part, w.from.pin, "out"), from.width);
              const d = drawing.paths.get(w === hint ? "guide" : w.id);
              return (
                <g
                  key={w === hint ? "guide" : w.id}
                  data-high={signal.v && !signal.u ? "" : undefined}
                  data-unknown={signal.u || undefined}
                  data-hint={w === hint || undefined}
                  data-trace={trace?.has(w.id) || undefined}
                >
                  <path d={d} className="cs-path-clearance" />
                  <path d={d} />
                </g>
              );
            })}
            {drawing.junctions.map((dot, i) => {
              const w = wires.find((item) => item.id === dot.wire);
              const high =
                w &&
                engine.value(
                  engine.netAt(w.from.part, w.from.pin, "out"),
                  drawing.ports.get(address(w.from))!.width,
                ).v;
              return (
                <circle
                  key={i}
                  cx={dot.x}
                  cy={dot.y}
                  r="4.5"
                  stroke="none"
                  fill={
                    dot.wire === "guide"
                      ? "var(--accent)"
                      : high
                        ? "var(--sig-high)"
                        : "var(--sig-low)"
                  }
                />
              );
            })}
            <path ref={preview} data-drag-preview="" />
          </svg>
          {drawing.blocks.map(({ part, x, y, height, terminals }) => {
            const input = part.kind === "switch" || part.kind === "number";
            const output = part.kind === "probe";
            const live = input || output || part.kind === "clock" || part.kind === "const";
            const v = live ? pinValue(engine, part, terminals[0]!) : "";
            const drive = input && id !== "cpu" && id !== "pipeline";
            const mark = (
              <>
                <Symbol kind={part.kind} />
                {part.label}
              </>
            );
            return (
              <div
                key={part.id}
                className="cs-path-block"
                data-kind={part.kind}
                style={
                  {
                    "--block-x": x + "px",
                    "--block-y": y + "px",
                    "--block-w": width + "px",
                    "--block-h": height + "px",
                  } as CSSProperties
                }
              >
                {part.kind === "chip" ? (
                  <button
                    className="cs-path-block-title"
                    onClick={() => revisit(part.props.circuit as Stage)}
                  >
                    {mark}
                    <I.chevron size={13} aria-hidden />
                  </button>
                ) : (
                  <div className="cs-path-block-title">{mark}</div>
                )}
                {live &&
                  (drive ? (
                    <button
                      type="button"
                      className="cs-path-drive"
                      aria-label={part.label}
                      data-high={v !== "0" || undefined}
                      onClick={() => toggle(part.label!)}
                    >
                      <b>{v}</b>
                      <span aria-hidden>{part.kind === "switch" ? "↔" : "+"}</span>
                    </button>
                  ) : (
                    <span
                      className="cs-path-drive"
                      data-value={v}
                      data-high={(v !== "X" && v !== "0") || undefined}
                    >
                      {v}
                    </span>
                  ))}
                {terminals.map((pin) => {
                  const isHint =
                    hint && (address(hint.from) === pin.key || address(hint.to) === pin.key);
                  const signal = pinValue(engine, part, pin);
                  const active =
                    source &&
                    source.dir !== pin.dir &&
                    source.width === pin.width &&
                    pin.selectable;
                  const name = pinName(project, id, pin.key);
                  const label =
                    name + " · " + words(pin.dir) + " · " + pin.width + " bit · " + signal;
                  const connected = c.wires.some(
                    (w) => address(pin.dir === "in" ? w.to : w.from) === pin.key,
                  );
                  const content = (
                    <>
                      <i aria-hidden="true" />
                      {!live && (
                        <span>
                          {pin.name}
                          <b>{signal}</b>
                        </span>
                      )}
                    </>
                  );
                  return (
                    <button
                      type="button"
                      key={pin.key}
                      data-pin-key={pin.key}
                      data-side={pin.dir}
                      title={label}
                      aria-label={label}
                      aria-pressed={selected === pin.key}
                      disabled={!pin.selectable}
                      style={{ "--pin-top": pin.y - y - gap / 2 - 1 + "px" } as CSSProperties}
                      data-live={signal}
                      data-socket={(pin.selectable && !connected) || undefined}
                      data-ready={active || undefined}
                      data-guide={isHint || undefined}
                      data-suspect={pin.key === suspect || undefined}
                      onClick={(e) => {
                        if (!skipClick.current || !e.detail) choose(pin.key);
                        skipClick.current = false;
                      }}
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
