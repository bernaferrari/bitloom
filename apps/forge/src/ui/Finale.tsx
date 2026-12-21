import { memo, type CSSProperties } from "react";
import type { Locale } from "../i18n";
import { levelById } from "../game/levels";
import { SIDE, targetOf } from "../game/pixelImage";
import { COLORS, SCREEN_RGB } from "../game/gpuLevels";
import { I } from "./icons";
import "./finale.css";

const words = {
  en: [
    "Final build",
    "See how your GPU draws this scene",
    "Toggle layers",
    "Sky",
    "Sun",
    "Pyramid",
    "Preview",
  ],
  pt: [
    "Projeto final",
    "Veja como sua GPU desenha esta cena",
    "Camadas",
    "Céu",
    "Sol",
    "Pirâmide",
    "Prévia",
  ],
  fr: [
    "Projet final",
    "Découvre comment ton GPU dessine cette scène",
    "Calques",
    "Ciel",
    "Soleil",
    "Pyramide",
    "Aperçu",
  ],
  hi: [
    "आखिरी प्रोजेक्ट",
    "देखो तुम्हारा GPU यह चित्र कैसे बनाता है",
    "परतें",
    "आसमान",
    "सूरज",
    "पिरामिड",
    "झलक",
  ],
  "zh-CN": [
    "最终作品",
    "看看你的 GPU 如何画出这个场景",
    "切换图层",
    "天空",
    "太阳",
    "金字塔",
    "预览",
  ],
  "zh-TW": [
    "最終作品",
    "看看你的 GPU 如何畫出這個場景",
    "切換圖層",
    "天空",
    "太陽",
    "金字塔",
    "預覽",
  ],
} as const;
export const previewLabel = (locale: Locale) => words[locale][6];

export const PixelStamp = memo(function PixelStamp({ id }: { id: "checker" | "render" }) {
  const level = levelById(id)!;
  const palette = level.frame?.palette ?? level.picture!.palette;
  // Merge pixels of each colour so small stamps stay cheap to mount.
  const paths = palette.map(() => "");
  targetOf(level).forEach((v, i) => {
    paths[v] += "M" + (i % SIDE) + " " + Math.floor(i / SIDE) + "h1v1h-1Z";
  });
  return (
    <svg data-pixel-stamp="" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      {paths.map((d, i) => d && <path key={i} fill={palette[i]} d={d} />)}
    </svg>
  );
});

export function Destination({ locale, open }: { locale: Locale; open: () => void }) {
  const t = words[locale];
  return (
    <button type="button" data-destination="" onClick={open}>
      <PixelStamp id="render" />
      <span>
        <small>{t[0]}</small>
        {t[1]}
      </span>
      <I.chevron size={17} />
    </button>
  );
}
export function SceneLayers({
  locale,
  mask,
  change,
}: {
  locale: Locale;
  mask: number;
  change: (n: number) => void;
}) {
  const t = words[locale];
  return (
    <div data-scene-layers="" role="group" aria-label={t[2]}>
      <span>{t[2]}</span>
      {[COLORS.sky, COLORS.sun, COLORS.pyramid].map((v, i) => (
        <button
          type="button"
          key={v}
          aria-pressed={!!(mask & (1 << i))}
          onClick={() => change(mask ^ (1 << i))}
        >
          <i style={{ "--layer-color": SCREEN_RGB[v] } as CSSProperties} />
          {t[3 + i]}
        </button>
      ))}
    </div>
  );
}
