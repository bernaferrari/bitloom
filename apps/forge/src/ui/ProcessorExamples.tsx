import type { ReactNode } from "react";
import { useT } from "./useT";
import { tx } from "../i18n";
import { editor } from "../state/editor";
import { openComputer, openDatapath, openDuo, openPipeline } from "../state/starter";
import { useStore } from "../state/store";
import { homeText } from "./homeCopy";
import { I } from "./icons";
import "./processorExamples.css";

const examples = [
  {
    name: "MIPS datapath",
    open: openDatapath,
    text: {
      en: "Rewire the CPU",
      pt: "Refaça as conexões da CPU",
      fr: "Recâbler le processeur",
      hi: "CPU की वायरिंग बदलें",
      "zh-TW": "重新連接 CPU",
      "zh-CN": "重新连接 CPU",
    },
  },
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

/** The starter lab's menu of processors; the full set lives in the Library. */
export function ProcessorExamples({ children }: { children?: ReactNode }) {
  const t = useT();
  const locale = useStore(editor, (s) => s.locale);
  const label = t("home.examples");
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
      <button type="button" onClick={() => editor.set({ screen: "library", placing: null })}>
        {homeText(locale, "library")}
        <I.arrowRight size={15} aria-hidden="true" />
      </button>
    </nav>
  );
  return (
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
  );
}
