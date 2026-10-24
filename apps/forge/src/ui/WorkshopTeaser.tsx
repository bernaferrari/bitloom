import { tx, type Locale, type Text } from "../i18n";
import type { ResearchNode } from "../game/research";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { workshopUnlock } from "./Hub";
import { I } from "./icons";
import { mapText } from "./mapCopy";
import { nextStep } from "./mapLayout";
import { puzzleCodeOf } from "../game/puzzleOrder";
import { goToNode, useResearch } from "./Objectives";
import "./workshopTeaser.css";

const COPY = {
  eyebrow: { en: "Workshop", pt: "Oficina", fr: "Workshop", hi: "Workshop", "zh-TW": "Workshop", "zh-CN": "Workshop" },
  soon: { en: "Locked", pt: "Bloqueada", fr: "Verrouillé", hi: "बंद", "zh-TW": "未解鎖", "zh-CN": "未解锁" },
  title: {
    en: "A factory for your circuits",
    pt: "Uma fábrica para os seus circuitos",
    fr: "A factory for your circuits",
    hi: "A factory for your circuits",
    "zh-TW": "A factory for your circuits",
    "zh-CN": "A factory for your circuits",
  },
  body: {
    en: "Orders come in, and the circuits you solved in puzzles fill them, item by item. A faster circuit makes a faster line.",
    pt: "Chegam pedidos, e os circuitos que você resolveu nos desafios os atendem, item por item. Um circuito mais rápido faz uma linha mais rápida.",
    fr: "Orders come in, and the circuits you solved in puzzles go to work filling them, item after item. Make a circuit faster and the line delivers more.",
    hi: "Orders come in, and the circuits you solved in puzzles go to work filling them, item after item. Make a circuit faster and the line delivers more.",
    "zh-TW": "Orders come in, and the circuits you solved in puzzles go to work filling them, item after item. Make a circuit faster and the line delivers more.",
    "zh-CN": "Orders come in, and the circuits you solved in puzzles go to work filling them, item after item. Make a circuit faster and the line delivers more.",
  },
  opensAfter: {
    en: "Opens when you solve {name}",
    pt: "Abre quando você resolver {name}",
    fr: "Opens when you solve {name}",
    hi: "Opens when you solve {name}",
    "zh-TW": "Opens when you solve {name}",
    "zh-CN": "Opens when you solve {name}",
  },
  opensNext: {
    en: "Solve this puzzle to open it",
    pt: "Resolva este desafio para abri-la",
    fr: "Solve this puzzle to open it",
    hi: "Solve this puzzle to open it",
    "zh-TW": "Solve this puzzle to open it",
    "zh-CN": "Solve this puzzle to open it",
  },
  opensLater: {
    en: "Opens as you solve puzzles",
    pt: "Abre conforme você resolve desafios",
    fr: "Opens as you solve puzzles",
    hi: "Opens as you solve puzzles",
    "zh-TW": "Opens as you solve puzzles",
    "zh-CN": "Opens as you solve puzzles",
  },
  art: {
    en: "An order ticket, a circuit on a conveyor belt, and finished items rolling off the line",
    pt: "Um pedido, um circuito sobre uma esteira e itens prontos saindo da linha",
    fr: "An order ticket, a circuit on a conveyor belt, and finished items rolling off the line",
    hi: "An order ticket, a circuit on a conveyor belt, and finished items rolling off the line",
    "zh-TW": "An order ticket, a circuit on a conveyor belt, and finished items rolling off the line",
    "zh-CN": "An order ticket, a circuit on a conveyor belt, and finished items rolling off the line",
  },
} satisfies Record<string, Text>;

export type WorkshopTeaserKey = keyof typeof COPY;

export function workshopTeaserText(locale: Locale, key: WorkshopTeaserKey, vars: Record<string, string> = {}) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? "");
}

/** "Puzzle 02.01 · NOT from NAND" for a puzzle, the plain title for any other step. */
function stepName(locale: Locale, node: ResearchNode) {
  const code = node.kind === "level" ? puzzleCodeOf(node.ref) : "";
  return code ? `${mapText(locale, "puzzleN", { n: code })} · ${tx(node.title, locale)}` : tx(node.title, locale);
}

/**
 * The Workshop before its first order opens: a calm card that says what it is (a factory where your
 * solved circuits fill orders), what opens it, and one button to the next puzzle.
 */
export function WorkshopTeaser() {
  const locale = useStore(editor, (s) => s.locale);
  const { objectives, state } = useResearch();
  const { needs } = workshopUnlock(state);
  const next = nextStep(state, objectives);
  const say = (key: WorkshopTeaserKey, vars?: Record<string, string>) => workshopTeaserText(locale, key, vars);
  return (
    <section className="cs-ws-teaser" aria-labelledby="cs-ws-teaser-title">
      <div className="cs-ws-teaser-card">
        <WorkshopArt label={say("art")} />
        <p className="cs-ws-teaser-eyebrow">
          <span>{say("eyebrow")}</span>
          <span className="cs-ws-teaser-badge">
            <I.lock size={12} aria-hidden /> {say("soon")}
          </span>
        </p>
        <h2 id="cs-ws-teaser-title" className="cs-ws-teaser-title">{say("title")}</h2>
        <p className="cs-ws-teaser-body">{say("body")}</p>
        <p className="cs-ws-teaser-unlock">
          <I.lock size={14} aria-hidden />
          <span>{needs && next && needs.id === next.id ? say("opensNext") : needs ? say("opensAfter", { name: stepName(locale, needs) }) : say("opensLater")}</span>
        </p>
        {next && (
          <button type="button" className="btn primary cs-ws-teaser-go" onClick={() => goToNode(next)}>
            <span>{stepName(locale, next)}</span>
            <I.arrowRight size={14} aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}

/** A tiny, still factory: an order ticket, a circuit over the belt, raw items in, lit items out. */
function WorkshopArt({ label }: { label: string }) {
  const raw = [44, 74];
  const done = [232, 262];
  return (
    <svg className="cs-ws-teaser-art" viewBox="0 0 320 136" role="img" aria-label={label}>
      {/* the order ticket */}
      <g className="cs-ws-art-ticket">
        <rect x={20} y={12} width={78} height={50} rx={3} />
        <rect className="cs-ws-art-ink" x={30} y={23} width={34} height={4} rx={1} />
        <rect className="cs-ws-art-ink-soft" x={30} y={34} width={52} height={3} rx={1} />
        <text className="cs-ws-art-count" x={30} y={53}>×12</text>
      </g>
      {/* the belt and its rollers */}
      <rect className="cs-ws-art-belt" x={14} y={100} width={292} height={12} rx={2} />
      {[30, 70, 110, 150, 190, 230, 270].map((x) => (
        <circle key={x} className="cs-ws-art-roller" cx={x + 8} cy={107} r={3} />
      ))}
      {/* raw items on their way in */}
      {raw.map((x) => (
        <rect key={x} className="cs-ws-art-item" x={x - 10} y={80} width={20} height={20} rx={2} />
      ))}
      {/* the circuit at work: a gate in a white chip, its output wire lit */}
      <g className="cs-ws-art-chip">
        <rect x={116} y={30} width={88} height={64} rx={3} />
        <path className="cs-ws-art-wire" d="M126 52h18M126 72h18" />
        <path className="cs-ws-art-gate" d="M144 44h14a18 18 0 010 36h-14z" />
        <path className="cs-ws-art-wire cs-ws-art-lit" d="M176 62h18" />
        <circle className="cs-ws-art-lit-dot" cx={194} cy={62} r={3} />
      </g>
      <path className="cs-ws-art-press" d="M150 94v6M170 94v6" />
      {/* finished items: lit, rolling off the line */}
      {done.map((x) => (
        <g key={x}>
          <rect className="cs-ws-art-item cs-ws-art-item-done" x={x - 10} y={80} width={20} height={20} rx={2} />
          <circle className="cs-ws-art-item-light" cx={x} cy={90} r={5} />
        </g>
      ))}
      <path className="cs-ws-art-arrow" d="M286 70l12 0m-4 -4l4 4l-4 4" />
    </svg>
  );
}
