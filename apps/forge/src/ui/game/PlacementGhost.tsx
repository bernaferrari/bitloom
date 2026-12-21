import { layoutLength } from "../../layoutStyle";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useState, type RefObject } from "react";
import { screenToWorld } from "../../canvas/Canvas2D";
import { G } from "../../model/types";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { PartPreview } from "../PartPreview";
import { CAT_HUE } from "./Hotbar";
import { LIBRARY } from "../../model/library";
import { ghostRect, hotbarStore } from "./placing";
import { heldLanding } from "../../canvas/place";

/**
 * The held part, snapped to the grid under the cursor and nudged clear of other parts exactly as a
 * click (or Enter) would drop it: what you see is what lands.
 */
export function PlacementGhost({ stage }: { stage: RefObject<HTMLElement | null> }) {
  const placing = useStore(editor, (s) => s.placing);
  const cam = useStore(editor, (s) => s.camera);
  const project = useStore(editor, (s) => s.project);
  const stamp = useStore(hotbarStore, (s) => s.stamp);
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!placing) {setPt(null);return;}
    const onMove = (e: PointerEvent) => {
      const el = stage.current;
      if (!el) return;
      // only over the canvas itself — not while hovering the hotbar or a panel
      const target=e.target as Element|null;
      const over = e.pointerType==="touch"
        ? target?.closest?.("[data-touch-carrying]") && document.elementFromPoint(e.clientX,e.clientY)?.closest("svg.canvas")
        : target?.closest?.(".canvas");
      if (!over) {
        setPt(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setPt({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    const clear = () => setPt(null);
    const leave = (event: PointerEvent) => {
      if (!(event.relatedTarget as Element | null)?.closest?.(".canvas")) clear();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", clear);
    };
  }, [placing, stage]);

  const w = pt ? screenToWorld(cam, pt.x, pt.y) : null;
  const gx = w ? w.x / G : 0;
  const gy = w ? w.y / G : 0;
  // The free-spot search reads every part: run it only when the snapped spot (or the board) changes.
  const raw = placing && w ? { ...ghostRect(placing.kind, placing.chip, placing.rot, gx, gy), rotation: placing.rot, props: {} } : null;
  const r = useMemo(
    () => (raw && placing && !project.workshop ? (heldLanding(gx, gy) ?? raw) : raw),
    [raw?.x, raw?.y, gx, gy, placing, project],
  );
  if (!placing || !pt || !r) return null;
  const rotation = r.rotation;
  const z = cam.zoom;
  const left = (r.x * G - cam.x) * z;
  const top = (r.y * G - cam.y) * z;
  const chip = placing.chip ? project.circuits[placing.chip] : undefined;
  const hue = chip?.color ?? CAT_HUE[LIBRARY[placing.kind]?.category ?? "io"] ?? "var(--forge-hue-gates)";
  const pad = 6 * z;
  return (
    <div
      className={`gm-ghost${(true) && (left) != null ? " forge-layout-left" : ''}${(true) && (top) != null ? " forge-layout-top" : ''}${(true) && (r.w * G * z) != null ? " forge-layout-width" : ''}${(true) && (r.h * G * z) != null ? " forge-layout-height" : ''}`}
      aria-hidden
      style={({ "--forge-layout-left": layoutLength(left), "--forge-layout-top": layoutLength(top), "--forge-layout-width": layoutLength(r.w * G * z), "--forge-layout-height": layoutLength(r.h * G * z), "--hue": hue } as CSSProperties)}
    >
      <div
        key={stamp}
        className={`gm-ghost-art${(true) && (r.gw * G * z + pad * 2) != null ? " forge-layout-width" : ''}${(true) && (r.gh * G * z + pad * 2) != null ? " forge-layout-height" : ''}${(true) && (`translate(-50%, -50%) rotate(${rotation * 90}deg)`) != null ? " forge-layout-transform" : ''}`}
        style={({ "--forge-layout-width": layoutLength(r.gw * G * z + pad * 2), "--forge-layout-height": layoutLength(r.gh * G * z + pad * 2), "--forge-layout-transform": `translate(-50%, -50%) rotate(${rotation * 90}deg)` } as CSSProperties)}
      >
        <PartPreview kind={placing.kind} chip={chip} properties={r.props} />
      </div>
    </div>
  );
}
