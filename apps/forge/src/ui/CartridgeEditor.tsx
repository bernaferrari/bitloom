import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { columns, isPlayable, tracks } from "../game/pixelRun";
import type { Locale } from "../i18n";
import { I } from "./icons";
import "./cartridgeEditor.css";

const tools = ["@", "*", "#", "0", "1", "."] as const;
type Tile = (typeof tools)[number];
const storageKey = "forge:pixel-run:draft:1";
const copy = {
  en: [
    "Start",
    "Charge",
    "Block",
    "Gate 0",
    "Gate 1",
    "Erase",
    "Pick a piece, then tap a square. A flips the bit to pass matching gates.",
    "Place one start.",
    "Use 1–8 charges.",
    "Some charges can’t be collected in one run.",
    "Ready to play",
    "Play level",
    "Undo",
    "Reset",
    "Empty",
    "Draft unavailable. Keep this tab open.",
    "Saved here",
  ],
  pt: [
    "Início",
    "Carga",
    "Bloco",
    "Porta 0",
    "Porta 1",
    "Apagar",
    "Escolha uma peça e toque no tabuleiro. A inverte o bit para passar pelas portas do mesmo valor.",
    "Coloque um início.",
    "Use de 1 a 8 cargas.",
    "Não dá para coletar tudo em uma partida.",
    "Tudo pronto",
    "Jogar fase",
    "Desfazer",
    "Reiniciar",
    "Vazio",
    "Não foi possível salvar. Mantenha a aba aberta.",
    "Salvo aqui",
  ],
  hi: [
    "शुरुआत",
    "चार्ज",
    "ब्लॉक",
    "गेट 0",
    "गेट 1",
    "मिटाएँ",
    "एक टुकड़ा चुनें और खाने पर टैप करें। A से बिट बदलें और उसी मान के गेट से गुज़रें।",
    "एक शुरुआत रखें।",
    "1 से 8 चार्ज रखें।",
    "एक बार में सभी चार्ज लेना संभव नहीं है।",
    "खेल तैयार है",
    "खेलें",
    "पूर्ववत करें",
    "रीसेट",
    "खाली",
    "सेव नहीं हुआ। टैब खुला रखें।",
    "यहाँ सेव हुआ",
  ],
  fr: [
    "Départ",
    "Charge",
    "Bloc",
    "Porte 0",
    "Porte 1",
    "Effacer",
    "Choisis une pièce puis touche une case. A inverse le bit pour franchir les portes de même valeur.",
    "Place un seul départ.",
    "Utilise 1 à 8 charges.",
    "Impossible de tout ramasser en une partie.",
    "Prêt à jouer",
    "Jouer",
    "Annuler",
    "Réinitialiser",
    "Vide",
    "Échec de la sauvegarde. Garde cet onglet ouvert.",
    "Enregistré ici",
  ],
  "zh-CN": [
    "起点",
    "电荷",
    "障碍",
    "门 0",
    "门 1",
    "擦除",
    "选择部件，再点方格。按 A 翻转比特，穿过相同数值的门。",
    "放置一个起点。",
    "请放置 1 到 8 个电荷。",
    "无法在一局内收集全部电荷。",
    "可以开始了",
    "试玩",
    "撤销",
    "重置",
    "空格",
    "无法保存，请保持标签页打开。",
    "已在本机保存",
  ],
  "zh-TW": [
    "起點",
    "電荷",
    "障礙",
    "門 0",
    "門 1",
    "擦除",
    "選擇元件，再點方格。按 A 反轉位元，穿過相同數值的門。",
    "放置一個起點。",
    "請放置 1 到 8 個電荷。",
    "無法在一局內收集全部電荷。",
    "可以開始了",
    "試玩",
    "復原",
    "重設",
    "空格",
    "無法儲存，請勿關閉分頁。",
    "已儲存於本機",
  ],
} as const;

function TileIcon({ tile }: { tile: Tile }) {
  if (tile === "0" || tile === "1")
    return (
      <b aria-hidden="true" data-gate={tile}>
        {tile}
      </b>
    );
  if (tile === ".") return <I.x aria-hidden="true" size={16} />;
  return (
    <svg aria-hidden="true" viewBox="-8 -8 16 16" fill="currentColor">
      {tile === "@" ? (
        <path
          fillRule="evenodd"
          d="M-1 -7H2V-4H6V-2H7V4H5V6H2V4H-2V6H-5V4H-7V-2H-6V-4H-1Z M-5 -2H5V3H-5Z M-4 -1H-2V2H-4ZM2 -1H4V2H2Z"
        />
      ) : tile === "*" ? (
        <path d="M1 -7H6L2 -2H6L-3 7L-1 1H-6Z" />
      ) : (
        <path fillRule="evenodd" d="M-7 -7H7V7H-7Z M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z" />
      )}
    </svg>
  );
}

function readBoard(value: unknown) {
  return typeof value === "string" && /^[.@01#*]{45}$/.test(value) ? value : null;
}
function readDraft() {
  try {
    return readBoard(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

interface Props {
  initial?: string[];
  onPlay: (rows: string[]) => void;
  locale: Locale;
}
export function CartridgeEditor({ initial, onPlay, locale }: Props) {
  const source = readBoard(initial?.join(""));
  return <Designer key={source ?? "draft"} source={source} locale={locale} onPlay={onPlay} />;
}
function Designer({ source, locale, onPlay }: Omit<Props, "initial"> & { source: string | null }) {
  const labels = copy[locale];
  const [
    ,
    ,
    ,
    ,
    ,
    ,
    tip,
    startWarning,
    chargeWarning,
    pathWarning,
    ready,
    play,
    undo,
    reset,
    empty,
    noSave,
    saved,
  ] = labels;
  const base = source ?? tracks[0]!;
  const [board, setBoard] = useState(() => source ?? readDraft() ?? base);
  const [past, setPast] = useState<string[]>([]);
  const [tool, setTool] = useState<Tile>("*");
  const [save, setSave] = useState<boolean | null>(null);
  const [cursor, setCursor] = useState(0);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const rows = useMemo(() => board.match(/.{9}/g)!, [board]);
  const playable = useMemo(() => isPlayable(rows), [rows]);
  const charges = board.split("*").length - 1;
  const status = playable
    ? ready
    : board.split("@").length !== 2
      ? startWarning
      : !charges || charges > 8
        ? chargeWarning
        : pathWarning;
  function change(next: string, back = false) {
    if (next === board) return;
    setPast((previous) => (back ? previous.slice(0, -1) : [...previous.slice(-39), board]));
    setBoard(next);
    try {
      localStorage.setItem(storageKey, next);
      setSave(true);
    } catch {
      setSave(false);
    }
  }
  function paint(index: number, tile: Tile) {
    const next = tile === "@" ? board.replaceAll("@", ".") : board;
    change(
      next.slice(0, index) +
        (board[index] === tile && tile !== "@" ? "." : tile) +
        next.slice(index + 1),
    );
  }
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case "ArrowUp":
        next = index - columns;
        break;
      case "ArrowDown":
        next = index + columns;
        break;
      case "ArrowLeft":
        if (index % columns) next--;
        break;
      case "ArrowRight":
        if (index % columns !== columns - 1) next++;
        break;
      case "Home":
        next = index - (index % columns);
        break;
      case "End":
        next = index - (index % columns) + columns - 1;
        break;
      case "Backspace":
      case "Delete":
        paint(index, ".");
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    cells.current[next]?.focus();
  }
  return (
    <section data-cartridge-editor="" aria-label="Pixel Run">
      <p>{tip}</p>
      <div data-palette="" role="group" aria-label={tip}>
        {tools.map((tile, i) => (
          <button
            key={tile}
            type="button"
            data-paint={tile}
            aria-pressed={tool === tile}
            onClick={() => setTool(tile)}
          >
            <TileIcon tile={tile} />
            {labels[i]}
          </button>
        ))}
      </div>
      <div data-cartridge-map="" role="group" aria-label="Pixel Run">
        {Array.from(board, (ch, i) => {
          const tile = ch as Tile;
          const name = tile === "." ? empty : labels[tools.indexOf(tile)];
          const point = String.fromCharCode(65 + (i % columns)) + (Math.floor(i / columns) + 1);
          return (
            <button
              key={i}
              type="button"
              ref={(node) => {
                cells.current[i] = node;
              }}
              data-cell={i}
              data-tile={tile}
              aria-label={point + " " + name}
              tabIndex={cursor === i ? 0 : -1}
              onFocus={() => setCursor(i)}
              onClick={() => paint(i, tool)}
              onKeyDown={(e) => move(e, i)}
            >
              {tile === "." ? <span aria-hidden="true" /> : <TileIcon tile={tile} />}
            </button>
          );
        })}
      </div>
      <div data-verdict={playable} role="status">
        {playable ? <I.check /> : <I.x />}
        {status}
        <span>⚡ {charges}/8</span>
      </div>
      <div data-cartridge-actions="">
        <button
          type="button"
          onClick={() => change(past.at(-1)!, true)}
          disabled={!past.length}
          title={undo}
          aria-label={undo}
        >
          <I.undo />
        </button>
        <button type="button" onClick={() => change(base)} disabled={base === board}>
          <I.reset />
          {reset}
        </button>
        <button
          type="button"
          data-cartridge-play=""
          disabled={!playable}
          onClick={() => onPlay([...rows])}
        >
          <I.play />
          {play}
        </button>
      </div>
      {save !== null && <small>{save ? saved : noSave}</small>}
    </section>
  );
}
