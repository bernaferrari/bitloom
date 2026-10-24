import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { G, type Circuit, type Project } from "../model/types";
import { engine } from "../state/editor";
import { ClockEdges, HeatMeter, PULSE_MS, pulseShape, clockedParts, conflicts, loosePlugs, type PinSpot } from "../sim/physics";
import type { PartInfo } from "./scene";
import { guideTargets, nearGuideTarget } from "./guideTargets";
import { useStore } from "../state/store";
import "./circuitPhysics2D.css";

const EMPTY_HEAT: ReadonlyMap<string, number> = new Map();
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Circuit physics on the 2D board (DESIGN-SYSTEM.md): busy parts glow warm, every clocked part rings
 * on the same clock edge, fighting drivers spark, and unconnected inputs show an unplugged cable end.
 * It only observes the simulator; nothing here changes the circuit.
 */
export const CircuitPhysics2D = memo(function CircuitPhysics2D({ circuit, project, parts }: { circuit: Circuit; project: Project; parts: readonly PartInfo[] }) {
  const meter = useRef(new HeatMeter());
  const edges = useRef(new ClockEdges(engine));
  const [heat, setHeat] = useState<ReadonlyMap<string, number>>(EMPTY_HEAT);
  const [pulse, setPulse] = useState<{ n: number; life: number; peak: number }>({ n: 0, life: PULSE_MS, peak: 0.7 });
  const lastEdge = useRef(-Infinity);
  const [sparks, setSparks] = useState<PinSpot[]>([]);
  const targets = useStore(guideTargets, (s) => s.points);
  // A pin a tutorial is pointing at shows only the dashed "drop here" ring, not a loose plug as well.
  const plugs = useMemo(() => loosePlugs(circuit, project).filter((spot) => !nearGuideTarget(targets, spot.pos.x * G, spot.pos.y * G)), [circuit, project, targets]);
  const clocked = useMemo(() => new Set(clockedParts(circuit)), [circuit]);

  useEffect(() => {
    // The engine can tick hundreds of times a second on a big design. A tick only does cheap work
    // (an incremental heat scan, a clock-edge check); React hears about heat at most ten times a
    // second, and about sparks only when they change.
    let shown = -1;
    let sparkKey = "";
    const look = () => {
      const now = performance.now();
      meter.current.observe(circuit, project, engine, now);
      if (edges.current.rose(engine) && !reducedMotion()) {
        // Same rule as 3D: every edge rings, but a fast clock's ring is shorter and fainter, so rings never stack.
        const shape = pulseShape(now - lastEdge.current);
        lastEdge.current = now;
        setPulse((previous) => ({ n: previous.n + 1, ...shape }));
      }
      const next = conflicts(circuit, project, engine);
      const key = next.map((spot) => `${spot.part}:${spot.pin}`).join(",");
      if (key !== sparkKey) {
        sparkKey = key;
        setSparks(next);
      }
    };
    const publish = () => {
      const m = meter.current;
      if (m.version === shown && !m.warm) return;
      shown = m.version;
      setHeat(m.warm ? new Map(m.read(performance.now())) : EMPTY_HEAT);
    };
    look();
    publish();
    const stop = engine.subscribe(look);
    // Heat builds and cools between changes; ten frames a second is plenty for a slow glow.
    const timer = setInterval(publish, 100);
    return () => {
      stop();
      clearInterval(timer);
    };
  }, [circuit, project]);
  const ringing = useMemo(() => parts.filter((info) => clocked.has(info.part.id)), [parts, clocked]);
  const byId = useMemo(() => new Map(parts.map((info) => [info.part.id, info])), [parts]);
  const warm = [...heat].flatMap(([id, h]) => {
    const info = byId.get(id);
    return info ? [{ info, h }] : [];
  });

  return (
    <g className="cs-physics" pointerEvents="none" aria-hidden>
      {warm.map(({ info, h }) => {
        return (
          <rect
            key={`heat-${info.part.id}`}
            className="cs-heat"
            x={info.x0 * G - 6}
            y={info.y0 * G - 6}
            width={(info.x1 - info.x0) * G + 12}
            height={(info.y1 - info.y0) * G + 12}
            rx={10}
            opacity={Math.min(0.55, h * 0.6)}
          />
        );
      })}
      {pulse.n > 0 &&
        ringing.map((info) => (
            <rect
              key={`pulse-${info.part.id}-${pulse.n}`}
              className="cs-clock-pulse"
              style={{ "--forge-layout-pulse-ms": `${Math.round(pulse.life)}ms`, "--forge-layout-pulse-peak": pulse.peak.toFixed(2) } as CSSProperties}
              x={info.x0 * G - 3}
              y={info.y0 * G - 3}
              width={(info.x1 - info.x0) * G + 6}
              height={(info.y1 - info.y0) * G + 6}
              rx={7}
            />
          ))}
      {/* A puzzle asks for a wire in one calm language: a dashed "connect here" ring on the open pin. */}
      {plugs.map((spot) => project.levelId
        ? <ConnectRing key={`plug-${spot.part}:${spot.pin}`} spot={spot} />
        : <LoosePlug key={`plug-${spot.part}:${spot.pin}`} spot={spot} />)}
      {sparks.map((spot) => (
        <Spark key={`spark-${spot.part}:${spot.pin}`} spot={spot} />
      ))}
    </g>
  );
});

/** An open input on a puzzle: a quiet dashed ring around the pin that says "a wire goes here". */
function ConnectRing({ spot }: { spot: PinSpot }) {
  return <circle className="cs-connect-ring" cx={spot.pos.x * G} cy={spot.pos.y * G} r={5.5} data-connect-ring="" />;
}

/**
 * An unplugged cable end resting next to the pin: a short grey lead that droops away from the pin and
 * ends in a small two-prong plug. Drawn calm (grey, solid), so it reads as "not connected yet", not as an error.
 */
function LoosePlug({ spot }: { spot: PinSpot }) {
  const x = spot.pos.x * G;
  const y = spot.pos.y * G;
  const ox = spot.dir.x, oy = spot.dir.y;
  // A horizontal pin droops down; a vertical pin swings sideways.
  const sx = oy === 0 ? 0 : 1, sy = ox === 0 ? 0 : 1;
  const start = { x: x + ox * 3.5, y: y + oy * 3.5 };
  const end = { x: x + ox * 11 + sx * 5, y: y + oy * 11 + sy * 5 };
  const ctrl = { x: x + ox * 11, y: y + oy * 11 };
  const angle = (Math.atan2(end.y - ctrl.y, end.x - ctrl.x) * 180) / Math.PI;
  return (
    <g className="cs-loose-plug" data-loose-plug="">
      <path d={`M${start.x} ${start.y} Q${ctrl.x} ${ctrl.y} ${end.x} ${end.y}`} />
      <g transform={`translate(${end.x} ${end.y}) rotate(${angle})`}>
        <rect x={0} y={-2.4} width={5} height={4.8} rx={1.2} />
        <path className="cs-loose-plug-prongs" d="M5 -1.2h2M5 1.2h2" />
      </g>
    </g>
  );
}

/** Two drivers disagree on one signal: a small crackle of sparks at the pin where they meet. */
function Spark({ spot }: { spot: PinSpot }) {
  const x = spot.pos.x * G;
  const y = spot.pos.y * G;
  return (
    <g className="cs-spark" transform={`translate(${x} ${y})`}>
      <circle r={8} className="cs-spark-flash" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <line key={a} x1={0} y1={-3} x2={0} y2={-13} transform={`rotate(${a})`} />
      ))}
    </g>
  );
}
