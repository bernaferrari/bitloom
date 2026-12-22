import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { G, type Circuit, type Project } from "../model/types";
import { editor, engine } from "../state/editor";
import { ClockEdges, HeatMeter, pulseShape, clockedParts, conflicts, loosePlugs, type PinSpot } from "../sim/physics";
import type { PartInfo } from "./scene";
import { guideTargets, nearGuideTarget } from "./guideTargets";
import { useStore } from "../state/store";
import "./circuitPhysics2D.css";

const EMPTY_HEAT: ReadonlyMap<string, number> = new Map();
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Circuit physics on the 2D board (DESIGN-SYSTEM.md): busy parts glow warm, every clocked part rings
 * on the same clock edge, fighting drivers spark, and a puzzle's open input glows along its lead.
 * It only observes the simulator; nothing here changes the circuit.
 */
export const CircuitPhysics2D = memo(function CircuitPhysics2D({ circuit, project, parts }: { circuit: Circuit; project: Project; parts: readonly PartInfo[] }) {
  const meter = useRef(new HeatMeter());
  const edges = useRef(new ClockEdges(engine));
  const [heat, setHeat] = useState<ReadonlyMap<string, number>>(EMPTY_HEAT);
  const [pulse, setPulse] = useState<{ n: number; life: number; peak: number }>();
  const lastEdge = useRef(-Infinity);
  const [sparks, setSparks] = useState<PinSpot[]>([]);
  const targets = useStore(guideTargets, (s) => s.points);
  // Timing overlays stay off the normal editing canvas.
  const timingView = useStore(editor, (s) => s.timingView);
  // A pin a tutorial is pointing at shows only the dashed "drop here" ring, not a loose plug as well.
  const plugs = useMemo(() => loosePlugs(circuit, project).filter((spot) => !nearGuideTarget(targets, spot.pos.x * G, spot.pos.y * G)), [circuit, project, targets]);
  const clocked = useMemo(() => new Set(clockedParts(circuit)), [circuit]);

  useEffect(() => {
    // The engine can tick hundreds of times a second on a big design. A tick only does cheap work
    // (an incremental heat scan, a clock-edge check); React hears about heat at most ten times a
    // second, and about sparks only when they change.
    if (!timingView) {
      setPulse(undefined);
      lastEdge.current = -Infinity;
    }
    let shown = -1;
    let sparkKey: string | undefined;
    const look = () => {
      const now = performance.now();
      meter.current.observe(circuit, project, engine, now);
      if (edges.current.rose(engine) && timingView && !reducedMotion()) {
        // Same rule as 3D: every edge rings, but a fast clock's ring is shorter and fainter, so rings never stack.
        const shape = pulseShape(now - lastEdge.current);
        lastEdge.current = now;
        setPulse((previous) => ({ n: (previous?.n ?? 0) + 1, ...shape }));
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
    if (timingView) publish();
    const stop = engine.subscribe(look);
    // Heat builds and cools between changes; ten frames a second is plenty for a slow glow.
    const timer = timingView ? setInterval(publish, 100) : undefined;
    return () => {
      stop();
      clearInterval(timer);
    };
  }, [circuit, project, timingView]);
  const ringing = useMemo(() => parts.filter((info) => clocked.has(info.part.id)), [parts, clocked]);
  const byId = useMemo(() => new Map(parts.map((info) => [info.part.id, info])), [parts]);
  const warm = !timingView ? [] : [...heat].flatMap(([id, h]) => {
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
            x={info.x0 * G - 1.5}
            y={info.y0 * G - 1.5}
            width={(info.x1 - info.x0) * G + 3}
            height={(info.y1 - info.y0) * G + 3}
            rx={5}
            opacity={Math.min(0.55, h * 0.6)}
          />
        );
      })}
      {timingView && pulse &&
        ringing.map((info) => (
            <rect
              key={`pulse-${info.part.id}-${pulse.n}`}
              className="cs-clock-pulse"
              style={{ "--forge-layout-pulse-ms": `${Math.round(pulse.life)}ms`, "--forge-layout-pulse-peak": pulse.peak.toFixed(2) } as CSSProperties}
              x={info.x0 * G - 2.5}
              y={info.y0 * G - 2.5}
              width={(info.x1 - info.x0) * G + 5}
              height={(info.y1 - info.y0) * G + 5}
              rx={4.5}
            />
          ))}
      {/* A puzzle's open input glows softly around its pad; the hollow pad itself is drawn by the pin. */}
      {project.levelId && plugs.map((spot) => <ConnectGlow key={`plug-${spot.part}:${spot.pin}`} spot={spot} />)}
      {sparks.map((spot) => (
        <Spark key={`spark-${spot.part}:${spot.pin}`} spot={spot} />
      ))}
    </g>
  );
});

/** An open input on a puzzle: a soft glow around its hollow pad that says "a wire goes here". Never a ring. */
function ConnectGlow({ spot }: { spot: PinSpot }) {
  const x = spot.pos.x * G, y = spot.pos.y * G;
  const horizontal = spot.dir.y === 0;
  const w = horizontal ? 9 : 6, h = horizontal ? 6 : 9;
  return <rect className="cs-connect-glow" x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} data-connect-glow="" />;
}

/** Two drivers disagree on one signal: a small crackle of sparks at the pin where they meet. */
function Spark({ spot }: { spot: PinSpot }) {
  const x = spot.pos.x * G;
  const y = spot.pos.y * G;
  return (
    <g className="cs-spark" transform={`translate(${x} ${y})`}>
      <circle r={5} className="cs-spark-flash" />
      {[30, 90, 150, 210, 270, 330].map((a) => (
        <line key={a} x1={0} y1={-3.5} x2={0} y2={-8} transform={`rotate(${a})`} />
      ))}
    </g>
  );
}
