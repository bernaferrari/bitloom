import { createEffect, createMemo, createSignal, For, on, Show } from "solid-js";
import {
  formatCommandShortcut,
  searchCommands,
  type CommandCategory,
  type CommandItem,
} from "../lib/commandPalette";
import type { LocaleId } from "../lib/i18n";

const CATEGORY_LABELS: Record<LocaleId, Record<CommandCategory, string>> = {
  en: {
    navigation: "Navigation",
    components: "Components",
    tools: "Tools",
    simulation: "Simulation",
    view: "View",
    export: "Export",
  },
  "pt-BR": {
    navigation: "Navegação",
    components: "Componentes",
    tools: "Ferramentas",
    simulation: "Simulação",
    view: "Visualização",
    export: "Exportar",
  },
};

type CommandPaletteProps = {
  open: boolean;
  locale: LocaleId;
  commands: readonly CommandItem[];
  pendingMessage?: string | undefined;
  isMac: boolean;
  onClose: (restoreFocus?: boolean) => void;
};

export function CommandPalette(props: CommandPaletteProps) {
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  let input: HTMLInputElement | undefined;
  const results = createMemo(() => searchCommands(props.commands, query()));
  const categories = createMemo(() => [...new Set(results().map((command) => command.category))]);
  const displayedResults = createMemo(() =>
    categories().flatMap((category) =>
      results().filter((command) => command.category === category),
    ),
  );
  const activeId = () => displayedResults()[active()]?.id;

  createEffect(
    on(
      () => props.open,
      (open) => {
        if (!open) return;
        setQuery("");
        setActive(0);
        queueMicrotask(() => input?.focus({ preventScroll: true }));
      },
    ),
  );
  createEffect(() => {
    if (active() >= displayedResults().length)
      setActive(Math.max(0, displayedResults().length - 1));
  });

  const run = (command: CommandItem | undefined) => {
    if (!command) return;
    props.onClose(command.focusPolicy !== "managed");
    command.run();
  };
  const move = (delta: number) => {
    const count = displayedResults().length;
    if (!count) return;
    setActive((index) => (index + delta + count) % count);
    queueMicrotask(() =>
      document
        .querySelector<HTMLElement>(`[data-command-id="${activeId()}"]`)
        ?.scrollIntoView?.({ block: "nearest" }),
    );
  };

  return (
    <Show when={props.open}>
      <div
        class="cs-command-backdrop"
        role="presentation"
        onPointerDown={(event) => event.target === event.currentTarget && props.onClose()}
      >
        <section
          class="cs-command-palette"
          role="dialog"
          aria-modal="true"
          aria-label={props.locale === "pt-BR" ? "Paleta de comandos" : "Command palette"}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            } else if (event.key === "Enter") {
              event.preventDefault();
              run(displayedResults()[active()]);
            } else if (event.key === "Escape") {
              event.preventDefault();
              props.onClose();
            } else if (event.key === "Tab") {
              const focusable = [
                ...event.currentTarget.querySelectorAll<HTMLElement>(
                  'input,[tabindex="0"],button:not([disabled]):not([tabindex="-1"])',
                ),
              ];
              const current = focusable.indexOf(document.activeElement as HTMLElement);
              if (!focusable.length) return;
              if (event.shiftKey && current <= 0) {
                event.preventDefault();
                focusable.at(-1)?.focus();
              } else if (!event.shiftKey && current === focusable.length - 1) {
                event.preventDefault();
                focusable[0]?.focus();
              }
            }
          }}
        >
          <input
            ref={input}
            class="cs-command-search"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-label={props.locale === "pt-BR" ? "Buscar comandos" : "Search commands"}
            value={query()}
            placeholder={props.locale === "pt-BR" ? "Buscar comandos" : "Search commands"}
            aria-controls="command-results"
            aria-activedescendant={activeId() ? `command-${activeId()}` : undefined}
            onInput={(event) => {
              setQuery(event.currentTarget.value);
              setActive(0);
            }}
          />
          <div
            id="command-results"
            class="cs-command-results"
            role="listbox"
            tabindex={0}
            aria-label={props.locale === "pt-BR" ? "Comandos" : "Commands"}
            aria-activedescendant={activeId() ? `command-${activeId()}` : undefined}
          >
            <Show
              when={results().length}
              fallback={
                <p class="cs-command-empty" role="status">
                  {props.pendingMessage ??
                    (props.locale === "pt-BR" ? "Nenhum comando encontrado" : "No commands found")}
                </p>
              }
            >
              <For each={categories()}>
                {(category) => (
                  <div role="group" aria-label={CATEGORY_LABELS[props.locale][category]}>
                    <div class="cs-command-category">{CATEGORY_LABELS[props.locale][category]}</div>
                    <For each={results().filter((command) => command.category === category)}>
                      {(command) => {
                        const index = () =>
                          displayedResults().findIndex((candidate) => candidate.id === command.id);
                        return (
                          <button
                            type="button"
                            id={`command-${command.id}`}
                            class="cs-command-item"
                            classList={{ "is-active": index() === active() }}
                            role="option"
                            aria-selected={index() === active()}
                            tabindex={-1}
                            data-command-id={command.id}
                            onMouseEnter={() => setActive(index())}
                            onClick={() => run(command)}
                          >
                            <span>{command.label}</span>
                            <Show when={command.shortcut}>
                              <kbd>{formatCommandShortcut(command.shortcut!, props.isMac)}</kbd>
                            </Show>
                          </button>
                        );
                      }}
                    </For>
                  </div>
                )}
              </For>
            </Show>
          </div>
        </section>
      </div>
    </Show>
  );
}
