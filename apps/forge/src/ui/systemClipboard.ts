import { G } from "../model/types";
import { revealSelection, viewport } from "../canvas/place";
import { decodeClipboard, encodeClipboard } from "../state/clipboard";
import { readProject } from "../state/share";
import { clipboardContents, copySelection, deleteSelection, editor, paste, pasteFrom, toast, type PastePlacement } from "../state/editor";
import { tr } from "./useT";

/* The system clipboard: copy in one tab or window, paste in another (keyboard and board menu share this). */

/** Like Figma: a paste lands next to the original while that is on screen, otherwise in the middle of the view. */
const intoView: PastePlacement = (b) => {
  const cam = editor.get().camera;
  const view = { x0: cam.x / G, y0: cam.y / G, x1: (cam.x + viewport.w / cam.zoom) / G, y1: (cam.y + viewport.h / cam.zoom) / G };
  if (b.x1 > view.x0 && b.x0 < view.x1 && b.y1 > view.y0 && b.y0 < view.y1) return { dx: 0, dy: 0 };
  return { dx: Math.round((view.x0 + view.x1 - b.x0 - b.x1) / 2), dy: Math.round((view.y0 + view.y1 - b.y0 - b.y1) / 2) };
};

/** The text this window last put on the system clipboard: reading it back means "our own copy". */
let lastWritten = "";

/** Mirror this window's copy onto the system clipboard, so another tab or Forge window can paste it. */
function shareCopy() {
  const clip = clipboardContents();
  if (!clip) return;
  const text = encodeClipboard(clip, editor.get().locale);
  lastWritten = text;
  navigator.clipboard?.writeText(text).catch(() => {
    /* No permission: this window's own copy still works. */
  });
}

/** Paste from the system clipboard when it holds a Forge copy from elsewhere, else this window's copy. */
export function pasteText(text: string | null | undefined) {
  const outside = text && text !== lastWritten ? decodeClipboard(text, readProject) : null;
  const done = outside ? pasteFrom(outside, 2, intoView) : paste(2, intoView);
  if (done) revealSelection();
  return done;
}


/** Copy the selection here and onto the system clipboard. Returns how many things were copied. */
export function copyToClipboard() {
  const n = copySelection();
  if (n) {
    shareCopy();
    toast(tr("toast.copied", { n }));
  }
  return n;
}

/** Copy, then delete what was copied. */
export function cutToClipboard() {
  if (!copySelection()) return false;
  shareCopy();
  deleteSelection();
  return true;
}

/** Paste from the board menu: read the system clipboard when the browser allows, else this window's copy. */
export async function pasteFromSystem() {
  let text: string | null = null;
  try {
    text = (await navigator.clipboard?.readText?.()) ?? null;
  } catch {
    /* No permission: this window's own copy still works. */
  }
  return pasteText(text);
}
