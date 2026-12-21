import { useLayoutEffect, useRef } from "react";
import { tx } from "../i18n";
import { G } from "../model/types";
import { editor, requestFit } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "../ui/icons";
import { useT } from "../ui/useT";
import { canvasControlBox, observeCanvasControls } from "./canvasOcclusion";
import { fitViewport, lessonFitInsets } from "./fitViewport";
import type { PartInfo } from "./scene";
import "./lessonZoom.css";

export function isBitFan(kind: string) {
  return kind === "split" || kind === "merge" || kind === "decoder";
}

export function busLessonInsets(host: Element) {
  const width = host.clientWidth,
    height = host.clientHeight;
  const card = canvasControlBox(host, ".lv-card");
  const insets = lessonFitInsets(width, height, card, canvasControlBox(host, ".gm-hotbar-wrap"));
  const top = card && insets.left <= card.x + card.w ? card.y + card.h + 6 : (card?.y ?? 72);
  // Short phones have more room beside a tall bank of outputs than above it.
  // Give the controls their own side column instead of hiding the first row.
  const compact = width < 600 && height - insets.bottom - top < 240;
  if (compact) {
    insets.right += 88;
    insets.top = Math.max(insets.top, top + 4);
  } else {
    insets.top = Math.max(insets.top, top + 52);
  }
  return { insets, top, compact };
}

interface Props {
  focus?: PartInfo;
  zoom: number;
  min: number;
  max: number;
  onZoom: (x: number, y: number, factor: number) => void;
}

/** The lesson header has no zoom controls. Give bus lessons a visible route into and out of pin detail. */
export function LessonZoom({ focus, zoom, min, max, onZoom }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const fit = tx(
    { en: "Fit", pt: "Ajustar", fr: "Cadrer", hi: "फ़िट", "zh-CN": "适应", "zh-TW": "符合" },
    locale,
  );
  const pins = tx(
    {
      en: "Zoom to pins",
      pt: "Ampliar pinos",
      fr: "Agrandir les broches",
      hi: "पिन बड़े करें",
      "zh-CN": "放大引脚",
      "zh-TW": "放大接腳",
    },
    locale,
  );
  useLayoutEffect(() => {
    const strip = ref.current!,
      host = strip.parentElement!;
    const position = () => {
      const { top, compact } = busLessonInsets(host);
      strip.style.top = `${top}px`;
      strip.toggleAttribute("data-compact", compact);
    };
    position();
    return observeCanvasControls(host, position);
  }, []);

  function zoomBy(factor: number) {
    const host = ref.current!.parentElement!;
    const { insets } = busLessonInsets(host);
    onZoom(
      (host.clientWidth + insets.left - insets.right) / 2,
      (host.clientHeight + insets.top - insets.bottom) / 2,
      factor,
    );
  }

  function showPins() {
    if (!focus) return;
    const host = ref.current!.parentElement!;
    const { insets } = busLessonInsets(host);
    const { x0, y0, x1, y1 } = focus;
    const camera = fitViewport(
      { x0: x0 * G, y0: y0 * G, x1: x1 * G, y1: y1 * G },
      host.clientWidth,
      host.clientHeight,
      insets,
      { maxZoom: 2.6, fill: 0.95 },
    );
    editor.set({ camera });
  }

  return (
    <div ref={ref} data-lesson-zoom="">
      {focus && (
        <button type="button" data-focus-pins="" onClick={showPins}>
          <I.search size={15} />
          {pins}
        </button>
      )}
      <button
        type="button"
        disabled={zoom <= min}
        title={t("tool.zoomOut") + "  −"}
        aria-keyshortcuts="-"
        aria-label={t("tool.zoomOut")}
        onClick={() => zoomBy(1 / 1.25)}
      >
        <I.minus size={17} />
      </button>
      <span>{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        disabled={zoom >= max}
        title={t("tool.zoomIn") + "  +"}
        aria-keyshortcuts="+ ="
        aria-label={t("tool.zoomIn")}
        onClick={() => zoomBy(1.25)}
      >
        <I.plus size={17} />
      </button>
      <button
        type="button"
        title={t("gm.fit") + "  ⇧1"}
        aria-keyshortcuts="Shift+1"
        onClick={requestFit}
      >
        <I.fit size={15} />
        {fit}
      </button>
    </div>
  );
}
