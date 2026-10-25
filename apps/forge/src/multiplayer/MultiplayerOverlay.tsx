import { useEffect, useRef, useState } from "react";
import type { AwarenessCamera } from "@signal-foundry/collab";
import { listRemoteCursorsInViewport } from "@signal-foundry/collab";
import { getActiveLiveSession } from "./active";

/** Mount over the schematic viewport; cursor coordinates use the same pixel camera as its canvas. */
export function MultiplayerOverlay({ camera, circuitId }: { camera: AwarenessCamera; circuitId: string }) {
  const ref = useRef<SVGSVGElement>(null), [, redraw] = useState(0);
  const current = useRef(camera); current.current = camera;
  useEffect(() => {
    const session = getActiveLiveSession(); if (!session) return;
    const unsubscribe = session.subscribe(() => redraw(value => value + 1));
    const host = ref.current?.parentElement; let frame = 0;
    const move = (event: PointerEvent) => {
      if (!host || frame) return;
      const bounds = host.getBoundingClientRect(), x = event.clientX - bounds.left, y = event.clientY - bounds.top;
      frame = requestAnimationFrame(() => { frame = 0; session.awareness.setLocalFields({ cursor: { x, y }, viewport: current.current }); });
    };
    const leave = () => session.awareness.setLocalStateField("cursor", null);
    host?.addEventListener("pointermove", move); host?.addEventListener("pointerleave", leave);
    return () => { unsubscribe(); cancelAnimationFrame(frame); host?.removeEventListener("pointermove", move); host?.removeEventListener("pointerleave", leave); leave(); };
  }, []);
  const session = getActiveLiveSession();
  const cursors = session ? listRemoteCursorsInViewport(session.awareness, camera).filter(cursor => session.awareness.getStates().get(cursor.clientID)?.circuit === circuitId) : [];
  return <svg ref={ref} aria-hidden="true" className="cs-live-cursors">
    {cursors.map(cursor => <g key={cursor.clientID} transform={`translate(${cursor.x} ${cursor.y})`}>
      <path d="M0 0 L0 17 L5 12 L10 20 L14 18 L9 10 L16 9 Z" fill={cursor.color} stroke="var(--panel)" strokeWidth="1.5" />
      <text x="18" y="22" fill={cursor.color} fontSize="12" stroke="var(--canvas)" strokeWidth="3" paintOrder="stroke">{cursor.name}</text>
    </g>)}
  </svg>;
}
