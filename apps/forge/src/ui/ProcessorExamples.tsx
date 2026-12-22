import { tx } from "../i18n";
import { editor } from "../state/editor";
import { openComputer, openDuo, openPipeline } from "../state/starter";
import { useStore } from "../state/store";
import { I } from "./icons";
import "./processorExamples.css";

const title = {
  en: "Explore CPUs and GPUs",
  pt: "Explorar CPUs e GPUs",
  fr: "Explorer les CPU et GPU",
  hi: "CPU और GPU देखें",
  "zh-TW": "探索 CPU 和 GPU",
  "zh-CN": "探索 CPU 和 GPU",
};
const examples = [
  {
    name: "MIPS",
    open: openPipeline,
    text: {
      en: "Why did the pipeline stall?",
      pt: "Por que o pipeline parou?",
      fr: "Pourquoi le pipeline attend-il ?",
      hi: "पाइपलाइन क्यों रुकी?",
      "zh-TW": "管線為何暫停？",
      "zh-CN": "流水线为何暂停？",
    },
  },
  {
    name: "RV32I × 2",
    open: openDuo,
    text: {
      en: "Where did one increment go?",
      pt: "Onde foi parar um incremento?",
      fr: "Où est passé un incrément ?",
      hi: "एक वृद्धि कहाँ गई?",
      "zh-TW": "為何少加了一次？",
      "zh-CN": "为何少加了一次？",
    },
  },
  {
    name: "GPU",
    open: () => openComputer(),
    text: {
      en: "What drew this pixel?",
      pt: "O que desenhou este pixel?",
      fr: "Qui a tracé ce pixel ?",
      hi: "यह पिक्सेल कैसे बना?",
      "zh-TW": "這個像素是怎麼畫的？",
      "zh-CN": "这个像素是怎么画的？",
    },
  },
];

export function ProcessorExamples({ compact = false }: { compact?: boolean }) {
  const locale = useStore(editor, (s) => s.locale);
  const label = tx(title, locale);
  const links = (
    <nav data-processor-examples="" aria-label={label}>
      {examples.map(({ name, open, text }) => (
        <button type="button" key={name} onClick={open}>
          <span>
            <b>{name}</b>
            {tx(text, locale)}
          </span>
          <I.arrowRight size={15} aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
  return compact ? (
    <details
      data-processor-menu=""
      onKeyDown={(e) => {
        if (e.key === "Escape" && e.currentTarget.open) {
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
      }}
    >
      <summary>
        <I.layers size={15} />
        {label}
        <I.chevronDown size={14} />
      </summary>
      {links}
    </details>
  ) : (
    links
  );
}
