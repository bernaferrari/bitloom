import type { ReactNode } from "react";
import { useT } from "./useT";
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
      en: "Five-stage pipeline",
      pt: "Pipeline de cinco estágios",
      fr: "Pipeline à cinq étages",
      hi: "पाँच चरणों की पाइपलाइन",
      "zh-TW": "五級管線",
      "zh-CN": "五级流水线",
    },
  },
  {
    name: "RV32I × 2",
    open: openDuo,
    text: {
      en: "Shared memory",
      pt: "Memória compartilhada",
      fr: "Mémoire partagée",
      hi: "साझा मेमोरी",
      "zh-TW": "共享記憶體",
      "zh-CN": "共享内存",
    },
  },
  {
    name: "GPU",
    open: () => openComputer(),
    text: {
      en: "Vector graphics processor",
      pt: "Processador gráfico vetorial",
      fr: "Processeur graphique vectoriel",
      hi: "वेक्टर ग्राफ़िक्स प्रोसेसर",
      "zh-TW": "向量圖形處理器",
      "zh-CN": "向量图形处理器",
    },
  },
];

export function ProcessorExamples({
  compact = false,
  children,
}: {
  compact?: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const label = compact ? t("home.examples") : tx(title, locale);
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
      {children}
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
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false;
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
