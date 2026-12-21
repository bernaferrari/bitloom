import type { ReactNode } from "react";
import "./handheld.css";

type HandheldProps = {
  powered: boolean;
  onPower?: () => void;
  onKey: (key: string) => void;
  children: ReactNode;
  activeKey?: string;
  previewInputs?: number;
  disableB?: boolean;
  powerLabel?: string;
};

const directions = ["up", "right", "down", "left"] as const;
const cross =
  "M40 9 H60 Q65 9 65 14 V35 H86 Q91 35 91 40 V60 Q91 65 86 65 H65 V86 Q65 91 60 91 H40 Q35 91 35 86 V65 H14 Q9 65 9 60 V40 Q9 35 14 35 H35 V14 Q35 9 40 9Z";

/** The display stays mounted when off so the machine can show a boot prompt. */
export function Handheld({
  powered,
  onPower,
  onKey,
  children,
  activeKey,
  previewInputs,
  disableB,
  powerLabel = "Power",
}: HandheldProps) {
  return (
    <div data-handheld="" data-powered={powered}>
      <div data-handheld-shell="">
        <button
          data-handheld-power=""
          disabled={!onPower}
          type="button"
          onClick={onPower}
          aria-label={powerLabel}
          title={powerLabel}
          aria-pressed={powered}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
          >
            <path d="M12 2v10M6.8 5A9 9 0 1 0 17.2 5" />
          </svg>
          <span>{powerLabel}</span>
        </button>
        <div data-handheld-pad="">
          <svg aria-hidden="true" viewBox="0 0 100 100">
            <path
              d={cross}
              transform="translate(0 2)"
              stroke="var(--pad-base)"
              strokeWidth="4"
              fill="var(--pad-base)"
            />
            <path
              d={cross}
              transform="translate(0 -2)"
              stroke="var(--pad-edge)"
              strokeWidth="1.4"
              fill="var(--pad-face)"
            />
            <path
              d={cross}
              transform="translate(0 -2.6)"
              stroke="var(--pad-highlight)"
              strokeWidth="1.2"
              fill="none"
            />
            <circle cx="50" cy="49" r="10" fill="var(--pad-pivot)" stroke="var(--pad-rim)" />
          </svg>
          {directions.map((direction) => (
            <button
              key={direction}
              type="button"
              data-handheld-key={direction}
              disabled={previewInputs !== undefined}
              data-held={activeKey === direction}
              aria-label={direction}
              onClick={() => onKey(direction)}
            >
              <svg viewBox="0 0 14 10" aria-hidden="true">
                <path d="M1 9L7 1L13 9Z" fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
        <div data-handheld-frame="">
          <div data-handheld-screen="">{children}</div>
          <div data-handheld-mark="" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M3 4v12q0 5 5 5h8M10 4v6q0 4 4 4h7" />
              <circle cx="20" cy="5" r="2" fill="currentColor" stroke="none" />
            </svg>
            Logigood
          </div>
        </div>
        <span data-handheld-led="" aria-hidden="true" />
        {(["a", "b"] as const).map((key) => (
          <button
            type="button"
            key={key}
            data-handheld-key={key}
            disabled={(disableB || previewInputs === 1) && key === "b"}
            data-held={activeKey === key}
            onClick={() => onKey(key)}
          >
            <span>{key.toUpperCase()}</span>
          </button>
        ))}
        <div data-handheld-vent="" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
