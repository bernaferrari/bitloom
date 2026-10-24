import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { G, type Circuit, type Project } from "../model/types";
import { engine } from "../state/editor";
import { ClockEdges, HeatMeter, PULSE_MS, pulseShape, clockedParts, conflicts, loosePlugs, type PinSpot } from "../sim/physics";
import type { PartInfo } from "./scene";
import { guideTargets, nearGuideTarget } from "./guideTargets";
import { useStore } from "../state/store";
import "./circuitPhysics2D.css";

const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Circuit physics on the 2D board (DESIGN-SYSTEM.md): busy parts glow warm, every clocked part rings
 * on the same clock edge, fighting drivers spark, and unconnected inputs show an unplugged cable end.
 * It only observes the simulator; nothing here changes the circuit.
 */
export const CircuitPhysics2D = memo(function CircuitPhysics2D({ circuit, project, parts }: { circuit: Circuit; project: Project; parts: readonly PartInfo[] }) {
  const meter = useRef(new HeatMeter());
  const edges = useRef(new ClockEdges(engine));
  const [heat, setHeat] = useState<ReadonlyMap<string, number>>(new Map());
  const [pulse, setPulse] = useState<{ n: number; life: number; peak: number }>({ n: 0, life: PULSE_MS, peak: 0.7 });
  const lastEdge = useRef(-Infinity);
  const [sparks, setSparks] = useState<PinSpot[]>([]);
  const targets = useStore(guideTargets, (s) => s.points);
  // A pin a tutorial is pointing at shows only the dashed "drop here" ring, not a loose plug as well.
  const plugs = useMemo(() => loosePlugs(circuit, project).filter((spot) => !nearGuideTarget(targets, spot.pos.x * G, spot.pos.y * G)), [circuit, project, targets]);
  const clocked = useMemo(() => new Set(clockedParts(circuit)), [circuit]);

  useEffect(() => {
    const look = () => {
      const now = performance.now();
      meter.current.observe(circuit, project, engine, now);
      setHeat(new Map(meter.current.read(now)));
      if (edges.current.rose(engine) && !reducedMotion()) {
        // Same rule as 3D: every edge rings, but a fast clock's ring is shorter and fainter, so rings never stack.
        const shape = pulseShape(now - lastEdge.current);
        lastEdge.current = now;
        setPulse((previous) => ({ n: previous.n + 1, ...shape }));
      }
      setSparks(conflicts(circuit, project, engine));
    };
    look();
    const stop = engine.subscribe(look);
    // Heat cools between changes; ten frames a second is plenty for a slow glow.
    const timer = setInterval(() => {
      if (!meter.current.warm) return;
      setHeat(new Map(meter.current.read(performance.now())));
    }, 100);
    return () => {
      stop();
      clearInterval(timer);
    };
  }, [circuit, project]);

  return (
    <g className="cs-physics" pointerEvents="none" aria-hidden>
      {parts.map((info) => {
        const h = heat.get(info.part.id);
        if (!h) return null;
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
        parts
          .filter((info) => clocked.has(info.part.id))
          .map((info) => (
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
      {plugs.map((spot) => (
        <LoosePlug key={`plug-${spot.part}:${spot.pin}`} spot={spot} />
      ))}
      {sparks.map((spot) => (
        <Spark key={`spark-${spot.part}:${spot.pin}`} spot={spot} />
      ))}
    </g>
  );
});

/** An unplugged cable end lying next to the pin: the input is not connected to anything yet. */
function LoosePlug({ spot }: { spot: PinSpot }) {
  const x = spot.pos.x * G;
  const y = spot.pos.y * G;
  // Leave the pin outward, then droop a little, ending in a small plug.
  const ox = spot.dir.x, oy = spot.dir.y;
  const bend = { x: x + ox * 9, y: y + oy * 9 };
  const end = { x: bend.x + ox * 5 + (oy === 0 ? 0 : 4), y: bend.y + oy * 5 + (ox === 0 ? 0 : 4) };
  const angle = (Math.atan2(end.y - bend.y, end.x - bend.x) * 180) / Math.PI;
  return (
    <g className="cs-loose-plug">
      <path d={`M${x} ${y} L${bend.x} ${bend.y} Q${bend.x + ox * 4} ${bend.y + oy * 4} ${end.x} ${end.y}`} />
      <rect x={-3.6} y={-2.8} width={7.2} height={5.6} rx={1.6} transform={`translate(${end.x} ${end.y}) rotate(${angle})`} />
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
