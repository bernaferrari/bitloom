import { memo } from "react";
import { G, type Circuit, type Part } from "../model/types";
import { LIBRARY, chipGeom } from "../model/library";
import { PartBody } from "../render/PartBody";
import { levelById } from "../game/levels";
import { unlockedParts, useResearchVersion } from "../game/research";
import { editor } from "../state/editor";
import { useStore } from "../state/store";

export const PartPreview = memo(function PartPreview({ kind, chip, className }: { kind: string; chip?: Circuit; className?: string }) {
  const def = LIBRARY[kind];
  const props = def ? { ...def.defaults } : { circuit: chip?.id ?? "" };
  const g = chip ? chipGeom(chip) : def ? def.geom(props) : { w: 4, h: 2, pins: [] };
  const part: Part = { id: "preview", kind, x: 0, y: 0, rot: 0, props };
  const pad = 6;
  const W = g.w * G;
  const H = g.h * G;
  return (
    <svg className={className} viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`} preserveAspectRatio="xMidYMid meet">
      {g.pins.map((p) => {
        const x = p.side === "l" ? 0 : p.side === "r" ? W : p.at * G;
        const y = p.side === "t" ? 0 : p.side === "b" ? H : p.at * G;
        const dx = p.side === "l" ? -5 : p.side === "r" ? 5 : 0;
        const dy = p.side === "t" ? -5 : p.side === "b" ? 5 : 0;
        return <line key={p.id} x1={x} y1={y} x2={x + dx} y2={y + dy} stroke="var(--pin-out)" strokeWidth={1.2} />;
      })}
      <PartBody
        part={part}
        props={props}
        w={g.w}
        h={g.h}
        pins={g.pins}
        sig={{}}
        sigKey=""
        locale={editor.get().locale}
        input={kind === "switch" ? 1 : 0}
        preview
        chip={chip ? { name: chip.name, color: chip.color ?? "#7c8cff", glyph: chip.glyph } : undefined}
      />
    </svg>
  );
});

export interface Available {
  kind: string;
  chip?: Circuit;
}

/** Parts the player can place right now (levels restrict the palette). */
export function useAvailable(): Available[] {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  useResearchVersion();
  const level = levelById(project.levelId);
  const chips = Object.values(project.circuits).filter((c) => c.isChip && c.id !== active && !dependsOn(project.circuits, c.id, active));
  const prims = level ? level.allowed : project.workshop ? [...unlockedParts()].filter((k) => LIBRARY[k]) : Object.keys(LIBRARY);
  return [...prims.map((kind) => ({ kind })), ...chips.map((chip) => ({ kind: "chip", chip }))];
}

/** True when circuit `id` (transitively) contains `target` — placing it would recurse. */
function dependsOn(circuits: Record<string, Circuit>, id: string, target: string, seen = new Set<string>()): boolean {
  if (id === target) return true;
  if (seen.has(id)) return false;
  seen.add(id);
  const c = circuits[id];
  if (!c) return false;
  return c.parts.some((p) => p.kind === "chip" && dependsOn(circuits, String(p.props.circuit), target, seen));
}
