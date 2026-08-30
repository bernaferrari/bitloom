import { createMemo } from "solid-js";
import { uiText as t, configuredLocale } from "../lib/i18n";

export type CodeLang = "vhdl" | "verilog" | "starlark" | "text" | "blif" | "bluespec";

export function CodeView(props: {
  code?: string;
  lang?: CodeLang;
  title?: string;
  class?: string;
}) {
  const locale = () => configuredLocale();
  const lines = createMemo(() =>
    (props.code || t("code.empty", locale())).replace(/\n$/, "").split("\n"),
  );

  return (
    <div
      class={`flex h-full min-h-0 flex-col bg-[#0d1118] text-[#d5dbe8] ${props.class ?? ""}`}
      role="region"
      aria-label={props.title ?? props.lang?.toUpperCase() ?? t("code.titleFallback", locale())}
    >
      <div class="flex h-9 items-center justify-between border-b border-white/5 px-3">
        <div class="text-[12px] font-600 tracking-wide text-white/55">
          {props.title ?? props.lang?.toUpperCase() ?? t("code.titleFallback", locale())}
        </div>
        <div class="font-mono text-[12px] text-white/35">
          {t("code.lines", locale()).replace("{n}", String(lines().length))}
        </div>
      </div>
      <p
        class="m-0 border-b border-white/5 px-3 py-1.5 text-[12px] leading-snug text-white/45"
        data-code-tip
      >
        {t("code.tip", locale())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs m-2 w-[calc(100%-1rem)]"
        data-code-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
          );
        }}
      >
        {t("code.supportFaq", locale())}
      </button>
      <pre class="cs-scroll m-0 min-h-0 flex-1 overflow-auto p-0 text-[12px] leading-[1.55] font-mono">
        <code class="grid grid-cols-[auto_1fr]">
          {lines().map((line, i) => (
            <>
              <span class="select-none border-r border-white/5 px-3 py-[1px] text-right text-white/25">
                {i + 1}
              </span>
              <span class="whitespace-pre px-3 py-[1px] text-[#d7deea]">{line || " "}</span>
            </>
          ))}
        </code>
      </pre>
    </div>
  );
}
