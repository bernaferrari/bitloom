import { useEffect, useRef, useState } from "react";
import { chipIdFor } from "../../game/runner";
import type { Locale } from "../../i18n";
import type { Project } from "../../model/types";
import { setUserInput } from "../../state/inputInteraction";
import { guideText } from "../../state/machineLesson";
import { I } from "../icons";
import { clueCircuit, type ClueLevel } from "../../game/clueCircuit";
import { gateClueCopy } from "./gateClueCopy";
import { startPlacing } from "./placing";
import "./gateClue.css";

type Props = {
  id: ClueLevel;
  locale: Locale;
  project: Project;
  inputs: number[];
  expanded: boolean;
  toggle: () => void;
  reveal: () => void;
};

export function GateClue({ id, locale, project, inputs, expanded, toggle, reveal }: Props) {
  const [wiring, setWiring] = useState(false);
  const parts = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded && wiring) parts.current?.scrollIntoView?.({ block: "nearest" });
  }, [expanded, wiring]);
  const text = gateClueCopy[locale];
  const [a = 0, b = 0] = inputs;
  const example = clueCircuit(id, project, a, b);
  const compare = {
    and: ["NAND", Number(!(a && b))],
    or: ["NAND", Number(!(a && b))],
    anotb: ["AND", a & b],
    xor: ["OR", a | b],
  } as const;
  const [name, value] = compare[id];
  return (
    <div data-gate-clue={id}>
      <button type="button" aria-expanded={expanded} onClick={toggle}>
        <I.flask size={15} aria-hidden />
        {text.open}
        <I.chevronDown size={14} aria-hidden />
      </button>
      {expanded && (
        <>
          <p>{text[id]}</p>
          <div data-clue-switches="">
            {[example.A, example.B].map((input) => (
              <button
                key={input.name}
                type="button"
                aria-pressed={!!input.value}
                onClick={() => setUserInput("io_" + input.name, 1 - input.value)}
              >
                {input.name} {input.value}
              </button>
            ))}
            <span data-lit={!!value}>
              {name} {value}
            </span>
            <span data-lit={!!example.output.value}>
              {id === "anotb" ? "A¬B" : id.toUpperCase()} {example.output.value}
            </span>
          </div>
          <button
            type="button"
            aria-expanded={wiring}
            onClick={() => {
              if (!wiring) reveal();
              setWiring(!wiring);
            }}
          >
            <I.route size={15} aria-hidden />
            {guideText[locale][wiring ? 2 : 1]}
          </button>
          {wiring && (
            <>
              <Wiring example={example} />
              <div ref={parts} data-clue-parts="">
                <span>{text.pick}</span>
                {[...new Set(example.stages.map((stage) => stage.gate))].map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      if (kind === "nand") startPlacing({ kind });
                      else startPlacing({ kind: "chip", chip: project.circuits[chipIdFor(kind)] });
                    }}
                  >
                    + {kind.toUpperCase()}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/** Draw the example separately so even a half-built board stays legible. */
function Wiring({ example }: { example: ReturnType<typeof clueCircuit> }) {
  const { A, B, stages, output } = example;
  const description = stages
    .map(
      (stage) =>
        stage.name +
        "(" +
        stage.inputs.map((signal) => signal.name).join(", ") +
        ") = " +
        stage.value,
    )
    .join(". ");
  return (
    <svg viewBox="0 0 288 96" role="img" aria-label={description + ". Y = " + output.value}>
      {stages.map((stage, index) =>
        stage.inputs.map((source, pin) => {
          const x = stage.x - 46;
          const y = stage.y + (stage.inputs.length === 1 ? 0 : pin === 0 ? -7 : 7);
          // On the OR + NAND route to XOR, A and B both fan out to two gates.
          // Give them separate vertical tracks and a gap at the single crossover.
          const fork = stages[0]?.gate === "or" && (source === A || source === B);
          const bend = fork ? (source === A ? 39 : 53) : source.x + (x - source.x) / 2;
          const d = `M${source.x} ${source.y} H${bend} V${y} H${x}`;
          return (
            <g key={index + "-" + pin} data-lit={!!source.value}>
              {fork && index === 1 && source === A && <path data-bridge="" d={`M46 ${y} H60`} />}
              <path d={d} />
            </g>
          );
        }),
      )}
      <path data-lit={!!output.value} d={`M${output.x} 48 H264`} />
      {[A, B, { ...output, name: "Y", x: 288 }].map((pin) => (
        <text key={pin.name} data-lit={!!pin.value} x={pin.x - 12} y={pin.y + 4}>
          {pin.name}
          {pin.value}
        </text>
      ))}
      {stages.map((stage, index) => (
        <g key={index} transform={`translate(${stage.x - 46} ${stage.y})`} data-lit={!!stage.value}>
          <rect y={-13} width={46} height={26} rx={5} />
          <text x={23} y={4}>
            {stage.name}
          </text>
          <circle cx={46} r={3} />
        </g>
      ))}
    </svg>
  );
}
