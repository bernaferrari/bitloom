import { uiText as t, configuredLocale, type LocaleId } from "./lib/i18n";
import type { RouteSectionProps } from "@solidjs/router";
import { A, useNavigate, useLocation } from "@solidjs/router";
import { createSignal, onCleanup, onMount, Show, ErrorBoundary } from "solid-js";
import { Button, Kbd } from "@signal-foundry/ui";
import { track } from "./lib/analytics";
import { initTheme } from "./lib/theme";
import { installGlobalCrashHandlers, markLaunch, isOffline } from "./lib/telemetry";
import { applyUiScale, readUiScale } from "./lib/uiScale";
import { applyReduceMotion, readReduceMotion } from "./lib/reduceMotion";
import { applyDeckMode, defaultDeckMode } from "./lib/deckDetect";
import { CommandPalette } from "./components/CommandPalette";
import { formatCommandShortcut, type CommandItem } from "./lib/commandPalette";
import { shortcutForStudioCommand } from "./editor/keyboard/intents";
import {
  EDIT_PROPERTIES_EVENT,
  ENTER_MODULE_EVENT,
  EXIT_MODULE_EVENT,
  INSERT_COMPONENT_EVENT,
  MAKE_CHIP_EVENT,
  OPEN_LAYERS_EVENT,
  STEP_CLOCK_EVENT,
  TOGGLE_SELECTED_INPUT_EVENT,
} from "./editor/workspace/semanticCommands";
import { listPaletteAll } from "@signal-foundry/components";
import { componentCopy } from "./lib/componentCopy";
import { playerBrand } from "./lib/brand";

const localeId = () => configuredLocale() as LocaleId;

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
  const [offline, setOffline] = createSignal(isOffline());
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  let commandReturnFocus: HTMLElement | null = null;

  const inStudio = () => location.pathname.startsWith("/project/");
  const hasRouteChrome = () => !inStudio() && location.pathname !== "/";
  const routeContextLink = () => {
    const pt = localeId() === "pt-BR";
    if (location.pathname === "/quiz") {
      return { href: "/#learn", label: pt ? "Aprendizado" : "Learning" } as const;
    }
    if (location.pathname === "/analytics") {
      return { href: "/", label: pt ? "Projetos" : "Projects" } as const;
    }
    return { href: "/analytics", label: t("shell.analytics", localeId()) } as const;
  };

  const insertComponent = (typeId: string) =>
    window.dispatchEvent(new CustomEvent(INSERT_COMPONENT_EVENT, { detail: { typeId } }));

  const commands = (): CommandItem[] => {
    const navigationCommands: CommandItem[] = [
      {
        id: "home",
        label: t("cmd.home", localeId()),
        category: "navigation",
        keywords: ["projects"],
        run: () => navigate("/"),
      },
      {
        id: "new",
        label: t("cmd.new", localeId()),
        category: "navigation",
        keywords: ["create", "blank"],
        run: () => {
          window.dispatchEvent(new CustomEvent("cs:new-project"));
          navigate("/");
        },
      },
      {
        id: "analytics",
        label: t("cmd.analytics", localeId()),
        category: "navigation",
        keywords: ["usage"],
        run: () => navigate("/analytics"),
      },
    ];
    if (!inStudio()) return navigationCommands;

    const priority = new Map(
      ["C-INPUT", "C-NOT", "C-OUTPUT", "C-CLOCK", "C-DFF"].map((typeId, index) => [typeId, index]),
    );
    const uniqueCatalog = [
      ...new Map(listPaletteAll().map((component) => [component.typeId, component])).values(),
    ];
    const componentCommands: CommandItem[] = uniqueCatalog
      .map((component, index) => ({ component, index }))
      .sort(
        (left, right) =>
          (priority.get(left.component.typeId) ?? 100 + left.index) -
          (priority.get(right.component.typeId) ?? 100 + right.index),
      )
      .map(({ component }) => {
        const copy = componentCopy(component.typeId, localeId(), component);
        return {
          id: `insert-${component.typeId.toLowerCase()}`,
          label: localeId() === "pt-BR" ? `Inserir ${copy.name}` : `Insert ${copy.name}`,
          category: "components" as const,
          focusPolicy: "managed" as const,
          keywords: [
            component.typeId,
            component.family,
            component.name,
            component.description,
            copy.description,
          ],
          run: () => insertComponent(component.typeId),
        };
      });

    return [
      ...navigationCommands,
      ...componentCommands,
      {
        id: "edit-properties",
        label: t("cmd.editProperties", localeId()),
        category: "tools",
        keywords: ["rename", "label", "inspector"],
        focusPolicy: "managed",
        run: () => window.dispatchEvent(new CustomEvent(EDIT_PROPERTIES_EVENT)),
      },
      {
        id: "make-chip",
        label: t("cmd.makeChip", localeId()),
        category: "tools",
        keywords: ["module", "hierarchy", "fold"],
        run: () => window.dispatchEvent(new CustomEvent(MAKE_CHIP_EVENT)),
      },
      {
        id: "enter-module",
        label: t("cmd.enterModule", localeId()),
        category: "navigation",
        keywords: ["open", "hierarchy", "chip"],
        focusPolicy: "managed",
        run: () => window.dispatchEvent(new CustomEvent(ENTER_MODULE_EVENT)),
      },
      {
        id: "exit-module",
        label: t("cmd.exitModule", localeId()),
        category: "navigation",
        keywords: ["up", "parent", "hierarchy"],
        focusPolicy: "managed",
        run: () => window.dispatchEvent(new CustomEvent(EXIT_MODULE_EVENT)),
      },
      {
        id: "open-layers",
        label: t("cmd.openLayers", localeId()),
        category: "view",
        keywords: ["objects", "tree", "components"],
        focusPolicy: "managed",
        run: () => window.dispatchEvent(new CustomEvent(OPEN_LAYERS_EVENT)),
      },
      {
        id: "toggle-input",
        label: t("cmd.toggleInput", localeId()),
        category: "simulation",
        keywords: ["switch", "drive", "bit"],
        run: () => window.dispatchEvent(new CustomEvent(TOGGLE_SELECTED_INPUT_EVENT)),
      },
      {
        id: "step-clock",
        label: t("cmd.stepClock", localeId()),
        category: "simulation",
        keywords: ["tick", "edge", "sequential"],
        run: () => window.dispatchEvent(new CustomEvent(STEP_CLOCK_EVENT)),
      },
      {
        id: "palette-select",
        label: t("cmd.toolMove", localeId()),
        category: "tools",
        keywords: ["move", "pointer"],
        shortcut: shortcutForStudioCommand("palette-select"),
        run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "select" })),
      },
      {
        id: "palette-place",
        label: t("cmd.toolPlace", localeId()),
        category: "tools",
        keywords: ["component", "gate"],
        run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "place" })),
      },
      {
        id: "palette-wire",
        label: t("cmd.toolWire", localeId()),
        category: "tools",
        keywords: ["connect", "net"],
        shortcut: shortcutForStudioCommand("palette-wire"),
        run: () => window.dispatchEvent(new CustomEvent("cs:tool", { detail: "wire" })),
      },
      {
        id: "sim",
        label: t("cmd.runSim", localeId()),
        category: "simulation",
        keywords: ["run", "settle"],
        run: () => window.dispatchEvent(new CustomEvent("cs:run-sim")),
      },
      {
        id: "debug",
        label: t("cmd.debug", localeId()),
        category: "simulation",
        keywords: ["trace", "explain"],
        run: () => window.dispatchEvent(new CustomEvent("cs:open-debug")),
      },
      {
        id: "share",
        label: t("cmd.share", localeId()),
        category: "export",
        keywords: ["collaborate", "link"],
        run: () => window.dispatchEvent(new CustomEvent("cs:open-share")),
      },
      {
        id: "export-vhdl",
        label: "Export VHDL",
        category: "export",
        keywords: ["hdl"],
        run: () => window.dispatchEvent(new CustomEvent("cs:export-vhdl")),
      },
      {
        id: "export-verilog",
        label: "Export Verilog",
        category: "export",
        keywords: ["hdl"],
        run: () => window.dispatchEvent(new CustomEvent("cs:export-verilog")),
      },
      {
        id: "open-parts",
        label: localeId() === "pt-BR" ? "Abrir componentes" : "Open components",
        category: "view",
        keywords: ["parts", "library"],
        run: () => window.dispatchEvent(new CustomEvent("cs:open-parts")),
      },
      {
        id: "open-inspector",
        label: localeId() === "pt-BR" ? "Abrir inspetor" : "Open inspector",
        category: "view",
        keywords: ["properties", "right rail"],
        run: () => window.dispatchEvent(new CustomEvent("cs:open-inspector")),
      },
      {
        id: "frame-selection",
        label: localeId() === "pt-BR" ? "Enquadrar seleção" : "Frame selection",
        category: "view",
        keywords: ["zoom", "fit"],
        shortcut: shortcutForStudioCommand("frame-selection"),
        run: () => window.dispatchEvent(new CustomEvent("cs:frame-selection")),
      },
      {
        id: "toggle-grid",
        label: localeId() === "pt-BR" ? "Alternar grade" : "Toggle grid",
        category: "view",
        keywords: ["canvas", "dots"],
        shortcut: shortcutForStudioCommand("toggle-grid"),
        run: () => window.dispatchEvent(new CustomEvent("cs:toggle-grid")),
      },
    ];
  };

  const openCommandPalette = () => {
    commandReturnFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCmdOpen(true);
  };
  const closeCommandPalette = (restoreFocus = true) => {
    if (!cmdOpen()) return;
    setCmdOpen(false);
    const target = commandReturnFocus;
    commandReturnFocus = null;
    if (!restoreFocus) return;
    queueMicrotask(() => {
      const active = document.activeElement;
      if (!active || active === document.body || active.closest(".cs-command-palette"))
        target?.focus({ preventScroll: true });
    });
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
        openCommandPalette();
      }
      if (e.key === "Escape") closeCommandPalette();
    };
    window.addEventListener("keydown", onKey);
    onCleanup(() => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
      uncrash();
    });
  });

  return (
    <div class="flex h-full min-h-0 flex-col bg-background">
      <a href="#main" class="cs-skip-link" data-skip-link>
        {t("a11y.skipMain", configuredLocale())}
      </a>
      <Show when={hasRouteChrome()}>
        <header
          class="z-20 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur-xl"
          data-route-chrome
        >
          <A
            href="/"
            class="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t("shell.homeAria", localeId())}
          >
            <span
              class="grid size-5 place-items-center rounded-md bg-gradient-to-br from-primary via-emerald-400 to-teal-500"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 16 16"
                class="size-3 text-primary-foreground"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
              >
                <path d="M3 8h4l2-3 2 6 2-3" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span class="text-[13px] font-semibold tracking-normal">
              {playerBrand(localeId()).name}
            </span>
            <Show when={offline()}>
              <span
                class="rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[12px] font-600 uppercase tracking-wide text-amber-100"
                data-offline
              >
                {t("banner.offline", localeId())}
              </span>
            </Show>
          </A>

          <div class="flex items-center gap-1">
            <A href={routeContextLink().href} data-route-context-link>
              <Button variant="ghost" size="sm">
                {routeContextLink().label}
              </Button>
            </A>
            <Button
              variant="ghost"
              size="sm"
              class="cs-route-command-trigger"
              onClick={openCommandPalette}
              aria-keyshortcuts="Meta+K Control+K"
              aria-label={t("shell.commandPaletteAria", localeId())}
            >
              <Kbd>{formatCommandShortcut(["primary", "K"], isMac)}</Kbd>
            </Button>
          </div>
        </header>
      </Show>

      <main id="main" class="min-h-0 flex-1 overflow-hidden outline-none" tabindex="-1">
        <ErrorBoundary
          fallback={(err, reset) => (
            <div class="grid h-full place-items-center p-6" data-app-crash role="alert">
              <div class="max-w-md rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 shadow-xl">
                <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-rose-200/90">
                  {t("app.crashTitle", localeId())}
                </div>
                <p class="mt-2 text-[13px] leading-relaxed text-rose-50/90">
                  {t("app.crashBody", localeId()).replace(
                    "{msg}",
                    String(err instanceof Error ? err.message : err).slice(0, 180),
                  )}
                </p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm"
                    data-app-crash-retry
                    onClick={() => reset()}
                  >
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

      <CommandPalette
        open={cmdOpen()}
        locale={localeId()}
        commands={commands()}
        isMac={isMac}
        onClose={closeCommandPalette}
      />
    </div>
  );
}
