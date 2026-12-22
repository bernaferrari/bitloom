import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState } from "react";
import { engine, timeline, editor } from "../state/editor";
import { I } from "./icons";
import "./workbenchTools.css";

export function HistoryControl({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const latest = timeline.length - 1;
  const index = Math.max(0, timeline.index);
  const edge = engine.ticks;
  const side = edge === 0 ? "Initial" : edge % 2 ? "Rising" : "Falling";
  const navigate = (i: number) => {
    editor.set({ running: false, slowmo: false });
    timeline.seek(engine, i);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (
        !panel.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    const align = () => {
      if (!panel.current || !trigger.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const half = panel.current.offsetWidth / 2;
      panel.current.style.left =
        Math.min(innerWidth - half - 10, Math.max(half + 10, anchor.left + anchor.width / 2)) +
        "px";
    };
    align();
    window.addEventListener("resize", align);
    document.addEventListener("pointerdown", outside, true);
    const slider = panel.current?.querySelector<HTMLInputElement>("input");
    if (slider && !slider.disabled) slider.focus();
    else panel.current?.focus();
    return () => {
      window.removeEventListener("resize", align);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="cs-time-button"
        aria-label={label + " · Simulation history"}
        title="Simulation history"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          editor.set({ running: false, slowmo: false });
          setOpen(!open);
        }}
      >
        <output className="cs-sim-cycle">{label}</output>
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 6a6 6 0 1 1 .5 5M2 2v4h4M8 4.7V8l2 1.4" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div
            ref={panel}
            id={id}
            role="dialog"
            aria-label="Simulation history"
            tabIndex={-1}
            data-time-scrub=""
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") close();
            }}
          >
            <strong>Simulation history</strong>
            <button type="button" className="icon-btn" aria-label="Close history" onClick={close}>
              <I.x size={15} />
            </button>
            <div data-time-nav="">
              <button
                type="button"
                aria-label="Previous recorded state"
                className="icon-btn"
                disabled={!index}
                onClick={() => navigate(index - 1)}
              >
                <I.arrowLeft size={14} />
              </button>
              <input
                type="range"
                aria-label="Recorded state"
                min="0"
                max={Math.max(0, latest)}
                disabled={latest < 1}
                value={index}
                aria-valuetext={
                  label + " · " + side + " · " + (index + 1) + " of " + timeline.length
                }
                onChange={(e) => navigate(+e.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                aria-label="Next recorded state"
                disabled={index >= latest}
                onClick={() => navigate(index + 1)}
              >
                <I.arrowRight size={14} />
              </button>
            </div>
            <span>
              {label} · {side} {edge ? "edge" : "state"}
            </span>
            <button
              type="button"
              className="btn"
              disabled={index >= latest}
              onClick={() => navigate(latest)}
            >
              Latest
            </button>
            <small>
              {latest < 1
                ? "Step the clock to record."
                : index < latest
                  ? "Stepping here replaces later states."
                  : timeline.length + " recorded states. Use the arrow keys to rewind."}
            </small>
          </div>,
          document.body,
        )}
    </>
  );
}
