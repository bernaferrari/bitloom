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
 * A chapter badge: a square id plate in mono with eight ticks along its foot that turn green as the
 * chapter is finished (a meter you can read at a glance). Complete shows a check; locked is dashed.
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
  const text = typeof label === "number" ? String(label).padStart(2, "0") : label;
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
      <rect className="cs-kit-badge-body" x={4.75} y={4.75} width={46.5} height={46.5} rx={6} />
      {ratio >= 1 ? (
        <path className="cs-kit-badge-check" d="M20 26.5l5.5 5.5 10.5-11" />
      ) : (
        <text className="cs-kit-badge-label" x={28} y={26} textAnchor="middle" dominantBaseline="central">
          {text}
        </text>
      )}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} className="cs-kit-badge-pin" data-lit={i < lit || undefined} x={11 + i * 4.5} y={41} width={3} height={4} rx={0.5} />
      ))}
    </svg>
  );
}

/** Nothing here yet: an unplugged cable end beside a dark bulb, a title, one line and one action. */
export function EmptyState({ title, body, children }: { title: ReactNode; body?: ReactNode; children?: ReactNode }) {
  return (
    <div className="cs-kit-empty">
      <svg className="cs-kit-empty-art" viewBox="0 0 120 48" width={168} height={67} aria-hidden="true" focusable="false">
        <path className="cs-kit-w" d="M4 24h34" />
        <circle className="cs-kit-pinhead" cx={40} cy={24} r={2.5} />
        <path className="cs-kit-loose" d="M58 24h26" />
        <circle className="cs-kit-pinhead" cx={86.5} cy={24} r={2.5} />
        <circle className="cs-kit-bulb" cx={102} cy={24} r={9} />
        <text className="cs-kit-bulb-v" x={102} y={24} textAnchor="middle" dominantBaseline="central">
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

/* Precise line drawings: hairline parts, mono labels, the board's colours, nothing cute. */
function MapArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M74 48h24" />
      <path className="cs-kit-w" d="M150 48h22" />
      <path className="cs-kit-track-locked" d="M122 60v12h50" />
      <rect className="cs-kit-node-done" x={22} y={36} width={52} height={24} rx={4} />
      <text className="cs-kit-art-id" data-tone="done" x={48} y={48} textAnchor="middle" dominantBaseline="central">01.01</text>
      <rect className="cs-kit-node-next" x={98} y={36} width={52} height={24} rx={4} />
      <text className="cs-kit-art-id" data-tone="next" x={124} y={48} textAnchor="middle" dominantBaseline="central">01.02</text>
      <rect className="cs-kit-node-locked" x={172} y={42} width={12} height={12} rx={2} />
      <rect className="cs-kit-node-locked" x={172} y={66} width={12} height={12} rx={2} />
      <path className="cs-kit-rule" d="M192 48h26M192 72h18" />
    </>
  );
}

function CourseArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M60 32h28c8 0 8 8 16 8h14" />
      <path className="cs-kit-w cs-kit-live" d="M60 64h28c8 0 8-8 16-8h14" />
      <path className="cs-kit-w cs-kit-live" d="M154 48h30" />
      <rect className="cs-kit-switch" x={20} y={24} width={40} height={16} rx={3} />
      <rect className="cs-kit-knob" x={22} y={26} width={16} height={12} rx={2} />
      <rect className="cs-kit-switch" x={20} y={56} width={40} height={16} rx={3} />
      <rect className="cs-kit-knob" x={22} y={58} width={16} height={12} rx={2} />
      <path className="cs-kit-part" d="M118 30h18a18 18 0 0 1 0 36h-18z" />
      <text className="cs-kit-art-label" x={134} y={48} textAnchor="middle" dominantBaseline="central">AND</text>
      <circle className="cs-kit-bulb" cx={196} cy={48} r={11} />
      <BulbValue x={196} y={48} size="sm" />
    </>
  );
}

function WorkshopArt() {
  return (
    <>
      <path className="cs-kit-w cs-kit-live" d="M10 54h8V40h10v14h10V40h10v14h10" />
      <rect className="cs-kit-part" x={58} y={30} width={46} height={36} rx={3} />
      <path className="cs-kit-notch" d="M58 52l6-4-6-4" />
      <text className="cs-kit-art-label" x={84} y={48} textAnchor="middle" dominantBaseline="central">CNT</text>
      <path className="cs-kit-bus" d="M104 48h48" />
      <path className="cs-kit-w" d="M125 54l6-12" />
      <text className="cs-kit-art-small" x={134} y={38}>4</text>
      <rect className="cs-kit-lcd" x={154} y={24} width={40} height={48} rx={3} />
      <path className="cs-kit-seg" d="M167 33h14M184 36v9M184 51v9M167 63h14M164 51v9M164 36v9M167 48h14" />
      <path className="cs-kit-seg-on" d="M184 36v9M184 51v9" />
    </>
  );
}

function CpuArt({ ratio }: { ratio: number }) {
  const ys = [28, 38, 48, 58, 68];
  const lit = ratio >= 1 ? 10 : Math.round(ratio * 10);
  const pins = [...ys.map((y) => ({ x: 30, y })), ...[...ys].reverse().map((y) => ({ x: 96, y }))];
  return (
    <>
      {pins.map((p, i) => (
        <rect key={i} className="cs-kit-badge-pin" data-lit={i < lit || undefined} x={p.x} y={p.y - 1} width={10} height={2} rx={0.5} />
      ))}
      <rect className="cs-kit-part" x={40} y={20} width={56} height={56} rx={3} />
      <circle className="cs-kit-dotmark" cx={47} cy={27} r={1.6} />
      <text className="cs-kit-art-label" x={68} y={48} textAnchor="middle" dominantBaseline="central">8-bit</text>
      <rect className="cs-kit-pc" x={128} y={42} width={96} height={14} rx={2} />
      <text className="cs-kit-art-code" x={136} y={35} dominantBaseline="central">IN   R0</text>
      <text className="cs-kit-art-code" x={136} y={49} dominantBaseline="central">ADD  R0</text>
      <text className="cs-kit-art-code" x={136} y={63} dominantBaseline="central">OUT  R0</text>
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
