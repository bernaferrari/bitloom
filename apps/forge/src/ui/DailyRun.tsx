import { useEffect, useMemo, useState } from "react";
import { dailyBoard, recentBoards, utcDay, type DailyBoard } from "../game/dailyRun";
import type { Locale } from "../i18n";
import { readCpuRecord } from "../state/cpuWins";
import { MiniMap } from "./RunCoach";
import { I } from "./icons";
import { machineText } from "./machineText";
import "./dailyRun.css";

const copy = {
  en: ["Daily run", "Last 7 days", "Moves", "instructions"],
  pt: ["Desafio diário", "Últimos 7 dias", "Jogadas", "instruções"],
  fr: ["Défi du jour", "7 derniers jours", "Coups", "instructions"],
  hi: ["रोज़ की चुनौती", "पिछले 7 दिन", "चालें", "निर्देश"],
  "zh-CN": ["每日挑战", "最近 7 天", "步数", "条指令"],
  "zh-TW": ["每日挑戰", "最近 7 天", "步數", "道指令"],
} as const;

const key = "logigood:daily-run:v1";
function readBests() {
  const best: Record<number, number> = {};
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const [day, n] of Object.entries(data)) {
      if (/^\d{1,7}$/.test(day) && typeof n === "number" && Number.isSafeInteger(n) && n > 0)
        best[Number(day)] = n;
    }
  } catch {
    /* Play locally even with a damaged score file. */
  }
  return best;
}
function date(day: number, locale: Locale) {
  return new Date(day * 86400000).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
export function DailyRun({
  locale,
  code,
  open,
  moves,
}: {
  locale: Locale;
  code?: string;
  open: (s: string) => void;
  moves?: number;
}) {
  const [today, setToday] = useState(utcDay);
  // Refresh the launcher at UTC midnight without replacing a live board.
  useEffect(() => {
    if (code) return;
    const check = () => setToday(utcDay());
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [code]);
  const boards = useMemo(() => (code ? recentBoards(today) : [dailyBoard(today)]), [today, code]);
  const active = code ? boards.find((b) => b.code === code) : boards[0];
  const [bests, setBests] = useState(readBests);
  useEffect(() => {
    if (
      !active ||
      !code ||
      !moves ||
      moves < active.par ||
      moves >= (bests[active.day] ?? Infinity)
    )
      return;
    const stored = readBests();
    const next = {
      ...stored,
      ...bests,
      [active.day]: Math.min(stored[active.day] ?? Infinity, moves),
    };
    setBests(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* keep session records */
    }
  }, [active, moves, code, bests]);
  if (!active) return null;
  const t = copy[locale];
  const cpu = readCpuRecord(active.code, 0);
  const best = bests[active.day];
  const stamp = (b: DailyBoard) =>
    bests[b.day] === b.par ? "★" : bests[b.day] ? "✓" : readCpuRecord(b.code, 0) ? "⌘" : "";
  if (!code)
    return (
      <button type="button" data-daily-start="" onClick={() => open(active.code)}>
        <MiniMap cells={active.cells} />
        <span>
          {t[0]} {stamp(active)}
          <small>
            {date(today, locale)} · {t[2]} {best ? best + " / " : ""}
            {active.par}
          </small>
        </span>
        <I.chevron />
      </button>
    );
  return (
    <div data-daily-run="">
      <strong>
        {t[0]} · {date(active.day, locale)}
      </strong>
      <span>{t[1]} · UTC</span>
      <div data-tracks="">
        {boards.map((b) => (
          <button
            type="button"
            key={b.day}
            aria-pressed={active === b}
            aria-label={date(b.day, locale) + " " + stamp(b)}
            onClick={() => {
              if (active !== b) open(b.code);
            }}
          >
            <MiniMap cells={b.cells} />
            <span>
              {new Date(b.day * 86400000).getUTCDate()} <b>{stamp(b)}</b>
            </span>
          </button>
        ))}
      </div>
      <small>
        {machineText(locale).best} · {t[2]} {best ?? "–"} / {active.par} · CPU{" "}
        {cpu?.instructions ?? "–"} {t[3]}
      </small>
    </div>
  );
}
