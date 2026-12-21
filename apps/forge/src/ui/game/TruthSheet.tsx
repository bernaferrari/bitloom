import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "../../i18n";
import { I } from "../icons";
import { machineText } from "../machineText";
import "./truthSheet.css";

const copy = {
  en: ["Expand table", "Only mismatches", "Goal"],
  pt: ["Ampliar tabela", "Apenas diferenças", "Meta"],
  fr: ["Agrandir la table", "Écarts seulement", "Objectif"],
  hi: ["टेबल बढ़ाओ", "सिर्फ़ अंतर", "लक्ष्य"],
  "zh-CN": ["展开表格", "仅看不匹配项", "目标"],
  "zh-TW": ["展開表格", "只看不符項目", "目標"],
} as const;
export const foldedGoal = (locale: Locale) => copy[locale][2];

type Props = { locale: Locale; title: string; rows: number; failures: number; children: ReactNode };

// Pin complete input columns while keeping room for the output being read.
// Widths can change when a live mismatch adds a value or a font finishes loading.
function Viewport({ children, filtered }: { children: ReactNode; filtered: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const viewport = wrapper.current!;
    const inputs = Array.from(viewport.querySelectorAll<HTMLElement>("thead [data-arg]"));
    function measure() {
      let offset = 0;
      for (const [index, input] of inputs.entries()) {
        const width = input.getBoundingClientRect().width;
        const pin = offset + width <= viewport.clientWidth * 0.56;
        viewport.style.setProperty("--arg-" + index, pin ? offset + "px" : "auto");
        offset += width;
      }
    }
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    inputs.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="cs-spec-table-wrap scroll"
      data-truth-scroll=""
      data-errors={filtered}
      ref={wrapper}
    >
      {children}
    </div>
  );
}

function Expanded({
  locale,
  title,
  rows,
  failures,
  children,
  close,
}: Props & { close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [filter, setFilter] = useState(false);
  const canFilter = failures > 0 && failures < rows;
  useLayoutEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={modal}
      role="dialog"
      data-truth-dialog=""
      aria-label={title}
      onKeyDown={(e) => e.stopPropagation()}
      onCancel={close}
    >
      <header>
        <b>{title}</b>
        {canFilter && (
          <button
            type="button"
            data-truth-filter=""
            aria-pressed={filter}
            onClick={() => setFilter(!filter)}
          >
            {copy[locale][1]} · {failures}
          </button>
        )}
        <button
          type="button"
          data-truth-close=""
          onClick={close}
          aria-label={machineText(locale).close}
        >
          <I.x size={18} />
        </button>
      </header>
      <Viewport filtered={filter && canFilter}>{children}</Viewport>
    </dialog>
  );
}
export function TruthSheet(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <section className="lv-extra cs-goal-extra" data-truth-sheet="">
      <button type="button" data-truth-expand="" onClick={() => setOpen(true)}>
        <I.fit size={15} />
        {copy[props.locale][0]}
      </button>
      <Viewport filtered={false}>{props.children}</Viewport>
      {open && createPortal(<Expanded {...props} close={() => setOpen(false)} />, document.body)}
    </section>
  );
}
