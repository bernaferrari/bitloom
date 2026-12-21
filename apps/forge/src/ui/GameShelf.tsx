import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { SignalCrewButton } from "./SignalCrew";
import { loopCopy } from "./loopCopy";
import { machineText } from "./machineText";
import { crewCopy } from "./signalCrewCopy";
import { artCopy } from "./bitArtCopy";
import "./gameShelf.css";

type Kind = "run" | "art" | "loops" | "crew";
const names = { run: "Pixel Run", art: "Bit Art", loops: "Logic Loops", crew: "Signal Crew" };

function Cover({ kind }: { kind: Kind }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 56 46" fill="currentColor">
      {kind === "run" && (
        <>
          <path d="M5 7h11v4H5zM0 16h9v4H0zM3 26h11v4H3z" opacity=".5" />
          <path d="M18 12h7V6h8v6h7v4h5v16h-6v6h-7v-5h-7v5h-7v-6h-5V16h5z" />
          <path fill="var(--case)" d="M18 18h22v11H18z" />
          <path d="M22 20h4v6h-4zm10 0h4v6h-4z" />
          <path fill="var(--sun)" d="M46 2h9l-5 6h5l-10 10 2-7h-5z" />
        </>
      )}
      {kind === "art" && (
        <>
          <path d="M9 8h6V3h10v5h6V3h10v5h6v6h5v11h-6v5h-6v5h-6v5H22v-5h-6v-5h-6v-5H4V14h5z" />
          <path fill="var(--sun)" d="M10 14h5v-5h7v5h-6v6h-6zm17 21h6v5h-6z" />
          <path fill="var(--case)" opacity=".3" d="M40 24h6V14h6v11h-6v5h-6v5h-6v-5h6z" />
        </>
      )}
      {kind === "loops" &&
        [2, 4, 3, 6, 5, 3, 4, 2].map((n, i) => (
          <g key={i}>
            {Array.from({ length: n }, (_, j) => (
              <rect
                key={j}
                x={2 + i * 7}
                y={36 - j * 6}
                width="5"
                height="4"
                rx=".6"
                fill={j >= 4 ? "var(--sun)" : "currentColor"}
              />
            ))}
          </g>
        ))}
      {kind === "crew" &&
        [
          [1, 21],
          [18, 4],
          [35, 21],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              fill={i === 1 ? "currentColor" : i ? "var(--sun)" : "var(--ice)"}
              d="M3 4h5V0h4v4h5v3h3v10h-4v4h-4v-4H8v4H4v-4H0V7h3z"
            />
            <path fill="var(--case)" d="M4 8h12v6H4z" />
            <path d="M6 9h2v4H6zm6 0h2v4h-2z" />
          </g>
        ))}
    </svg>
  );
}

interface Props {
  locale: Locale;
  cpu?: Project;
  select: (mode: "play" | "art" | "loops") => void;
  run: number;
  art: number;
  artTotal: number;
  loops: number;
  loopTotal: number;
}
export function GameShelf({ locale, cpu, select, run, art, artTotal, loops, loopTotal }: Props) {
  const description = {
    run: machineText(locale).playHelp,
    art: artCopy[locale][12],
    loops: loopCopy(locale)[18],
    crew: crewCopy[locale].invite,
  };
  function cart(kind: Kind, done: number, total: number, open: () => void) {
    return (
      <button
        type="button"
        data-cart-cover={kind}
        onClick={open}
        aria-label={names[kind]}
        aria-description={description[kind] + " · " + done + "/" + total}
        title={description[kind]}
      >
        <span data-cart-label="">
          <span>
            <strong>{names[kind]}</strong>
            <small>
              {done === total ? "✓ " : null}
              {done}/{total}
            </small>
          </span>
          <Cover kind={kind} />
          <svg
            data-cart-scenery=""
            viewBox="0 0 240 84"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {kind === "run" && <path d="M0 72h60v-6h32v8h43V61h27v-6h34v12h20v-9h24v26H0z" />}
            {kind === "art" && (
              <path d="M0 70h28v-7h22v7h26v7h36v-7h24V60h16v7h17v7h35v-8h16v-9h20v27H0z" />
            )}
            {kind === "loops" &&
              Array.from({ length: 30 }, (_, i) => (
                <rect key={i} x={8 * i} y={78 - ((i * 13) % 23)} width="6" height="30" />
              ))}
            {kind === "crew" && (
              <path d="M0 65h16v8h36v-5h13v-9h10v14h25V61h14V50h8v11h6v10h24v-9h14v8h34V56h14v9h12V49h14v35H0z" />
            )}
            <path
              d="M148 16h7m-3-3v7m65 6h8m-4-4v8M124 41h4m-2-2v4M191 7h3m-1-2v4"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </span>
      </button>
    );
  }
  return (
    <div data-game-shelf="" aria-label={machineText(locale).play} role="group">
      {cart("run", run, 8, () => select("play"))}
      {cart("art", art, artTotal, () => select("art"))}
      {cart("loops", loops, loopTotal, () => select("loops"))}
      <SignalCrewButton
        locale={locale}
        cpu={cpu}
        renderButton={(open, done, total) => cart("crew", done, total, open)}
      />
    </div>
  );
}
