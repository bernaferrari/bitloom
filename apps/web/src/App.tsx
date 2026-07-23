import { t, configuredLocale, type LocaleId } from "./lib/i18n";
import type { RouteSectionProps } from "@solidjs/router";
import { A, useNavigate, useLocation } from "@solidjs/router";
import { createSignal, onCleanup, onMount, For, Show, ErrorBoundary } from "solid-js";
import { Button, Kbd, cn } from "@circuit-studio/ui";
import { track } from "./lib/analytics";
import { initTheme } from "./lib/theme";
import { installGlobalCrashHandlers, markLaunch, isOffline } from "./lib/telemetry";
import { applyUiScale, readUiScale } from "./lib/uiScale";
import { applyReduceMotion, readReduceMotion } from "./lib/reduceMotion";
import { applyDeckMode, defaultDeckMode } from "./lib/deckDetect";

const localeId = () => configuredLocale() as LocaleId;

type Cmd = { id: string; label: string; hint?: string; run: () => void };

export function App(props: RouteSectionProps) {
  initTheme();
  try {
    applyUiScale(readUiScale(undefined, defaultDeckMode()));
  } catch {
    applyUiScale(readUiScale());
  }
  try {
    applyReduceMotion(readReduceMotion());
  } catch {
    applyReduceMotion(false);
  }
  try {
    applyDeckMode(defaultDeckMode());
  } catch {
    applyDeckMode(false);
  }
  const navigate = useNavigate();
  const location = useLocation();
  const [cmdOpen, setCmdOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  const [offline, setOffline] = createSignal(isOffline());

  const inStudio = () => location.pathname.startsWith("/project/");

  const commands = (): Cmd[] => [
    { id: "home", label: t("cmd.home", localeId()), hint: "G H", run: () => navigate("/") },
    {
      id: "new",
      label: t("cmd.new", localeId()),
      hint: "N",
      run: () => {
        window.dispatchEvent(new CustomEvent("cs:new-project"));
        navigate("/");
      },
    },
    { id: "analytics", label: t("cmd.analytics", localeId()), run: () => navigate("/analytics") },
    {
      id: "palette-select",
      label: t("cmd.toolMove", localeId()),
      hint: "V",
      run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "select" })),
    },
    {
      id: "palette-place",
      label: t("cmd.toolPlace", localeId()),
      hint: "P",
      run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "place" })),
    },
    {
      id: "palette-wire",
      label: t("cmd.toolWire", localeId()),
      hint: "W",
      run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "wire" })),
    },
    {
      id: "sim",
      label: t("cmd.runSim", localeId()),
      hint: "R",
      run: () => window.dispatchEvent(new CustomEvent("cs:run-sim")),
    },
    {
      id: "debug",
      label: t("cmd.debug", localeId()),
      run: () => window.dispatchEvent(new CustomEvent("cs:open-debug")),
    },
    {
      id: "share",
      label: t("cmd.share", localeId()),
      run: () => window.dispatchEvent(new CustomEvent("cs:open-share")),
    },
  ];

  const filtered = () => {
    const q = query().trim().toLowerCase();
    if (!q) return commands();
    return commands().filter((c) => c.label.toLowerCase().includes(q));
  };

  onMount(() => {
    track({ type: "session_start" });
    markLaunch();
    const uncrash = installGlobalCrashHandlers();
    const onOff = () => setOffline(true);
    const onOn = () => setOffline(false);
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    setOffline(isOffline());
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(true);
        setQuery("");
        setActive(0);
      }
      if (e.key === "Escape") setCmdOpen(false);
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
      uncrash();
    });
  });

  function runActive() {
    const list = filtered();
    const cmd = list[active()] ?? list[0];
    if (!cmd) return;
    setCmdOpen(false);
    cmd.run();
  }

  return (
    <div class="flex h-full min-h-0 flex-col bg-background">
      <a href="#main" class="cs-skip-link" data-skip-link>
        {t("a11y.skipMain", configuredLocale())}
      </a>
      <Show when={!inStudio()}>
        <header class="z-20 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-xl">
          <A
            href="/"
            class="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t("shell.homeAria", localeId())}
          >
            <span
              class="grid size-5 place-items-center rounded-md bg-gradient-to-br from-primary via-emerald-400 to-teal-500"
              aria-hidden="true"
            >
              <svg viewBox="0 0 16 16" class="size-3 text-primary-foreground" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M3 8h4l2-3 2 6 2-3" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span class="text-[13px] font-semibold tracking-tight">{t("app.brand", configuredLocale())}</span>
          <Show when={offline()}>
            <span class="rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-600 uppercase tracking-wide text-amber-100" data-offline>{t("banner.offline", localeId())}</span>
          </Show>
          </A>

          <div class="flex items-center gap-1">
            <A href="/analytics">
              <Button variant="ghost" size="sm">{t("shell.analytics", localeId())}</Button>
            </A>
            <Button variant="ghost" size="sm" onClick={() => setCmdOpen(true)} aria-keyshortcuts="Meta+K">
              <Kbd>⌘K</Kbd>
            </Button>
          </div>
        </header>
      </Show>

      <main id="main" class="min-h-0 flex-1 overflow-hidden outline-none" tabindex="-1">
        <ErrorBoundary
          fallback={(err, reset) => (
            <div class="grid h-full place-items-center p-6" data-app-crash role="alert">
              <div class="max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 shadow-xl">
                <div class="text-[10px] font-700 uppercase tracking-[0.08em] text-rose-200/90">{t("app.crashTitle", localeId())}</div>
                <p class="mt-2 text-[13px] leading-relaxed text-rose-50/90">
                  {t("app.crashBody", localeId()).replace("{msg}", String(err instanceof Error ? err.message : err).slice(0, 180))}
                </p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <button type="button" class="cs-btn cs-btn--sm" data-app-crash-retry onClick={() => reset()}>
                    {t("app.crashRetry", localeId())}
                  </button>
                  <a class="cs-btn cs-btn--sm" href="/" data-app-crash-home>
                    {t("app.crashHome", localeId())}
                  </a>
                </div>
              </div>
            </div>
          )}
        >
          {props.children}
        </ErrorBoundary>
      </main>

      <Show when={cmdOpen()}>
        <div
          class="fixed inset-0 z-50 grid place-items-start justify-center bg-black/55 pt-[12vh] backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCmdOpen(false);
          }}
        >
          <div
            class="w-[min(480px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={t("shell.commandPaletteAria", localeId())}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, filtered().length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                runActive();
              }
            }}
          >
            <input
              autofocus
              class="h-11 w-full border-b border-border bg-transparent px-4 text-[13px] outline-none placeholder:text-muted-foreground"
              placeholder={t("shell.searchActions", localeId())}
              value={query()}
              onInput={(e) => {
                setQuery(e.currentTarget.value);
                setActive(0);
              }}
            />
            <ul class="cs-scroll max-h-72 overflow-auto p-1.5">
              <For
                each={filtered()}
                fallback={<li class="px-3 py-3 text-[13px] text-muted-foreground">{t("cmd.noResults", localeId())}</li>}
              >
                {(c, i) => (
                  <li>
                    <button
                      type="button"
                      class={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px]",
                        i() === active() ? "bg-muted text-foreground" : "hover:bg-muted/60",
                      )}
                      onMouseEnter={() => setActive(i())}
                      onClick={() => {
                        setCmdOpen(false);
                        c.run();
                      }}
                    >
                      <span>{c.label}</span>
                      <Show when={c.hint}>
                        <span class="font-mono text-[10px] text-muted-foreground">{c.hint}</span>
                      </Show>
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
      </Show>
    </div>
  );
}
