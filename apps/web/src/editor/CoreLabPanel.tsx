import { createMemo, createSignal, For, Show } from "solid-js";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import {
  checkExpect,
  DEMO_PROGRAMS,
  runProgram,
  type RunMode,
  type RunResult,
} from "../lib/rv32iMini";
import { markCoreLabPass } from "../lib/coreLabGate";

export function CoreLabPanel(props: {
  mode?: RunMode;
  onCpi?: (cpi: number, ipc: number, stalls: number) => void;
  onPass?: (programId: string) => void;
}) {
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const [progId, setProgId] = createSignal(DEMO_PROGRAMS[0]!.id);
  const [source, setSource] = createSignal(DEMO_PROGRAMS[0]!.source);
  const [mode, setMode] = createSignal<RunMode>(props.mode ?? "single");
  const [result, setResult] = createSignal<RunResult | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [passMsg, setPassMsg] = createSignal<string | null>(null);

  const demo = createMemo(() => DEMO_PROGRAMS.find((d) => d.id === progId()) ?? DEMO_PROGRAMS[0]!);

  function run() {
    setError(null);
    setPassMsg(null);
    try {
      const r = runProgram(source(), mode());
      setResult(r);
      props.onCpi?.(r.cpi, r.ipc, r.stalls);
      const exp = demo().expect;
      if (exp) {
        const ck = checkExpect(r, exp);
        if (ck.ok) {
          setPassMsg(t("core.passRegs", localeId()).replace("{cpi}", String(r.cpi)));
          try {
            markCoreLabPass(demo().id);
          } catch {
            /* ignore */
          }
          props.onPass?.(demo().id);
        } else {
          setPassMsg(
            t("core.failRegs", localeId()).replace(
              "{detail}",
              ck.mismatches.map((m) => `x${m.reg} want ${m.want} got ${m.got}`).join(", "),
            ),
          );
        }
      } else {
        setPassMsg(t("core.ranNoExpect", localeId()).replace("{cpi}", String(r.cpi)));
      }
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div class="space-y-2" data-core-lab data-core-prog={progId()} data-core-mode={mode()}>
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/90">
        {t("core.title", localeId())}
      </div>
      <p class="text-[12px] leading-snug text-muted-foreground" data-core-help>
        {t("core.help", localeId())}
      </p>
      <p class="text-[12px] leading-snug text-violet-100/85" data-core-tip>
        {t("core.runTip", localeId())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs w-full"
        data-core-lab-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
          );
        }}
      >
        {t("core.labSupport", localeId())}
      </button>
      <div class="flex flex-wrap gap-1" data-core-programs>
        <For each={DEMO_PROGRAMS}>
          {(d) => (
            <button
              type="button"
              class="rounded-md border px-1.5 py-0.5 text-[12px]"
              data-core-prog-id={d.id}
              aria-pressed={progId() === d.id}
              classList={{
                "border-violet-400/50 bg-violet-500/15": progId() === d.id,
                "border-border/60 text-muted-foreground": progId() !== d.id,
              }}
              onClick={() => {
                setProgId(d.id);
                setSource(d.source);
                setResult(null);
                setPassMsg(null);
              }}
            >
              {d.title}
            </button>
          )}
        </For>
      </div>
      <div class="flex gap-1" data-core-modes>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px] font-600"
          data-core-mode-single
          aria-pressed={mode() === "single"}
          classList={{
            "border-emerald-400/40 bg-emerald-500/10": mode() === "single",
            "border-border/60": mode() !== "single",
          }}
          onClick={() => setMode("single")}
        >
          {t("core.modeSingle", localeId())}
        </button>
        <button
          type="button"
          class="rounded-md border px-2 py-0.5 text-[12px] font-600"
          data-core-mode-pipe5
          aria-pressed={mode() === "pipe5"}
          classList={{
            "border-amber-400/40 bg-amber-500/10": mode() === "pipe5",
            "border-border/60": mode() !== "pipe5",
          }}
          onClick={() => setMode("pipe5")}
        >
          {t("core.modePipe5", localeId())}
        </button>
      </div>
      <textarea
        class="h-28 w-full resize-y rounded-lg border border-border bg-black/30 p-2 font-mono text-[12px] leading-relaxed outline-none focus-visible:border-violet-400/40"
        spellcheck={false}
        aria-label={t("core.asmAria", localeId())}
        data-core-source
        value={source()}
        onInput={(e) => setSource(e.currentTarget.value)}
      />
      <button type="button" class="cs-btn cs-btn--sm w-full" data-core-run onClick={() => run()}>
        {t("core.runProgram", localeId())}
      </button>
      <Show when={error()}>
        <div
          class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[12px] text-rose-100"
          data-core-error
        >
          {error()}
        </div>
      </Show>
      <Show when={passMsg()}>
        <div
          class="rounded-lg border px-2 py-1.5 font-mono text-[12px]"
          classList={{
            "border-emerald-500/30 bg-emerald-500/10 text-emerald-100": passMsg()!.startsWith("PASS"),
            "border-amber-500/30 bg-amber-500/10 text-amber-50": !passMsg()!.startsWith("PASS"),
          }}
          data-core-result
          data-core-pass={passMsg()!.startsWith("PASS") ? "1" : "0"}
        >
          {passMsg()}
        </div>
      </Show>
      <Show when={result()}>
        {(r) => (
          <div class="rounded-lg border border-border/60 bg-background/40 p-2 font-mono text-[12px]" data-core-trace>
            <div data-core-cpi>
              {t("core.cyclesLine", localeId())
                .replace("{cycles}", String(r().cycles))
                .replace("{inst}", String(r().instructions))
                .replace("{cpi}", String(r().cpi))
                .replace("{ipc}", String(r().ipc))}
              {r().stalls ? t("core.stalls", localeId()).replace("{n}", String(r().stalls)) : ""}
            </div>
            <div class="mt-1 grid grid-cols-4 gap-x-2 gap-y-0.5 text-muted-foreground" data-core-regs>
              <For each={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}>
                {(i) => (
                  <span data-core-reg={i}>
                    x{i}={r().regs[i]}
                  </span>
                )}
              </For>
            </div>
            <div class="mt-1 max-h-16 overflow-auto text-[12px] text-muted-foreground">
              <For each={r().trace.slice(-8)}>
                {(tr) => (
                  <div>
                    [{tr.pc}] {tr.asm}
                    {tr.stall ? t("core.stallMark", localeId()) : ""}
                  </div>
                )}
              </For>
            </div>
          </div>
        )}
      </Show>
    </div>
  );
}
