import { useState } from "react";
import type { Locale } from "../i18n";
import { controls } from "../game/consoleProgram";
import "./winningRoute.css";

const copy = {
  en: ["Your route", "Each move has a number. The CPU sends it to the controller with OUT."],
  pt: ["Seu trajeto", "Cada movimento tem um número. A CPU usa OUT para enviá-lo ao controle."],
  fr: ["Ton trajet", "Chaque mouvement a un numéro. Le processeur l’envoie à la manette avec OUT."],
  hi: ["तुम्हारा रास्ता", "हर चाल का एक नंबर है। CPU उसे OUT से कंट्रोलर को भेजता है।"],
  "zh-CN": ["你的路线", "每个动作都有一个编号。CPU 用 OUT 把编号发给控制器。"],
  "zh-TW": ["你的路線", "每個動作都有一個編號。CPU 用 OUT 把編號傳給控制器。"],
} as const;
const icons = ["↑", "→", "↓", "←", "A"];
export function WinningRoute({ commands, locale }: { commands: number[]; locale: Locale }) {
  const [index, select] = useState(0);
  const t = copy[locale];
  const action = commands[index]!;
  return (
    <div data-winning-route="">
      <strong>{t[0]}</strong>
      <div role="group" aria-label={t[0]}>
        {commands.map((id, i) => (
          <button
            key={i}
            type="button"
            aria-label={i + 1 + " · " + (id === 4 ? "A" : icons[id]) + " · OUT " + id}
            aria-pressed={i === index}
            onClick={() => select(i)}
            onFocus={() => select(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") select(i);
            }}
          >
            <b>{icons[id]}</b>
            <small>{id}</small>
          </button>
        ))}
      </div>
      <code aria-live="polite" data-command={controls[action]}>
        LDI(<b>{action}</b>, R0) → OUT(R0) → <b>{icons[action]}</b>
      </code>
      <p>{t[1]}</p>
    </div>
  );
}
