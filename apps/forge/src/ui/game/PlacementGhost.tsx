import { useEffect, useState, type RefObject } from "react";
import { screenToWorld } from "../../canvas/Canvas2D";
import { G } from "../../model/types";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { PartPreview } from "../PartPreview";
import { CAT_HUE } from "./Hotbar";
import { LIBRARY } from "../../model/library";
import { ghostRect, hotbarStore } from "./placing";

/** The held part, snapped to the grid under the cursor — what you see is exactly what a click drops. */
export function PlacementGhost({ stage }: { stage: RefObject<HTMLElement | null> }) {
  const placing = useStore(editor, (s) => s.placing);
  const cam = useStore(editor, (s) => s.camera);
  const project = useStore(editor, (s) => s.project);
  const stamp = useStore(hotbarStore, (s) => s.stamp);
  const [pt, setPt] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!placing) return;
    const onMove = (e: PointerEvent) => {
      const el = stage.current;
      if (!el) return;
      // only over the canvas itself — not while hovering the hotbar or a panel
      const over = (e.target as Element | null)?.closest?.(".canvas");
      if (!over || e.pointerType === "touch") {
        setPt(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setPt({ x: e.clientX - r.left, y: e.clientY - r.top });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [placing, stage]);

  if (!placing || !pt) return null;
  const w = screenToWorld(cam, pt.x, pt.y);
  const r = ghostRect(placing.kind, placing.chip, placing.rot, w.x / G, w.y / G);
  const z = cam.zoom;
  const left = (r.x * G - cam.x) * z;
  const top = (r.y * G - cam.y) * z;
  const chip = placing.chip ? project.circuits[placing.chip] : undefined;
  const hue = chip?.color ?? CAT_HUE[LIBRARY[placing.kind]?.category ?? "io"] ?? "#8b7bff";
  const pad = 6 * z;
  return (
    <div
      className="gm-ghost"
      aria-hidden
      style={{ left, top, width: r.w * G * z, height: r.h * G * z, ["--hue" as string]: hue }}
    >
      <div
        key={stamp}
        className="gm-ghost-art"
        style={{
          width: r.gw * G * z + pad * 2,
          height: r.gh * G * z + pad * 2,
          transform: `translate(-50%, -50%) rotate(${placing.rot * 90}deg)`,
        }}
      >
        <PartPreview kind={placing.kind} chip={chip} />
      </div>
    </div>
  );
}
