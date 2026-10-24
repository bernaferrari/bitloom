import type { Ref } from "react";
import "./guidePill.css";

/** Screen-pixel geometry of the tutorial callout: a pill with a small tail that touches the pin's ring. */
export const GUIDE_PILL = {
  height: 30,
  ring: 12,
  dot: 5,
  tail: 6,
  /** Pill centre to pin centre when the pill sits right above (or below) the pin. */
  gap: 12 + 3 + 6 + 15,
} as const;

/** Width of the pill for a label, in screen pixels. */
export const guidePillWidth = (text: string, measured?: number) => Math.max(112, (measured || text.length * 7.6) + 32);

/** The tail on the pill's edge nearest the pin, shifted sideways when the pill is nudged off-centre. */
export function guideTailPath(below: boolean, offsetX: number, width: number) {
  const half = GUIDE_PILL.height / 2;
  const x = Math.max(-width / 2 + 16, Math.min(width / 2 - 16, offsetX));
  const edge = below ? -half + 0.5 : half - 0.5;
  const tip = below ? -half - GUIDE_PILL.tail : half + GUIDE_PILL.tail;
  return `M${x - 7} ${edge} L${x} ${tip} L${x + 7} ${edge} Z`;
}

/**
 * The one callout language for tutorial cues ("Drag from here", "Flip A"): an indigo pill, 30 px
 * tall with 13 px text, and a tail pointing at exactly what to touch. Drawn in screen pixels; the caller
 * places it (and scales it out of board units when it lives inside the board).
 */
export function GuidePill({
  text,
  width,
  below = false,
  tailX = 0,
  tail = true,
  plateRef,
  textRef,
  tailRef,
}: {
  text: string;
  width: number;
  below?: boolean;
  tailX?: number;
  tail?: boolean;
  plateRef?: Ref<SVGRectElement>;
  textRef?: Ref<SVGTextElement>;
  tailRef?: Ref<SVGPathElement>;
}) {
  const h = GUIDE_PILL.height;
  return (
    <>
      <path ref={tailRef} className="cs-guide-pill-tail" d={tail ? guideTailPath(below, tailX, width) : ""} />
      <rect ref={plateRef} className="cs-guide-pill" x={-width / 2} y={-h / 2} width={width} height={h} rx={h / 2} />
      <text ref={textRef} className="cs-guide-pill-text" y={0.5} dominantBaseline="central">
        {text}
      </text>
    </>
  );
}
