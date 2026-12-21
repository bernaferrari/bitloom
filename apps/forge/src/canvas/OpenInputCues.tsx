import { memo } from "react";
import { tx, type Locale } from "../i18n";
import { G } from "../model/types";
import type { Scene } from "./scene";

const separate = {
  en: "Move apart to wire",
  pt: "Afaste para ligar",
  hi: "जोड़ने के लिए अलग करें",
  fr: "Écartez pour relier",
  "zh-TW": "移開後再接線",
  "zh-CN": "移开后再接线",
};

/** Touching pads have no electrical meaning. Keep the cue attached to the actual open input. */
export const OpenInputCues = memo(function OpenInputCues({ scene, zoom, locale }: {
  scene: Scene;
  zoom: number;
  locale: Locale;
}) {
  const key = (p: { x: number; y: number }) => p.x + ":" + p.y;
  const outputs = new Map(scene.pins.filter((p) => p.spec.dir === "out").map((p) => [key(p.pos), p]));
  const open = scene.pins.filter((p) => p.spec.dir === "in" && p.spec.pull == null && !scene.connectedIn.has(p.key));
  const overlap = open.find((p) => outputs.has(key(p.pos)));
  const text = tx(separate, locale);
  const width = Math.max(110, text.length * 7 + 16);
  return (
    <g pointerEvents="none">
      {open.map((pin) => {
        const output = outputs.get(key(pin.pos));
        const lift = output ? 22 + (pin.pos.y - Math.min(scene.partById.get(pin.part)!.y0, scene.partById.get(output.part)!.y0)) * G * zoom : 0;
        return (
          <g key={pin.key} data-open-input={pin.key} transform={`translate(${pin.pos.x * G} ${pin.pos.y * G}) scale(${1 / zoom})`}>
            {output ? (
              <g data-overlap={output.key} role="img" aria-label={text}>
                <circle r={8} fill="var(--panel)" stroke="var(--sig-x)" strokeWidth={2} />
                <path d="M0 -4V0 M0 3v.3" stroke="var(--sig-x-text)" strokeWidth={2} strokeLinecap="round" />
                {pin === overlap && <>
                  <path d={`M0 -8 V${12 - lift}`} stroke="var(--sig-x)" strokeDasharray="3 2" />
                  <rect x={-width / 2} y={-lift - 12} width={width} height={24} rx={6} fill="var(--panel)" stroke="var(--sig-x)" />
                  <text y={-lift} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600} fill="var(--text)">{text}</text>
                </>}
              </g>
            ) : <circle r={8} stroke="var(--accent)" strokeWidth={1.5} strokeDasharray="3 2" fill="none" />}
          </g>
        );
      })}
    </g>
  );
});
