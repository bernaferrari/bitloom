import "../course/install";
import { CpuScope } from "./CpuScope";
import { ByteAdder, LabTool, Sweep } from "./LabTools";
import { installTool, labState } from "../game/labGrants";
import { useMemo, useState } from "react";
import {
  calculatorDemo,
  nextPart,
  routes,
  type BuildRoute,
} from "../game/buildProjects";
import { cpuDemo } from "../game/cpuDemo";
import { levelById } from "../game/levels";
import { missionCode } from "../game/machineCampaign";
import { tx, type Locale } from "../i18n";
import type { getProgress } from "../state/storage";
import { buildCopy, traceCopy } from "./buildCopy";
import { I } from "./icons";
import { machineText } from "./machineText";
import "./guidedBuild.css";

interface Props {
  route: BuildRoute;
  locale: Locale;
  progress: ReturnType<typeof getProgress>;
  change: (route?: BuildRoute) => void;
  build: (id: string) => void;
  program: () => void;
}
const bits = [3, 2, 1, 0];
const targets = ["sum", "speed", "cpu"] as const;

function Instrument({
  route,
  locale,
  progress,
  owned,
}: Props & { owned: boolean }) {
  const t = buildCopy(locale);
  const [a, setA] = useState(7);
  const [b, setB] = useState(1);
  const [seed, setSeed] = useState(1);
  const [carried, setCarried] = useState(false);
  const hints = traceCopy[locale];
  const [index, step] = useState(0);
  const demo = useMemo(
    () =>
      route === "cpu"
        ? cpuDemo(progress, seed)
        : calculatorDemo(progress, route === "speed"),
    [progress, route, seed],
  );
  const frame = "frames" in demo ? demo.frames[index] : undefined;
  const previous =
    "frames" in demo ? (demo.frames[index - 1]?.registers[0] ?? 0) : 0;
  const operand = frame?.instruction.startsWith("ADDC") ? seed : previous;
  const sum = "add" in demo ? demo.add(a, b) : 0;
  const input = (name: string, value: number, set: (n: number) => void) => (
    <div data-bit-row="">
      <small>{name}</small>
      {bits.map((i) => (
        <button
          key={i}
          type="button"
          aria-label={name + " · " + (1 << i)}
          aria-pressed={!!(value & (1 << i))}
          onClick={() => {
            const updated = value ^ (1 << i);
            if (updated + (name === "A" ? b : a) === 16) setCarried(true);
            set(updated);
          }}
        >
          {(value >> i) & 1}
        </button>
      ))}
      <b>{value}</b>
    </div>
  );
  return (
    <div data-instrument={route}>
      <div data-live="">
        <span>{demo.installed.length ? t[21] : t[9]}</span>
        {"frames" in demo && (
          <label>
            {hints[0]}
            <select
              value={seed}
              onChange={(e) => {
                step(0);
                setSeed(Number(e.target.value));
              }}
            >
              {[1, 3, 15, 32, 65, 127].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        {"delay" in demo && demo.delay !== undefined && (
          <b>
            {t[20]} · {demo.delay}
          </b>
        )}
        {demo.installed.map((id) => (
          <b key={id}>{levelById(id)?.unlock?.glyph ?? missionCode(id)}</b>
        ))}
      </div>
      {demo.fault ? (
        <p role="alert">
          {t[17]} · {demo.fault}
        </p>
      ) : "frames" in demo && frame ? (
        <>
          <div data-cpu-step="" aria-live="polite">
            <div>
              <small>PC {String(frame.pc).padStart(2, "0")}</small>
              <strong>{frame.instruction}</strong>
            </div>
            <div data-register="">
              <small>R0</small>
              {[7, 6, 5, 4, ...bits].map((i) => (
                <b key={i} data-lit={!!(frame.registers[0]! & (1 << i))}>
                  {(frame.registers[0]! >> i) & 1}
                </b>
              ))}
              <strong>{frame.registers[0]}</strong>
            </div>
            <div data-ports="">
              <small>OUT</small>
              {demo.frames.map(
                (f, i) =>
                  f.output !== undefined && (
                    <b key={i} data-lit={i <= index}>
                      {i <= index ? f.output : "·"}
                    </b>
                  ),
              )}
            </div>
          </div>
          <div data-signal-path="">
            {index === 0 ? (
              <>
                <span>{seed}</span> → <span>ALU</span> → <b>R0</b>
              </>
            ) : frame.output !== undefined ? (
              <>
                <span>R0</span> → <b>OUT</b> → <span>{frame.output}</span>
              </>
            ) : (
              <>
                <span>
                  {previous} + {operand}
                </span>{" "}
                → <span>ALU</span> → <b>R0</b>
              </>
            )}
          </div>
          <button
            type="button"
            data-clock-step=""
            onClick={() => step((index + 1) % demo.frames.length)}
          >
            {index === demo.frames.length - 1 ? t[8] : t[7]}{" "}
            <I.arrowRight size={16} />
          </button>
          <p aria-live="polite">
            {index === 0
              ? t[6]
              : index === demo.frames.length - 1
                ? hints[5]
                : frame.output !== undefined
                  ? hints[2]
                  : previous + operand > 255
                    ? hints[4]
                    : frame.instruction.startsWith("ADDC")
                      ? `R0 ← ${previous} + ${seed} = ${frame.registers[0]}`
                      : hints[3]}
          </p>
          {owned && (
            <CpuScope
              locale={locale}
              frames={demo.frames}
              index={index}
              step={step}
            />
          )}
        </>
      ) : (
        <>
          <div data-bit-row="" data-weight="">
            <small />
            {bits.map((i) => (
              <small key={i}>{1 << i}</small>
            ))}
          </div>
          {input("A", a, setA)}
          {input("B", b, setB)}
          <div
            data-bit-row=""
            data-sum=""
            aria-live="polite"
            aria-label={a + " + " + b + " = " + sum}
          >
            {[4, ...bits].map((i) => (
              <b key={i} data-lit={!!(sum & (1 << i))}>
                {(sum >> i) & 1}
              </b>
            ))}
            <strong>{sum}</strong>
          </div>
          <p>
            {sum === 30
              ? hints[8]
              : sum === 16
                ? t[5]
                : carried
                  ? hints[7]
                  : route === "speed"
                    ? t[22]
                    : sum > 16
                      ? hints[6]
                      : t[4]}
          </p>
          {owned &&
            "add" in demo &&
            (route === "sum" ? (
              <ByteAdder locale={locale} add={demo.add} />
            ) : (
              <Sweep locale={locale} add={demo.add} />
            ))}
        </>
      )}
    </div>
  );
}

export function GuidedBuild(props: Props) {
  const { locale, progress, route, change, build, program } = props;
  const t = buildCopy(locale),
    m = machineText(locale);
  const [lab, refresh] = useState(() => labState());
  const owned = lab.tools.has(route);
  const next = nextPart(route, progress);
  const plan = routes[route];
  const done = plan.filter((id) => progress[id]).length;
  const current = levelById(next);
  const following = targets.find(
    (id) => id !== route && nextPart(id, progress),
  );
  return (
    <div data-desk="" data-guided="">
      <section>
        <div data-project-head="">
          <select
            aria-label={t[0]}
            value={route}
            onChange={(e) => change(e.target.value as BuildRoute)}
          >
            {targets.map((r, i) => (
              <option key={r} value={r}>
                {t[i + 1]}
              </option>
            ))}
          </select>
          <span>
            {done} / {plan.length}
          </span>
        </div>
        <Instrument {...props} key={route} owned={owned} />
      </section>
      <section data-missions="">
        <div data-row="">
          <small>{t[0]}</small>
          <button type="button" onClick={() => change()} aria-label={m.close}>
            <I.x />
          </button>
        </div>
        <h1>{current ? tx(current.title, locale) : t[18]}</h1>
        <p>{next ? t[14 + targets.indexOf(route)] : t[10]}</p>
        {current ? (
          <button type="button" data-go="" onClick={() => build(current.id)}>
            {t[12]} · {missionCode(current.id)} <I.arrowRight />
          </button>
        ) : route === "cpu" ? (
          <button type="button" data-go="" onClick={program}>
            {t[13]} <I.arrowRight />
          </button>
        ) : (
          following && (
            <button type="button" data-go="" onClick={() => change(following)}>
              {t[19]} · {t[1 + targets.indexOf(following)]} <I.arrowRight />
            </button>
          )
        )}
        <details data-build-plan="" key={route}>
          <summary>
            {t[11]} <I.chevronDown size={16} />
          </summary>
          {plan.map((id) => (
            <button
              key={id}
              type="button"
              data-next={next === id}
              onClick={() => build(id)}
            >
              <small>{missionCode(id)}</small>
              {tx(levelById(id)!.title, locale)}
              {progress[id] ? <I.check /> : <I.chevron />}
            </button>
          ))}
        </details>
        <LabTool
          key={"lab" + route}
          locale={locale}
          route={route}
          balance={lab.balance}
          owned={owned}
          install={() => {
            const result = installTool(route);
            refresh(labState());
            return result;
          }}
        />
      </section>
    </div>
  );
}
