import type { Locale } from "../i18n";
import type { Frame } from "../game/consoleHardware";
import { sfx } from "./sound";
import "./vault.css";

export const vaultCopy = {
  en: ["Vault locked", "Vault open", "Turn A, B and C to open the vault with your new chip."],
  pt: ["Cofre trancado", "Cofre aberto", "Vire A, B e C para abrir o cofre com seu novo chip."],
  fr: ["Coffre fermé", "Coffre ouvert", "Tourne A, B et C pour ouvrir le coffre avec ta puce."],
  hi: ["तिजोरी बंद", "तिजोरी खुली", "अपनी नई चिप से तिजोरी खोलने के लिए A, B और C घुमाओ।"],
  "zh-CN": ["已上锁", "已打开", "转动 A、B、C，用新芯片打开保险箱。"],
  "zh-TW": ["已上鎖", "已打開", "轉動 A、B、C，用新晶片打開保險箱。"],
} as const;

const keys = ["A", "B", "C"];
export function Vault({ open, locale }: { open: boolean; locale: Locale }) {
  return (
    <svg
      role="img"
      aria-label={vaultCopy[locale][open ? 1 : 0]}
      data-vault={open}
      viewBox="0 0 100 78"
    >
      <path fill="var(--vault-feet)" d="M11 63h12v13H11zm57 0h12v13H68z" />
      <rect
        x="4"
        y="3"
        width="83"
        height="68"
        rx="10"
        fill="var(--vault-steel)"
        stroke="var(--vault-edge)"
        strokeWidth="3"
      />
      <rect
        x="10"
        y="9"
        width="71"
        height="56"
        rx="6"
        fill="var(--vault-inside)"
        stroke="var(--vault-rim)"
        strokeWidth="2"
      />
      <g data-prize="">
        <path
          d="M45 14l7 14 16 2-12 12 3 16-14-8-14 8 3-16-12-12 16-2z"
          fill="var(--vault-star)"
          stroke="var(--vault-gold)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M40 34v6m10-6v6"
          stroke="var(--vault-eyes)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
      <g data-door="">
        <rect
          x="11"
          y="10"
          width="69"
          height="54"
          rx="5"
          fill="var(--vault-door)"
          stroke="var(--vault-border)"
          strokeWidth="2"
        />
        <path fill="var(--vault-bevel)" d="M14 58l58-45h4v47H14z" />
        <circle
          cx="43"
          cy="37"
          r="18"
          fill="var(--vault-dial)"
          stroke="var(--vault-glint)"
          strokeWidth="2"
        />
        <path
          d="M43 22v30M28 37h30M33 27l20 20m0-20L33 47"
          stroke="var(--vault-spokes)"
          strokeWidth="4"
        />
        <circle
          cx="43"
          cy="37"
          r="7"
          fill="var(--vault-knob)"
          stroke="var(--vault-knob-edge)"
          strokeWidth="2"
        />
        <path
          d="M74 19v8m0 18v8"
          stroke="var(--vault-hinge)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
export function VaultScreen({
  frames,
  index,
  locale,
  choose,
}: {
  frames: Frame[];
  index: number;
  locale: Locale;
  choose: (n: number) => void;
}) {
  const frame = frames[index]!;
  const open = frame.got.Y === 1;
  return (
    <div data-vault-screen="" data-lcd="">
      <Vault open={open} locale={locale} />
      <strong role="status">
        {vaultCopy[locale][open ? 1 : 0]} · Y={frame.got.Y}
      </strong>
      <div>
        {keys.map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={frame.inputs[key] === 1}
            onClick={() => {
              const next = frames.findIndex((f) =>
                keys.every(
                  (k) => f.inputs[k] === (k === key ? Number(!frame.inputs[k]) : frame.inputs[k]),
                ),
              );
              if (next < 0) return;
              choose(next);
              sfx(frames[next]!.got.Y === 1 ? "success" : "pick");
            }}
          >
            {key} {frame.inputs[key]}
          </button>
        ))}
      </div>
    </div>
  );
}
