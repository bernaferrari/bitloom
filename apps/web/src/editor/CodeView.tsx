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
      class={`flex h-full min-h-0 flex-col bg-code-bg text-code-fg ${props.class ?? ""}`}
      role="region"
      aria-label={props.title ?? props.lang?.toUpperCase() ?? t("code.titleFallback", locale())}
    >
      <div class="flex h-9 items-center justify-between border-b border-white/5 px-3">
        <div class="text-xs font-600 tracking-wide text-white/55">
          {props.title ?? props.lang?.toUpperCase() ?? t("code.titleFallback", locale())}
        </div>
        <div class="font-mono text-xs text-white/35">
          {t("code.lines", locale()).replace("{n}", String(lines().length))}
        </div>
      </div>
      <p
        class="m-0 border-b border-white/5 px-3 py-1.5 text-xs leading-snug text-white/45"
        data-code-tip
      >
        {t("code.tip", locale())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs m-2 ui-w-inset-sm"
        data-code-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
          );
        }}
      >
        {t("code.supportFaq", locale())}
      </button>
      <pre class="cs-scroll m-0 min-h-0 flex-1 overflow-auto p-0 text-xs leading-code font-mono">
        <code class="grid ui-grid-auto-main">
          {lines().map((line, i) => (
            <>
              <span class="select-none border-r border-white/5 px-3 py-0.25 text-right text-white/25">
                {i + 1}
              </span>
              <span class="whitespace-pre px-3 py-0.25 text-code-alt">{line || " "}</span>
            </>
          ))}
        </code>
      </pre>
    </div>
  );
}
