import { useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { chipGeom } from "../model/library";
import { locatePort, nearestPort, sideNames, type PackageDesign } from "../model/portLayout";
import type { Circuit, Side } from "../model/types";
import { setPackage } from "../state/chipFace";
import { editor, engine } from "../state/editor";
import { wordText } from "../render/wordSignal";
import "./workbenchTools.css";

export function PackageDesigner({ chip, instance }: { chip: Circuit; instance?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Design symbol &amp; ports
      </button>
      {open &&
        createPortal(
          <Designer chip={chip} instance={instance} close={() => setOpen(false)} />,
          document.body,
        )}
    </>
  );
}
function Designer({
  chip,
  instance,
  close,
}: {
  chip: Circuit;
  instance?: string;
  close: () => void;
}) {
  const project = editor.get().project;
  const original = chipGeom(chip, project);
  const [symbol, draw] = useState((chip.design?.symbol ?? "").padEnd(64, "0"));
  const [ports, position] = useState<PackageDesign["ports"]>(() =>
    Object.fromEntries(
      original.pins.map(({ id, side, at }) => [id, { ...chip.design?.ports[id], side, at }]),
    ),
  );
  const [key, select] = useState(original.pins[0]?.id);
  const { w, h, pins } = chipGeom(
    { ...chip, face: undefined, design: { ...chip.design, ports, symbol } },
    project,
  );
  const selection = pins.find((p) => p.id === key);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; original: typeof ports; pointer: number } | null>(null);
  const stroke = useRef<{ pointer: number; value: string; last: number } | null>(null);
  const [undo, setUndo] = useState<string[]>([]);
  function remember() {
    setUndo((previous) => [...previous.slice(-31), symbol]);
  }
  function paint(start: number, end: number, value: string) {
    const x = start % 8,
      y = Math.floor(start / 8);
    const dx = (end % 8) - x,
      dy = Math.floor(end / 8) - y;
    const length = Math.max(Math.abs(dx), Math.abs(dy), 1);
    draw((prev) => {
      const pixels = Array.from(prev);
      for (let i = 0; i <= length; i++) {
        pixels[Math.round(y + (dy * i) / length) * 8 + Math.round(x + (dx * i) / length)] = value;
      }
      return pixels.join("");
    });
  }
  function paintAt(e: PointerEvent<HTMLDivElement>) {
    const active = stroke.current;
    if (!active || e.pointerId !== active.pointer) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) * 8) / box.width),
      y = Math.floor(((e.clientY - box.top) * 8) / box.height);
    if (x < 0 || x >= 8 || y < 0 || y >= 8 || active.last === y * 8 + x) return;
    paint(active.last, y * 8 + x, active.value);
    active.last = y * 8 + x;
  }
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  function move(id: string, side: Side, at: number) {
    // Always preview a single swap from the point where the gesture began.
    const base = drag.current?.original ?? ports;
    const dest = Object.keys(base).find(
      (k) => k !== id && base[k]!.side === side && base[k]!.at === at,
    );
    const old = base[id]!;
    const next = { ...base, [id]: { ...old, side, at } };
    if (dest) next[dest] = { ...base[dest], side: old.side, at: old.at };
    position(next);
  }
  function pointer(e: PointerEvent<SVGSVGElement>) {
    if (!drag.current || e.pointerId !== drag.current.pointer || !svg.current) return;
    const matrix = svg.current.getScreenCTM();
    if (!matrix) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const { side, at } = nearestPort(pt.x / 10, pt.y / 10, w, h);
    move(drag.current.id, side, at);
  }
  function arrange() {
    const next = { ...ports };
    for (const side of Object.keys(sideNames) as Side[]) {
      let at = 2,
        last = "";
      for (const p of pins
        .filter((p) => p.side === side)
        .sort(
          (a, b) =>
            (ports[a.id]?.group ?? "").localeCompare(ports[b.id]?.group ?? "") || a.at - b.at,
        )) {
        const group = ports[p.id]?.group ?? "";
        if (at > 2 && group !== last) at++;
        next[p.id] = { side, at, group };
        at += side === "l" || side === "r" ? 2 : 4;
        last = group;
      }
    }
    position(next);
  }
  return (
    <dialog
      data-package-editor=""
      aria-label="Design symbol and ports"
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <strong>{chip.name}</strong>
        <button className="icon-btn" aria-label="Close designer" onClick={close}>
          ×
        </button>
      </header>
      <section>
        <div data-package-stage="">
          <svg
            ref={svg}
            viewBox={[-20, -20, w * 10 + 40, h * 10 + 40].join(" ")}
            onPointerMove={pointer}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => {
              if (drag.current) position(drag.current.original);
              drag.current = null;
            }}
          >
            <rect
              width={w * 10}
              height={h * 10}
              rx="4"
              fill="var(--panel)"
              stroke="var(--line-2)"
            />
            <g
              transform={"translate(" + (w * 5 - 16) + " " + (h * 5 - 23) + ")"}
              fill={chip.color ?? "var(--accent)"}
            >
              {[...symbol].map((v, i) =>
                v === "1" ? (
                  <rect key={i} x={(i % 8) * 4} y={Math.floor(i / 8) * 4} width={4} height={4} />
                ) : null,
              )}
            </g>
            <text
              x={w * 5}
              y={h * 5 + (symbol.includes("1") ? 23 : 4)}
              textAnchor="middle"
              fontSize={11}
              fontWeight={650}
              fill="var(--text)"
            >
              {chip.glyph || chip.name.slice(0, 10)}
            </text>
            {pins.map((p) => {
              const { x, y } = locatePort(p.side, p.at, w, h);
              const net = instance
                ? engine.netAt(instance, p.id, p.dir)
                : engine.netAt(p.id, p.dir === "in" ? "o" : "i", p.dir === "in" ? "out" : "in");
              const value =
                net < 0
                  ? "Open"
                  : wordText(
                      {
                        ...engine.value(net, p.width),
                        high: engine.high[net],
                        highU: engine.highUnknown[net],
                        z: engine.z[net],
                      },
                      p.width,
                      p.width <= 8 ? "dec" : "hex",
                    );
              return (
                <g
                  key={p.id}
                  transform={"translate(" + x * 10 + " " + y * 10 + ")"}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || drag.current) return;
                    select(p.id);
                    drag.current = { id: p.id, original: ports, pointer: e.pointerId };
                    svg.current?.setPointerCapture(e.pointerId);
                  }}
                >
                  <title>{p.label + " · " + value}</title>
                  <circle r={8} fill="transparent" cursor="grab" />
                  <g
                    pointerEvents="none"
                    transform={"rotate(" + { l: 0, r: 180, t: 90, b: 270 }[p.side] + ")"}
                  >
                    <path
                      d="M-11 0H0"
                      stroke={key === p.id ? "var(--accent)" : "var(--text-3)"}
                      strokeWidth={1.5}
                    />
                    <path
                      d={p.dir === "in" ? "M-2 -3L2 0L-2 3Z" : "M2 -3L-2 0L2 3Z"}
                      fill={key === p.id ? "var(--accent)" : "var(--text-2)"}
                    />
                  </g>
                  <text
                    x={p.side === "l" ? 6 : p.side === "r" ? -6 : 0}
                    y={p.side === "t" ? 12 : p.side === "b" ? -7 : 3}
                    fontSize={7}
                    textAnchor={p.side === "l" ? "start" : p.side === "r" ? "end" : "middle"}
                    fill="var(--text)"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <p>Drag a port to any edge. Drop it on another port to swap.</p>
        </div>
        <div data-package-tools="">
          {selection && key && (
            <>
              <label>
                Port
                <select className="field" value={key} onChange={(e) => select(e.target.value)}>
                  {pins.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} · {p.width} bit · {p.dir}
                    </option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <label>
                  Edge
                  <select
                    className="field"
                    value={selection.side}
                    onChange={(e) => move(key, e.target.value as Side, selection.at)}
                  >
                    {Object.entries(sideNames).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Position
                  <input
                    className="field"
                    type="number"
                    min={1}
                    max={512}
                    value={selection.at}
                    onChange={(e) =>
                      move(
                        key,
                        selection.side,
                        Math.max(1, Math.min(512, Math.round(+e.target.value))),
                      )
                    }
                  />
                </label>
              </div>
              <label>
                Group
                <input
                  className="field"
                  placeholder="Data, control, clock…"
                  maxLength={30}
                  value={ports[key]?.group ?? ""}
                  onChange={(e) =>
                    position({ ...ports, [key]: { ...ports[key]!, group: e.target.value } })
                  }
                />
              </label>
              <small>
                Parallel wires from a complete group to one component appear as a single cable.
                Click the cable to see its wires.
              </small>
              <button className="btn" onClick={arrange}>
                Arrange by group
              </button>
            </>
          )}
          <div data-symbol-tools="">
            <strong>Symbol</strong>
            <button
              type="button"
              disabled={!undo.length}
              onClick={() => {
                draw(undo.at(-1)!);
                setUndo(undo.slice(0, -1));
              }}
            >
              Undo
            </button>
            <button
              type="button"
              disabled={!symbol.includes("1")}
              onClick={() => {
                remember();
                draw("0".repeat(64));
              }}
            >
              Clear
            </button>
          </div>
          <div
            data-symbol-grid=""
            onPointerMove={paintAt}
            onPointerUp={(e) => {
              paintAt(e);
              stroke.current = null;
            }}
            onLostPointerCapture={() => {
              stroke.current = null;
            }}
            onPointerCancel={() => {
              stroke.current = null;
            }}
          >
            {[...symbol].map((v, i) => (
              <button
                key={i}
                type="button"
                aria-label={"Pixel " + (i + 1)}
                aria-pressed={v === "1"}
                onPointerDown={(e) => {
                  if (e.button !== 0 || stroke.current) return;
                  const value = v === "1" ? "0" : "1";
                  remember();
                  paint(i, i, value);
                  stroke.current = { pointer: e.pointerId, value, last: i };
                  e.currentTarget.parentElement?.setPointerCapture(e.pointerId);
                }}
                onClick={(e) => {
                  if (e.detail === 0) {
                    remember();
                    paint(i, i, v === "1" ? "0" : "1");
                  }
                }}
              />
            ))}
          </div>
        </div>
      </section>
      <footer>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPackage(chip.id, undefined, undefined);
            close();
          }}
        >
          Default layout
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setPackage(chip.id, undefined, { ...chip.design, ports, symbol });
            close();
          }}
        >
          Apply to all instances
        </button>
      </footer>
    </dialog>
  );
}
