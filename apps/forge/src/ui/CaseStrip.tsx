import type { Frame } from "../game/consoleHardware";
import type { Locale } from "../i18n";
import { machineText } from "./machineText";
import { I } from "./icons";
import "./caseStrip.css";

/** One native range for dragging and keyboard navigation. The strip previews
 * the real samples, so a rewind has a visible destination. */
export function CaseStrip({
  frames,
  index,
  select,
  locale,
  enabled,
  history = false,
}: {
  frames: Frame[];
  index: number;
  select: (index: number) => void;
  locale: Locale;
  enabled: boolean;
  history?: boolean;
}) {
  const t = machineText(locale);
  const compact = frames.length <= 4;
  const title = history ? t.history : t.step;
  const frame = frames[index]!;
  const short = (f: Frame) =>
    f.inputs.A !== undefined && f.inputs.B !== undefined && Object.keys(f.inputs).length === 2
      ? history
        ? f.inputs.A + "+" + f.inputs.B
        : "" + f.inputs.A + f.inputs.B
      : Object.values(f.inputs).join("·");
  const value = Object.entries(frame.inputs)
    .map(([pin, v]) => pin + "=" + v)
    .join(", ");
  const text =
    index +
    1 +
    " / " +
    frames.length +
    " · " +
    (frame.instruction || value) +
    " · " +
    (frame.pass ? "✓" : "×");
  return (
    <div data-cases="">
      {history && (
        <div data-row="">
          <b>{title}</b>
          <span>
            {index + 1} / {frames.length}
          </span>
        </div>
      )}
      <div data-rewind="">
        <button
          type="button"
          aria-label={t.previous}
          disabled={!enabled || !index}
          onClick={() => select(index - 1)}
        >
          <I.arrowLeft />
        </button>
        <div data-case-track={compact ? "cases" : "timeline"} data-count={frames.length}>
          {compact ? (
            <div data-case-cells="" aria-hidden="true">
              {frames.map((f, i) => (
                <span key={i} data-chosen={index === i} data-pass={f.pass}>
                  <b>{short(f) || i + 1}</b>
                  {f.pass ? "✓" : "×"}
                </span>
              ))}
            </div>
          ) : (
            <svg
              aria-hidden="true"
              width="100%"
              height="44"
              viewBox="0 0 240 44"
              preserveAspectRatio="none"
            >
              {Array.from({ length: Math.min(48, frames.length) }, (_, i) => {
                const count = Math.min(48, frames.length);
                const start = Math.floor((i * frames.length) / count),
                  end = Math.floor(((i + 1) * frames.length) / count);
                const pass = frames.slice(start, end).every((f) => f.pass);
                const h = pass ? 12 : 26;
                return (
                  <rect
                    key={i}
                    x={(i * 240) / count + 1}
                    width={240 / count - 2}
                    y={22 - h / 2}
                    height={h}
                    rx="1.5"
                    fill={
                      !pass ? "var(--case-error)" : index >= start ? "var(--key)" : "var(--line)"
                    }
                  />
                );
              })}
              <rect
                x={(index / (frames.length - 1)) * 236}
                width="4"
                y="4"
                height="36"
                rx="2"
                fill="var(--text)"
              />
            </svg>
          )}
          <input
            type="range"
            aria-label={title}
            aria-valuetext={text}
            title={text}
            min={0}
            max={frames.length - 1}
            value={index}
            disabled={!enabled || frames.length === 1}
            onChange={(e) => select(e.target.valueAsNumber)}
          />
        </div>
        <button
          type="button"
          aria-label={t.next}
          disabled={!enabled || index === frames.length - 1}
          onClick={() => select(index + 1)}
        >
          <I.arrowRight />
        </button>
      </div>
    </div>
  );
}
