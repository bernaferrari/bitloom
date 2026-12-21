import { editor, enterChip } from "../state/editor";
import { viewport } from "./place";
import { partBounds } from "../model/geometry";
import { G, type Part } from "../model/types";
// Switching to a layer should not disturb a carefully positioned viewport.
export function selectLayer(part: Part, additive = false) {
  const { selection, camera, project, view } = editor.get();
  const next = additive
    ? selection.includes(part.id)
      ? selection.filter((id) => id !== part.id)
      : [...selection, part.id]
    : [part.id];
  const { x, y, w, h } = partBounds(part, project);
  const zoom = !additive && camera.zoom < 0.65 ? 1.15 : camera.zoom;
  const width = viewport.w / zoom,
    height = viewport.h / zoom;
  const visible =
    x * G >= camera.x &&
    y * G >= camera.y &&
    (x + w) * G <= camera.x + width &&
    (y + h) * G <= camera.y + height;
  editor.set({
    selection: next,
    placing: null,
    quickAdd: null,
    tool: "select",
    ...((!visible || zoom !== camera.zoom) && view === "2d" && next.includes(part.id)
      ? {
          camera: {
            ...camera,
            zoom,
            x: (x + w / 2) * G - width / 2,
            y: (y + h / 2) * G - height / 2,
          },
        }
      : {}),
  });
}

export function followPin(part: Part, pin: string) {
  if (part.kind !== "chip") return selectLayer(part);
  enterChip(part.id);
  const { project, active } = editor.get();
  if (active !== part.props.circuit) return;
  const target = project.circuits[active]!.parts.find((p) => p.id === pin);
  if (!target) return;
  editor.set({ selection: [pin] });
  // Wait until the child camera has fitted before revealing a small source.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const s = editor.get();
      if (
        s.project === project &&
        s.active === active &&
        s.selection.length === 1 &&
        s.selection[0] === pin
      )
        selectLayer(target);
    }),
  );
}
