import type { ReactNode } from "react";
import "./screenKit.css";

/*
 * The shared language of every screen that is not the board: one section header, one card,
 * one empty state, and small honest illustrations drawn from the circuit world.
 *
 * Illustrations follow the board's laws: a green wire is 1, a grey wire is 0, a blue cable is a
 * bus, a bulb lights only when it is fed a 1, and a chip is a white package with real pins.
 * `lit` means the thing the picture stands for has started (there is a 1 on the wire).
 */

export type GlyphKind = "nodes" | "bulb" | "gate" | "chip" | "clock" | "bus" | "fanout" | "digit";

/** A 28 px circuit icon on a square of board paper. */
export function Glyph({ kind, lit = false }: { kind: GlyphKind; lit?: boolean }) {
  return (
    <span className="cs-kit-glyph" data-lit={lit || undefined} aria-hidden="true">
      <svg viewBox="0 0 28 28" width={28} height={28} focusable="false">
        {GLYPHS[kind]}
      </svg>
    </span>
  );
}

const GLYPHS: Record<GlyphKind, ReactNode> = {
  // Three steps on the map: one done, one up next, one still locked.
  nodes: (
    <>
      <path className="cs-kit-w cs-kit-live" d="M8 14h6" />
      <path className="cs-kit-w" d="M18 14h3" />
      <rect className="cs-kit-node-done" x={2.5} y={10.5} width={7} height={7} rx={2} />
      <rect className="cs-kit-node-next" x={11.5} y={10.5} width={7} height={7} rx={2} />
      <rect className="cs-kit-node-locked" x={20.5} y={10.5} width={5} height={7} rx={2} />
    </>
  ),
  // A switch feeding a bulb: the first circuit anyone builds.
  bulb: (
    <>
      <path className="cs-kit-w cs-kit-live" d="M14 26v-5" />
      <circle className="cs-kit-bulb" cx={14} cy={12} r={8.5} />
      <BulbValue x={14} y={12} size="sm" />
    </>
  ),
  // An AND gate, the IEEE shape, one input high.
  gate: (
    <>
      <path className="cs-kit-w cs-kit-live" d="M2 10h6" />
      <path className="cs-kit-w" d="M2 18h6" />
      <path className="cs-kit-w" d="M20 14h6" />
      <path className="cs-kit-part" d="M8 6.5h6a7.5 7.5 0 0 1 0 15H8z" />
    </>
  ),
  // A chip package with a pin-1 notch.
  chip: (
    <>
      <path className="cs-kit-pin" d="M4 9h4M4 14h4M4 19h4M20 9h4M20 14h4M20 19h4" />
      <path className="cs-kit-pin cs-kit-live" d="M4 9h4" />
      <rect className="cs-kit-part" x={8} y={4.5} width={12} height={19} rx={2} />
      <path className="cs-kit-notch" d="M12 4.5a2 2 0 0 0 4 0" />
    </>
  ),
  // A clock: the one heartbeat.
  clock: <path className="cs-kit-w cs-kit-live" d="M2 19h4V9h6v10h6V9h6v10h2" />,
  // A 4-bit bus: one cable, its width is its capacity.
  bus: (
    <>
      <path className="cs-kit-bus" d="M3 14h22" />
      <path className="cs-kit-w" d="M12 18l4-8" />
    </>
  ),
  // One wire fanning out to three pins: a link shared with a class.
  fanout: (
    <>
      <path className="cs-kit-w cs-kit-live" d="M3 14h7M10 14c4 0 4-8 9-8M10 14h9M10 14c4 0 4 8 9 8" />
      <circle className="cs-kit-dot" cx={10} cy={14} r={1.8} />
      <circle className="cs-kit-pinhead" cx={21.5} cy={6} r={2.2} />
      <circle className="cs-kit-pinhead" cx={21.5} cy={14} r={2.2} />
      <circle className="cs-kit-pinhead" cx={21.5} cy={22} r={2.2} />
    </>
  ),
  // A seven-segment digit showing 8.
  digit: (
    <>
      <rect className="cs-kit-lcd" x={6} y={3} width={16} height={22} rx={3} />
      <path className="cs-kit-seg" d="M11 7.5h6M18 9v4M18 15v4M11 20.5h6M10 15v4M10 9v4M11 14h6" />
    </>
  ),
};

/** A screen or section heading with an optional glyph, count and trailing actions. */
export function SectionHead({
  id,
  glyph,
  title,
  sub,
  count,
  children,
}: {
  id?: string;
  glyph?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  count?: number;
  children?: ReactNode;
}) {
  return (
    <header className="cs-kit-head">
      {glyph}
      <div className="cs-kit-head-text">
        <h2 id={id}>
          {title}
          {count !== undefined && <span className="cs-kit-count">{count}</span>}
        </h2>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="cs-kit-head-end">{children}</div>}
    </header>
  );
}

/**
 * A chapter badge drawn as a chip package. Its eight pins are numbered like a real DIP (down the
 * left, back up the right) and light green one by one as the chapter is finished.
 */
export function ChipBadge({
  label,
  ratio,
  locked = false,
  size = 56,
}: {
  label: ReactNode;
  ratio: number;
  locked?: boolean;
  size?: number;
}) {
  const lit = ratio >= 1 ? 8 : Math.min(7, Math.round(Math.max(0, ratio) * 8));
  const ys = [16, 24, 32, 40];
  const pins = [...ys.map((y) => ({ x: 4, y })), ...[...ys].reverse().map((y) => ({ x: 44, y }))];
  return (
    <svg
      className="cs-kit-chipbadge"
      data-locked={locked || undefined}
      data-done={ratio >= 1 || undefined}
      viewBox="0 0 56 56"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      {pins.map((p, i) => (
        <rect key={i} className="cs-kit-badge-pin" data-lit={i < lit || undefined} x={p.x} y={p.y - 1.5} width={8} height={3} rx={1} />
      ))}
      <rect className="cs-kit-badge-body" x={12} y={7} width={32} height={42} rx={4} />
      <path className="cs-kit-badge-notch" d="M23.5 7a4.5 4.5 0 0 0 9 0" />
      <circle className="cs-kit-badge-dot" cx={17} cy={13} r={1.6} />
      {ratio >= 1 ? (
        <path className="cs-kit-badge-check" d="M21 29l5 5 9-10" />
      ) : (
        <text className="cs-kit-badge-label" x={28} y={30} textAnchor="middle" dominantBaseline="central">
          {label}
        </text>
      )}
    </svg>
  );
}

/** Nothing here yet: an unplugged cable end beside a dark bulb, a title, one line and one action. */
export function EmptyState({ title, body, children }: { title: ReactNode; body?: ReactNode; children?: ReactNode }) {
  return (
    <div className="cs-kit-empty">
      <svg className="cs-kit-empty-art" viewBox="0 0 120 48" width={168} height={67} aria-hidden="true" focusable="false">
        <path className="cs-kit-w" d="M4 24h30" />
        <rect className="cs-kit-part" x={34} y={19} width={10} height={10} rx={2} />
        <path className="cs-kit-loose" d="M60 24h24" />
        <circle className="cs-kit-bulb" cx={98} cy={24} r={11} />
        <text className="cs-kit-bulb-v" x={98} y={24} textAnchor="middle" dominantBaseline="central">
          0
        </text>
      </svg>
      <b>{title}</b>
      {body && <p>{body}</p>}
      {children && <div className="cs-kit-empty-actions">{children}</div>}
    </div>
  );
}

export type ArtKind = "map" | "course" | "workshop" | "cpu";

/**
 * The picture on top of a "way in" card: a tiny piece of the thing itself, on board paper.
 * `ratio` (0..1) is how far you are; it decides what is lit, so the picture never lies.
 */
export function PathArt({ kind, ratio = 0 }: { kind: ArtKind; ratio?: number }) {
  const lit = ratio > 0;
  return (
    <svg
      className="cs-kit-art"
      data-kind={kind}
      data-lit={lit || undefined}
      viewBox="0 0 240 96"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {kind === "map" && <MapArt />}
      {kind === "course" && <CourseArt />}
      {kind === "workshop" && <WorkshopArt />}
      {kind === "cpu" && <CpuArt ratio={ratio} />}
    </svg>
  );
}

function MapArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M70 48h28" />
      <path className="cs-kit-w" d="M146 48h26M122 62v10c0 6 4 8 10 8h40" />
      <rect className="cs-kit-node-done" x={24} y={34} width={46} height={28} rx={7} />
      <path className="cs-kit-art-check" d="M40 48l5 5 9-10" />
      <rect className="cs-kit-node-next" x={98} y={34} width={48} height={28} rx={7} />
      <path className="cs-kit-art-play" d="M117 41.5v13l11-6.5z" />
      <rect className="cs-kit-node-locked" x={172} y={34} width={46} height={28} rx={7} />
      <rect className="cs-kit-node-locked" x={172} y={70} width={46} height={20} rx={6} />
    </>
  );
}

function CourseArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M62 30h26c8 0 8 8 16 8h14" />
      <path className="cs-kit-w cs-kit-live" d="M62 66h26c8 0 8-8 16-8h14" />
      <path className="cs-kit-w cs-kit-live" d="M156 48h22" />
      <rect className="cs-kit-switch" x={16} y={20} width={44} height={20} rx={10} />
      <circle className="cs-kit-knob" cx={26} cy={30} r={7.5} />
      <rect className="cs-kit-switch" x={16} y={56} width={44} height={20} rx={10} />
      <circle className="cs-kit-knob" cx={26} cy={66} r={7.5} />
      <path className="cs-kit-part" d="M118 30h18a18 18 0 0 1 0 36h-18z" />
      <text className="cs-kit-art-label" x={134} y={48} textAnchor="middle" dominantBaseline="central">AND</text>
      <circle className="cs-kit-glow" cx={200} cy={48} r={26} />
      <circle className="cs-kit-bulb" cx={200} cy={48} r={17} />
      <BulbValue x={200} y={48} />
    </>
  );
}

function WorkshopArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M8 46h6V32h10v14h10V32h10v14h14" />
      <rect className="cs-kit-part" x={58} y={28} width={46} height={40} rx={5} />
      <path className="cs-kit-notch" d="M58 50l6-4-6-4" />
      <text className="cs-kit-art-label" x={84} y={48} textAnchor="middle" dominantBaseline="central">CNT</text>
      <path className="cs-kit-bus" d="M104 48h50" />
      <path className="cs-kit-w" d="M126 56l6-16" />
      <text className="cs-kit-art-small" x={136} y={38}>4</text>
      <rect className="cs-kit-lcd" x={154} y={20} width={44} height={56} rx={6} />
      <path className="cs-kit-seg" d="M168 31h16M187 34v11M187 51v11M168 65h16M165 51v11M165 34v11M168 48h16" />
      <path className="cs-kit-seg-on" d="M187 34v11M187 51v11" />
    </>
  );
}

function CpuArt({ ratio }: { ratio: number }) {
  const ys = [26, 38, 50, 62, 74];
  const lit = ratio >= 1 ? 10 : Math.round(ratio * 10);
  const pins = [...ys.map((y) => ({ x: 26, y })), ...[...ys].reverse().map((y) => ({ x: 98, y }))];
  return (
    <>
      {pins.map((p, i) => (
        <rect key={i} className="cs-kit-badge-pin" data-lit={i < lit || undefined} x={p.x} y={p.y - 2} width={14} height={4} rx={1.5} />
      ))}
      <rect className="cs-kit-part" x={40} y={16} width={58} height={68} rx={6} />
      <path className="cs-kit-notch" d="M62 16a7 7 0 0 0 14 0" />
      <text className="cs-kit-art-label" x={69} y={52} textAnchor="middle" dominantBaseline="central">8-bit</text>
      <rect className="cs-kit-pc" x={130} y={41} width={96} height={16} rx={4} />
      <text className="cs-kit-art-code" x={138} y={33} dominantBaseline="central">IN   R0</text>
      <text className="cs-kit-art-code" x={138} y={49} dominantBaseline="central">ADD  R0</text>
      <text className="cs-kit-art-code" x={138} y={65} dominantBaseline="central">OUT  R0</text>
    </>
  );
}

/** A light shows its value like the board does: 0 when dark, 1 when lit. */
function BulbValue({ x, y, size }: { x: number; y: number; size?: "sm" }) {
  return (
    <>
      <text className="cs-kit-bulb-v cs-kit-v0" data-size={size} x={x} y={y} textAnchor="middle" dominantBaseline="central">
        0
      </text>
      <text className="cs-kit-bulb-v cs-kit-v1" data-size={size} x={x} y={y} textAnchor="middle" dominantBaseline="central">
        1
      </text>
    </>
  );
}
