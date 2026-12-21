import { useMemo, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { routeTargets, shortestRoute, startRun, tracks, type Run } from "../game/pixelRun";
import { machineText } from "./machineText";
import { I } from "./icons";
import "./runCoach.css";

const copy = {
  en: ["Fewest moves", "Hint", "Try", "Undo a move", "Perfect route", "Restart", "Board"],
  pt: [
    "Mínimo de jogadas",
    "Dica",
    "Tente",
    "Desfaça uma jogada",
    "Rota perfeita",
    "Reiniciar",
    "Fase",
  ],
  fr: [
    "Minimum de coups",
    "Indice",
    "Essaie",
    "Annule un coup",
    "Trajet parfait",
    "Recommencer",
    "Niveau",
  ],
  hi: ["न्यूनतम चालें", "संकेत", "आज़माओ", "एक चाल वापस लो", "सबसे छोटा रास्ता", "फिर शुरू करो", "स्तर"],
  "zh-CN": ["最少步数", "提示", "试试", "撤销一步", "最佳路线", "重新开始", "关卡"],
  "zh-TW": ["最少步數", "提示", "試試", "復原一步", "最佳路線", "重新開始", "關卡"],
} as const;
const caps: Record<string, string> = { up: "↑", down: "↓", right: "→", left: "←", a: "A" };
export function MiniMap({ cells }: { cells: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 54 30">
      {Array.from(cells, (cell, i) =>
        cell === "." ? null : (
          <rect
            key={i}
            x={(i % 9) * 6 + 0.5}
            y={Math.floor(i / 9) * 6 + 0.5}
            width="5"
            height="5"
            rx={cell === "*" ? 2.5 : 0.7}
            fill={
              cell === "#"
                ? "#60728c"
                : cell === "*"
                  ? "#ffce65"
                  : cell === "@"
                    ? "#60ffd5"
                    : "#ff8aba"
            }
          />
        ),
      )}
    </svg>
  );
}
export function RunCoach({
  run,
  locale,
  custom,
  scores,
  choose,
}: {
  run: Run;
  locale: Locale;
  custom?: readonly string[];
  scores: number[];
  choose: (board: number) => void;
}) {
  const [minimum, hint, tryKey, undo, perfect, restart, board] = copy[locale];
  const chooser = useRef<HTMLDetailsElement>(null);
  const maps = useMemo(() => (custom ? [custom.join("")] : tracks), [custom]);
  const par = useMemo(
    () => (maps === tracks ? routeTargets() : [shortestRoute(startRun(0, maps), maps)?.length]),
    [maps],
  );
  const [advice, setAdvice] = useState<{ run: Run; text: string }>();
  const won = !run.bolts.length;
  function reveal() {
    const key = shortestRoute(run, maps)?.[0];
    setAdvice({ run, text: key ? tryKey + " " + caps[key] : "B · " + undo });
  }
  const best = scores[run.board];
  return (
    <div data-coach="">
      {!custom && (
        <details data-board-picker="" ref={chooser}>
          <summary>
            <MiniMap cells={maps[run.board]!} />
            {board} {run.board + 1}
            <I.chevronDown />
          </summary>
          <div data-tracks="">
            {maps.map((cells, i) => {
              const score = scores[i];
              const stamp = !score ? "" : score === par[i] ? "★" : "✓";
              const label =
                board +
                " " +
                (i + 1) +
                (score ? " · " + machineText(locale).best + " " + score : "");
              return (
                <button
                  type="button"
                  key={cells}
                  title={label}
                  aria-label={label}
                  aria-pressed={run.board === i}
                  onClick={() => {
                    if (i !== run.board) choose(i);
                    if (chooser.current) {
                      chooser.current.open = false;
                      chooser.current.querySelector("summary")?.focus({ preventScroll: true });
                    }
                  }}
                >
                  <MiniMap cells={cells} />
                  <span>
                    {i + 1} <b>{stamp}</b>
                  </span>
                </button>
              );
            })}
          </div>
        </details>
      )}
      <div data-coaching="">
        <span>
          {won && run.moves === par[run.board] ? "★ " + perfect : minimum + " " + par[run.board]}
          {best ? " · " + machineText(locale).best + " " + best : ""}
        </span>
        {!won && (
          <button type="button" onClick={reveal} aria-live="polite">
            {advice?.run === run ? advice.text : hint}
          </button>
        )}
        <button
          type="button"
          aria-label={restart}
          title={restart}
          onClick={() => choose(run.board)}
        >
          <I.reset />
        </button>
      </div>
    </div>
  );
}
