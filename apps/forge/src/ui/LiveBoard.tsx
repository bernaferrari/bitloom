import { useMemo, useReducer } from "react";
import type { Locale } from "../i18n";
import { G, type Project } from "../model/types";
import { partGeom, propsOf } from "../model/library";
import { partBounds, roundedPath, routeCircuit } from "../model/geometry";
import { PartBody, SvgDefs, rotTransform, sigColor } from "../render/PartBody";
import { Engine } from "../sim/engine";
import { openHalfAdder } from "../state/starter";
import { homeText } from "./homeCopy";
import "./homeWorkspace.css";

/** The interactive home and classroom preview uses its own simulator. */

const HERO_LABELS: Record<"sum" | "carry", Record<Locale, string>> = {
  sum: { en: "Sum", pt: "Soma", fr: "Somme", hi: "योग", "zh-TW": "和", "zh-CN": "和" },
  carry: { en: "Carry", pt: "Vai-um", fr: "Retenue", hi: "कैरी", "zh-TW": "進位", "zh-CN": "进位" },
};

function heroProject(locale: Locale): Project {
  return {
    id: "home-hero",
    name: "Half adder",
    main: "main",
    updatedAt: 0,
    circuits: {
      main: {
        id: "main",
        name: "Half adder",
        notes: [],
        parts: [
          { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
          { id: "b", kind: "switch", x: 0, y: 6, rot: 0, props: {}, label: "B" },
          { id: "x", kind: "xor", x: 12, y: 0, rot: 0, props: {} },
          { id: "n", kind: "and", x: 12, y: 6, rot: 0, props: {} },
          { id: "s", kind: "led", x: 24, y: 1, rot: 0, props: {}, label: HERO_LABELS.sum[locale] },
          {
            id: "c",
            kind: "led",
            x: 24,
            y: 7,
            rot: 0,
            props: {},
            label: HERO_LABELS.carry[locale],
          },
        ],
        wires: [
          { id: "w1", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i0" } },
          { id: "w2", from: { part: "b", pin: "o" }, to: { part: "x", pin: "i1" } },
          { id: "w3", from: { part: "a", pin: "o" }, to: { part: "n", pin: "i0" } },
          { id: "w4", from: { part: "b", pin: "o" }, to: { part: "n", pin: "i1" } },
          { id: "w5", from: { part: "x", pin: "o" }, to: { part: "s", pin: "i" } },
          { id: "w6", from: { part: "n", pin: "o" }, to: { part: "c", pin: "i" } },
        ],
      },
    },
  };
}

export function LiveBoard({ locale }: { locale: Locale }) {
  const project = useMemo(() => heroProject(locale), [locale]);
  const engine = useMemo(() => {
    const e = new Engine();
    e.compile(project, project.main);
    e.setInput("a", 1);
    return e;
  }, [project]);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const c = project.circuits[project.main]!;
  const routes = useMemo(() => routeCircuit(c, project), [c, project]);
  const box = useMemo(() => bounds(project), [project]);
  const parts = c.parts.map((p) => {
    const g = partGeom(p, project);
    const sig: Record<string, { v: number; u: number; w: number }> = {};
    let key = "";
    for (const pin of g.pins) {
      const val = engine.value(
        engine.netAt(p.id, pin.id, pin.dir === "out" ? "out" : "in"),
        pin.width,
      );
      sig[pin.id] = { v: val.v, u: val.u, w: pin.width };
      key += `${pin.id}${val.v}.${val.u};`;
    }
    return { p, g, sig, key };
  });
  const value = (id: string) => engine.getInput(id);
  const lit = (id: string) => (parts.find((x) => x.p.id === id)?.sig.i?.v ?? 0) as number;
  const toggle = (id: string) => {
    engine.setInput(id, value(id) ? 0 : 1);
    bump();
  };
  const a = value("a");
  const b = value("b");
  // Room for the words on both sides, whatever the language.
  const pad = 4.6;
  const vb = `${(box.x0 - pad) * G} ${(box.y0 - pad / 2) * G} ${(box.x1 - box.x0 + pad * 2) * G} ${(box.y1 - box.y0 + pad) * G}`;
  return (
    <figure className="cs-home-board" aria-label={homeText(locale, "tryIt")}>
      <div className="cs-home-board-head">
        <span className="cs-home-board-title">{homeText(locale, "tryIt")}</span>
        <span className="cs-home-board-sum mono" aria-live="polite">
          {a} + {b} = {lit("c")}
          {lit("s")}
          <small>{homeText(locale, "inBinary")}</small>
        </span>
      </div>
      <svg
        className="cs-home-board-svg"
        viewBox={vb}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={homeText(locale, "halfAdder")}
      >
        <SvgDefs />
        {c.wires.map((w) => {
          const pts = routes.get(w.id);
          if (!pts) return null;
          const from = parts.find((x) => x.p.id === w.from.part);
          const on = from?.sig[w.from.pin];
          return (
            <path
              key={w.id}
              d={roundedPath(
                pts.map((pt) => ({ x: pt.x * G, y: pt.y * G })),
                6,
              )}
              fill="none"
              stroke={sigColor(on)}
              strokeWidth={on?.v ? 2.6 : 2}
              strokeLinecap="round"
              className="cs-home-board-wire"
            />
          );
        })}
        {parts.map(({ p, g, sig, key }) => {
          const isSwitch = p.kind === "switch";
          const label = p.label;
          const body = (
            <g transform={rotTransform(p.rot, g.w, g.h)}>
              <PartBody
                part={p}
                props={propsOf(p)}
                w={g.w}
                h={g.h}
                pins={g.pins}
                sig={sig}
                sigKey={key}
                locale={locale}
                input={isSwitch ? value(p.id) : undefined}
              />
            </g>
          );
          return (
            <g key={p.id} transform={`translate(${p.x * G} ${p.y * G})`}>
              {isSwitch ? (
                <g
                  className="cs-home-board-switch"
                  role="switch"
                  tabIndex={0}
                  aria-checked={value(p.id) === 1}
                  aria-label={label}
                  onClick={() => toggle(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggle(p.id);
                    }
                  }}
                >
                  <rect
                    x={-14}
                    y={-8}
                    width={g.w * G + 22}
                    height={g.h * G + 16}
                    rx={10}
                    className="cs-home-board-hit"
                  />
                  {body}
                </g>
              ) : (
                body
              )}
              {label && (
                <text
                  x={isSwitch ? -8 : g.w * G + 8}
                  y={(g.h * G) / 2}
                  textAnchor={isSwitch ? "end" : "start"}
                  dominantBaseline="central"
                  className="cs-home-board-label"
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="cs-home-board-foot">
        {homeText(locale, "tryHint")}
        <button type="button" onClick={() => openHalfAdder(a, b)}>
          {homeText(locale, "editExample")} <span aria-hidden="true">→</span>
        </button>
      </figcaption>
    </figure>
  );
}

function bounds(project: Project) {
  const c = project.circuits[project.main]!;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of c.parts) {
    const b = partBounds(p, project);
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.w);
    y1 = Math.max(y1, b.y + b.h);
  }
  return { x0, y0, x1, y1 };
}
