import type { CSSProperties, RefObject } from "react";
import { useEffect, useMemo, useState } from "react";
import { layoutLength } from "../layoutStyle";
import { placedPins, roundedPath, partBounds } from "../model/geometry";
import { G } from "../model/types";
import { activeCircuit, editor } from "../state/editor";
import { useStore } from "../state/store";
import { screenToWorld } from "./Canvas2D";
import { overlappingParts, type Box } from "./freeSpot";
import { heldLanding } from "./place";
import "./placementCues2D.css";
import { wireBranchLeg } from "./wireBranch";

/** Screen rectangle of a grid box, in pixels. */
const screenRect = (b: Box, cam: { x: number; y: number; zoom: number }) => ({
  left: layoutLength((b.x * G - cam.x) * cam.zoom),
  top: layoutLength((b.y * G - cam.y) * cam.zoom),
  width: layoutLength(b.w * G * cam.zoom),
  height: layoutLength(b.h * G * cam.zoom),
});

/**
 * Two quiet cues that keep parts from piling up: a soft red outline on parts whose bodies overlap
 * (a drag may leave them so, on purpose), and, while holding a part over a busy spot, a dashed outline
 * where the click will really put it.
 */
export function PlacementCues2D({ stage }: { stage: RefObject<HTMLElement | null> }) {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const cam = useStore(editor, (s) => s.camera);
  const placing = useStore(editor, (s) => s.placing);
  const workshop = useStore(editor, (s) => !!s.project.workshop);
  const circuit = project.circuits[active];
  const overlaps = useMemo(() => {
    if (!circuit || workshop) return [];
    const ids = overlappingParts(circuit, project);
    return circuit.parts.filter((part) => ids.has(part.id)).map((part) => ({ id: part.id, box: partBounds(part, project) }));
  }, [circuit, project, workshop]);

  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!placing || workshop) return;
    const move = (e: PointerEvent) => {
      const el = stage.current;
      if (!el || e.pointerType === "touch" || !(e.target as Element | null)?.closest?.(".canvas")) {
        setPointer(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setPointer({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      setPointer(null);
    };
  }, [placing, stage, workshop]);

  let landing: Box | null = null;
  let branchPath: string | null = null;
  let branchPoint: { x: number; y: number } | null = null;
  if (placing && pointer && !workshop) {
    const w = screenToWorld(cam, pointer.x, pointer.y);
    const spot = heldLanding(w.x / G, w.y / G);
    // `circuit` keeps this in step with the board the landing was measured on.
    if (spot?.nudged && circuit === activeCircuit()) landing = spot;
    if (spot?.branch) {
      const pin = placedPins({ id: "preview", kind: placing.kind, x: spot.x, y: spot.y, rot: spot.rotation, props: spot.props }, project)[0]!;
      const screen = (point: { x: number; y: number }) => ({ x: (point.x * G - cam.x) * cam.zoom, y: (point.y * G - cam.y) * cam.zoom });
      branchPath = roundedPath(wireBranchLeg(spot.branch, pin).map(screen), 6);
      branchPoint = screen(spot.branch.point);
    }
  }
  if (!overlaps.length && !landing) return null;
  return (
    <div className="cs-placement-cues" aria-hidden>
      {branchPath && branchPoint && <svg className="cs-branch-placement-preview" data-light-branch-preview=""><path d={branchPath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 4" /><circle cx={branchPoint.x} cy={branchPoint.y} r="4" fill="var(--accent)" /></svg>}
      {overlaps.map(({ id, box }) => {
        const r = screenRect(box, cam);
        return <div key={id} className="cs-overlap-cue forge-layout-left forge-layout-top forge-layout-width forge-layout-height" style={{ "--forge-layout-left": r.left, "--forge-layout-top": r.top, "--forge-layout-width": r.width, "--forge-layout-height": r.height } as CSSProperties} />;
      })}
      {landing && (() => {
        const r = screenRect(landing, cam);
        return <div className="cs-landing-cue forge-layout-left forge-layout-top forge-layout-width forge-layout-height" style={{ "--forge-layout-left": r.left, "--forge-layout-top": r.top, "--forge-layout-width": r.width, "--forge-layout-height": r.height } as CSSProperties} />;
      })()}
    </div>
  );
}
