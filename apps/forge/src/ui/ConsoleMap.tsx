import { buildCopy } from "./buildCopy";
import { useEffect, useRef, useState } from "react";
import { tx, type Locale } from "../i18n";
import { levelById } from "../game/levels";
import type { MachineChapter } from "../game/machineCampaign";
import { PixelStamp } from "./Finale";
import { I } from "./icons";
import { machineText } from "./machineText";
import { sfx } from "./sound";
import "./consoleMap.css";

export const mapCopy = {
  en: [
    "Look inside",
    "Your motherboard",
    "Choose a chip to see its circuits.",
    "Every circuit you finish lights a pin.",
  ],
  pt: [
    "Ver por dentro",
    "Sua placa-mãe",
    "Escolha um chip para ver os circuitos.",
    "Cada circuito que você montar acende um pino.",
  ],
  fr: [
    "Voir l’intérieur",
    "Ta carte mère",
    "Choisis une puce pour voir ses circuits.",
    "Chaque circuit terminé allume une broche.",
  ],
  hi: [
    "अंदर देखो",
    "तुम्हारा मदरबोर्ड",
    "सर्किट देखने के लिए चिप चुनो।",
    "हर सर्किट पूरा करने पर एक पिन जलता है।",
  ],
  "zh-CN": [
    "查看内部",
    "你的主板",
    "选择芯片查看电路。",
    "每完成一个电路就点亮一个引脚。",
  ],
  "zh-TW": [
    "查看內部",
    "你的主機板",
    "選擇晶片查看電路。",
    "每完成一個電路就點亮一個引腳。",
  ],
} as const;

// Package markings stay short enough to read on the smallest board.
// The localized chapter names are also available to keyboard and touch users.
const packages = [
  ["PWR", "M14 2 5 14h6l-1 8 9-13h-6z"],
  ["LOGIC", "M2 8h5m-5 8h5M7 4h5a8 8 0 0 1 0 16H7zM20 12h3"],
  ["MUX", "M2 6h5m-5 12h5M7 2l10 5v10L7 22zM17 12h5M12 20v3"],
  ["ADD", "M4 12h16M12 4v16"],
  ["ALU", "M3 3v18l18-6V9L3 3ZM3 7l5 5-5 5"],
  ["CLK", "M1 18h5V6h6v12h6V6h5"],
  ["RAM", "M3 4h18v16H3zM9 4v16M15 4v16M3 12h18"],
  ["I/O", "M3 9h6V3h6v6h6v6h-6v6H9v-6H3z"],
  [
    "CPU",
    "M4 4h16v16H4zM9 9h6v6H9zM9 1v3m6-3v3M9 20v3m6-3v3M1 9h3m-3 6h3m16-6h3m-3 6h3",
  ],
  ["ASM", "M3 6l6 6-6 6m9 0h9"],
  ["FAST", "M3 5l7 7-7 7m10-14 7 7-7 7"],
  ["RGB", "M3 4h18v13H3zM7 21h10m-5-4v4M3 12l6-5 6 6 3-3 3 3"],
  ["GPU", "M2 19 12 3l10 16zM12 3v12L2 19m10-4 10 4"],
] as const;
const num = (n: number) => String(n).padStart(2, "0");
interface Props {
  catalog: MachineChapter[];
  locale: Locale;
  fixed: boolean;
  solved: string[];
  selected: string;
  current: string;
  choose: (id: string) => void;
  close: () => void;
  guided: () => void;
}

function Traces() {
  return (
    <svg
      data-console-traces=""
      viewBox="0 0 800 550"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="vias" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.8" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="800" height="550" fill="url(#vias)" opacity=".45" />
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} transform={`translate(0 ${i * 118})`}>
          {Array.from({ length: 7 }, (_, n) => (
            <path
              key={n}
              d={`M${15 + n * 5} 20 v${46 - n * 2} l${52 - n * 3} ${52 - n * 3} H${300 - n * 6} l30 -30 H${480 + n * 5} l30 30 H${718 - n * 3} l${40 + n * 2} ${-40 - n * 2} V10`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          ))}
          {Array.from({ length: 3 }, (_, k) => (
            <g key={k} transform={`translate(${220 + k * 180} 0)`}>
              <path
                d="M-10 80v52l25 25h50 M-3 68v60l22 22h40 M4 70v56l18 18h30"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cy="94" r="6" fill="var(--brass)" />
              <circle cy="94" r="3" fill="var(--mask)" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function ConsoleMap({
  catalog,
  locale,
  fixed,
  solved,
  selected,
  current,
  choose,
  close,
  guided,
}: Props) {
  const t = machineText(locale);
  const words = mapCopy[locale];
  const [active, setActive] = useState(() =>
    catalog.findIndex((c) => c.levels.includes(selected)),
  );
  const list = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState<number>();
  const chapter = catalog[peek ?? active];
  useEffect(() => {
    if (active < 0) return;
    const item = list.current?.querySelectorAll("details")[active];
    if (item && list.current) list.current.scrollTop = item.offsetTop;
  }, [active]);
  function pick(i: number) {
    setActive(i);
    sfx("pick");
    if (window.matchMedia("(max-width: 940px)").matches)
      list.current?.scrollIntoView({ block: "nearest" });
  }
  return (
    <>
      <section data-unit="" data-map-unit="">
        <div data-stage-label="">
          <b>{words[1]}</b>
          <span>
            {solved.length + Number(fixed)} /{" "}
            {catalog.flatMap((c) => c.levels).length + 1}
          </span>
          <button type="button" onClick={close}>
            <I.arrowLeft /> {t.device}
          </button>
        </div>
        <div data-pcb="">
          <Traces />
          <div data-silkscreen="">
            LG–01 <span>LOGIGOOD</span> REV. 1
          </div>
          <div data-packages="">
            {catalog.map((c, i) => {
              const [mark, path] = packages[i]!;
              const done = c.levels.filter((id) => solved.includes(id)).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  data-package={c.id}
                  data-complete={done === c.levels.length}
                  data-next={c.levels.includes(current)}
                  aria-pressed={active === i}
                  aria-label={
                    num(i + 1) +
                    " · " +
                    c.title +
                    " · " +
                    done +
                    "/" +
                    c.levels.length
                  }
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setPeek(i);
                  }}
                  onPointerLeave={() => setPeek(undefined)}
                  onFocus={() => setPeek(i)}
                  onBlur={() => setPeek(undefined)}
                  onClick={() => pick(i)}
                >
                  <span data-legs="">
                    {c.levels.map((id) => (
                      <i key={id} data-lit={solved.includes(id)} />
                    ))}
                  </span>
                  <span data-package-face="">
                    <small>{num(i + 1)}</small>
                    {c.id === "graphics" || c.id === "display" ? (
                      <PixelStamp
                        id={c.id === "graphics" ? "render" : "checker"}
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d={path} />
                      </svg>
                    )}
                    <b>{mark}</b>
                    <span>
                      {done}/{c.levels.length}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div data-edge-connector="" />
        </div>
        <div data-map-caption="">
          <b>{chapter?.title ?? words[2]}</b>
          <span>{chapter?.goal ?? words[3]}</span>
        </div>
      </section>
      <section data-missions="">
        <div data-row="">
          <h1>{t.all}</h1>
          <button type="button" aria-label={t.close} onClick={close}>
            <I.x />
          </button>
        </div>
        <div data-row="">
          <button type="button" data-guided-entry="" onClick={guided}>
            <I.layers />
            {buildCopy(locale)[0]} · CPU <I.arrowRight />
          </button>
        </div>
        <div data-chapters="" ref={list}>
          <button
            type="button"
            data-current={current === "repair"}
            onClick={() => choose("repair")}
          >
            {t.first}
            {fixed ? <I.check /> : <I.chevron />}
          </button>
          {catalog.map((c, i) => (
            <details key={c.id} open={active === i}>
              <summary
                onClick={(e) => {
                  e.preventDefault();
                  setActive(active === i ? -1 : i);
                }}
              >
                {num(i + 1)} · {c.title}{" "}
                <span>
                  {c.levels.filter((id) => solved.includes(id)).length}/
                  {c.levels.length}
                </span>
              </summary>
              <p>{c.goal}</p>
              {c.levels.map((id) => (
                <button
                  type="button"
                  data-current={id === current}
                  key={id}
                  onClick={() => choose(id)}
                >
                  {tx(levelById(id)!.title, locale)}
                  {solved.includes(id) ? <I.check /> : <I.chevron />}
                </button>
              ))}
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
