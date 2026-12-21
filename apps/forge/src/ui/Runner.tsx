import { useState } from "react";
import type { Locale } from "../i18n";
import { Tile } from "./BitArtTile";
import { I } from "./icons";
import "./runner.css";

const key = "logigood:runner:v1";
export const runnerCopy = {
  en: ["Play as this", "Character", "Robot", "Draw a character", "Picture"],
  pt: ["Jogar com a figura", "Personagem", "Robô", "Desenhar personagem", "Figura"],
  fr: ["Jouer avec", "Personnage", "Robot", "Dessiner un personnage", "Image"],
  hi: ["इससे खेलें", "पात्र", "रोबोट", "अपना पात्र बनाएँ", "चित्र"],
  "zh-CN": ["用它玩", "角色", "机器人", "绘制角色", "图案"],
  "zh-TW": ["用它玩", "角色", "機器人", "繪製角色", "圖案"],
};

export function useRunner() {
  const [runner, setRunner] = useState<string>(() => {
    try {
      const value = localStorage.getItem(key);
      return value && /^[01]{64}$/.test(value) && value.includes("1") ? value : "";
    } catch {
      return "";
    }
  });
  function select(value: string) {
    setRunner(value);
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      // The selected character remains usable in this session.
    }
  }
  return { runner, select };
}

export function RunnerSprite({ pixels }: { pixels: string }) {
  return pixels ? (
    <g data-runner-sprite={pixels}>
      <rect
        x="-7"
        y="-7"
        width="14"
        height="14"
        rx="2"
        fill="var(--pixel-visor)"
        stroke="var(--pixel-bot)"
        strokeWidth=".6"
      />
      <path
        fill="var(--pixel-bot)"
        d={Array.from(pixels, (bit, i) =>
          bit === "1" ? `M${(i % 8) * 1.5 - 6} ${Math.floor(i / 8) * 1.5 - 6}h1.5v1.5h-1.5Z` : "",
        ).join("")}
      />
    </g>
  ) : (
    <>
      <path fill="var(--pixel-bot)" d="M-1 -7H2V-4H6V-2H7V4H5V6H2V4H-2V6H-5V4H-7V-2H-6V-4H-1Z" />
      <rect x="-5" y="-2" width="10" height="5" fill="var(--pixel-visor)" />
      <path fill="var(--pixel-eyes)" d="M-4 -1H-2V2H-4ZM2 -1H4V2H2Z" />
    </>
  );
}

export function PlayPicture({
  locale,
  pixels,
  play,
}: {
  locale: Locale;
  pixels: number[];
  play: (pixels: string) => void;
}) {
  return (
    <button type="button" data-play-picture="" onClick={() => play(pixels.join(""))}>
      <Tile bits={pixels} />
      {runnerCopy[locale][0]}
      <I.play size={14} />
    </button>
  );
}

export function Characters({
  locale,
  pictures,
  current,
  choose,
  draw,
}: {
  locale: Locale;
  pictures: string[];
  current: string;
  choose: (value: string) => void;
  draw: () => void;
}) {
  const [, title, robot, make, picture] = runnerCopy[locale];
  const items = Array.from(new Set(["", ...pictures, current]));
  return (
    <details
      data-characters=""
      onToggle={(e) => {
        if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: "nearest" });
      }}
    >
      <summary>
        <svg viewBox="-8 -8 16 16" aria-hidden="true">
          <RunnerSprite pixels={current} />
        </svg>
        {title}
        <I.chevronDown size={16} />
      </summary>
      <div>
        {items.map((value, i) => (
          <button
            type="button"
            key={value}
            aria-pressed={current === value}
            aria-label={i ? picture + " " + i : robot}
            onClick={() => choose(value)}
          >
            <svg viewBox="-8 -8 16 16" aria-hidden="true">
              <RunnerSprite pixels={value} />
            </svg>
          </button>
        ))}
        <button type="button" data-draw-character="" onClick={draw}>
          <I.edit size={16} />
          {make}
        </button>
      </div>
    </details>
  );
}
