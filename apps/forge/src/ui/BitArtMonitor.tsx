import { useMemo, useState } from "react";
import type { Locale } from "../i18n";
import { artPlate, pixelRow } from "../game/bitArtCircuit";
import { readArt, saveArt } from "../game/bitArt";
import { fromDrawingCode, playDrawing, readShelf, saveShelf } from "../game/bitArtMaker";
import type { RunResult } from "../game/runner";
import { editor } from "../state/editor";
import { Tile } from "./BitArtTile";
import { I } from "./icons";
import { artCopy, probeCopy, studioCopy } from "./bitArtCopy";
import { machineText } from "./machineText";
import "./bitArtMonitor.css";

const tips: Record<Locale, string> = {
  en: "Tap a pixel to set the switches. Outlined pixels share those inputs.",
  pt: "Toque num pixel para ajustar os interruptores. Os pixels com contorno têm as mesmas entradas.",
  fr: "Choisis un pixel pour régler les interrupteurs. Les cases entourées ont les mêmes entrées.",
  hi: "स्विच बदलने के लिए किसी पिक्सेल को छुओ। किनारे वाले पिक्सेल के इनपुट एक जैसे हैं।",
  "zh-CN": "点选像素可设置开关。带边框的像素使用相同的输入。",
  "zh-TW": "點選像素可設定開關。帶邊框的像素使用相同的輸入。",
};

const unknown: Record<Locale, string> = {
  en: "Pink means unknown (X). Check the wire from the last gate to Y.",
  pt: "Os pixels rosa têm uma saída indefinida (X). Confira os fios ligados a Y.",
  fr: "La sortie des pixels roses est inconnue (X). Vérifie les fils reliés à Y.",
  hi: "गुलाबी पिक्सेल का आउटपुट अज्ञात है (X)। Y से जुड़े तार जाँचो।",
  "zh-CN": "粉色像素的输出未知 (X)。请检查 Y 的接线。",
  "zh-TW": "粉色像素的輸出未知 (X)。請檢查 Y 的接線。",
};
function backToPicture(code: string) {
  const drawing = fromDrawingCode(code);
  const shelf = readShelf();
  if (drawing) saveShelf(playDrawing(shelf, drawing));
  else {
    saveShelf({ ...shelf, playing: false });
    saveArt({ ...readArt(), index: Number(code.slice(8)) - 1 });
  }
  editor.set({ screen: "machine", machineMode: "art", placing: null, cartridge: undefined });
}

interface Props {
  id: string;
  code: string;
  result: RunResult;
  current: number[];
  setRow: (values: number[]) => void;
  locale: Locale;
}

// Render the editor simulator’s outputs, including missing connections, rather
// than replaying the puzzle. One truth-table row may control several pixels.
export function BitArtMonitor({ id, code, result, current, setRow, locale }: Props) {
  const plate = useMemo(() => artPlate(code)!, [code]);
  const [folded, setFolded] = useState(false);
  const t = machineText(locale);
  const w = studioCopy[locale];
  const rows = plate.target.map((_, i) => pixelRow(plate, i));
  const index = current.reduce((n, bit) => n * 2 + bit, 0);
  const live = rows.map((row) => row === index);
  const pixels = rows.map((row) => result.cases[row]?.got.Y ?? "X");
  const matched = pixels.reduce<number>((sum, v, i) => sum + Number(v === plate.target[i]), 0);
  const mismatch = pixels.findIndex((value, i) => rows[i] !== index && value !== plate.target[i]);
  function picture(name: string, bits: (number | "X")[]) {
    return (
      <button
        type="button"
        aria-label={name}
        onClick={(e) => {
          let pixel = rows.indexOf(index);
          if (e.detail === 0) {
            const unique = [...new Set(rows)].sort((a, b) => a - b);
            pixel = rows.indexOf(unique[(unique.indexOf(index) + 1) % unique.length]!);
          } else {
            const box = e.currentTarget.querySelector("svg")!.getBoundingClientRect();
            const x = Math.floor((8 * (e.clientX - box.left)) / box.width),
              y = Math.floor((8 * (e.clientY - box.top)) / box.height);
            if (x < 0 || x > 7 || y < 0 || y > 7) return;
            pixel = y * 8 + x;
          }
          setRow(plate.layers.map((layer) => layer[pixel]!));
        }}
      >
        {name}
        <Tile bits={bits} active={live} />
      </button>
    );
  }
  return (
    <div data-art-monitor="">
      <header>
        <button type="button" id={id} onClick={() => backToPicture(code)}>
          <I.arrowLeft />
          Bit Art
        </button>
        <span role="status" aria-label={w[11] + " " + matched + "/64"}>
          {result.pass ? "✓ " : ""}
          {matched}/64
        </span>
        <button
          type="button"
          data-art-fold=""
          aria-expanded={!folded}
          aria-label={folded ? t.inspect : t.close}
          onClick={() => setFolded(!folded)}
        >
          {folded ? <I.plus /> : <I.minus />}
        </button>
      </header>
      {!folded && (
        <>
          <div data-art-screen="">
            {picture(w[2], pixels)}
            {picture(artCopy[locale][0], plate.target)}
            <span>
              {current.map((bit, i) => String.fromCharCode(65 + i) + "=" + bit).join(" ")} → Y=
              {result.cases[index]?.got.Y ?? "X"}
            </span>
          </div>
          <p data-unknown={pixels.includes("X")}>
            {pixels.includes("X") ? unknown[locale] : tips[locale]}
          </p>
          {mismatch >= 0 && !pixels.includes("X") && (
            <button type="button" onClick={() => setRow(plate.layers.map(layer => layer[mismatch]!))}>
              <I.route size={15} /> {probeCopy[locale][0]}
            </button>
          )}
        </>
      )}
    </div>
  );
}
