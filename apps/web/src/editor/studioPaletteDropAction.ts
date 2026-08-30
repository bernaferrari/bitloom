import { componentCopy } from "../lib/componentCopy";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { paletteDropWorldPoint, type PaletteDropClientPoint } from "./paletteDropPlacement";

type DropRenderer = Parameters<typeof paletteDropWorldPoint>[0];
type DropCanvas = Pick<HTMLCanvasElement, "focus" | "getBoundingClientRect">;

export type StudioPaletteDropPorts = Readonly<{
  renderer: () => DropRenderer | null;
  canvas: () => DropCanvas | null;
  activeLayerId: () => string;
  locale: () => LocaleId;
  placePart: (typeId: string, position: { x: number; y: number }, layerId: string) => string | null;
  choosePlaceType: (typeId: string) => void;
  selectPart: (id: string) => void;
  returnToSelect: () => void;
  revealProperties: () => void;
  markBoardPopulated: () => void;
  setStatus: (status: string) => void;
  trackPlace: (typeId: string) => void;
  refresh: () => void;
}>;

/** Complete one palette-to-canvas drop and leave the placed part ready to edit. */
export function createStudioPaletteDropAction(ports: StudioPaletteDropPorts) {
  return (typeId: string, point: PaletteDropClientPoint): boolean => {
    const renderer = ports.renderer();
    const canvas = ports.canvas();
    if (!renderer || !canvas) return false;
    const world = paletteDropWorldPoint(renderer, canvas.getBoundingClientRect(), point);
    if (!world) return false;
    const id = ports.placePart(typeId, world, ports.activeLayerId());
    if (!id) return false;

    ports.choosePlaceType(typeId);
    ports.selectPart(id);
    ports.returnToSelect();
    ports.markBoardPopulated();
    ports.revealProperties();
    ports.setStatus(
      t("status.paletteDropPlaced", ports.locale()).replace(
        "{name}",
        componentCopy(typeId, ports.locale(), { name: typeId.replace(/^C-/, "") }).name,
      ),
    );
    ports.trackPlace(typeId);
    ports.refresh();
    queueMicrotask(() => canvas.focus({ preventScroll: true }));
    return true;
  };
}
