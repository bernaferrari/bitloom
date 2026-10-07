import { Button } from "@signal-foundry/ui";
import LucidePencil from "lucide-solid/icons/pencil";
import { createMemo, createSignal, createUniqueId, For, onMount, Show } from "solid-js";
import type { Blueprint, BlueprintLibraryRead } from "../lib/blueprints";
import type { LocaleId } from "../lib/i18n";
import { savedPatternCopy, savedPatternCounts } from "./savedPatternCopy";

export type SavedPatternsPorts = {
  patterns: readonly Blueprint[];
  armedId?: string | undefined;
  readOnly?: boolean;
  onChoose: (pattern: Blueprint) => void;
  onRename: (id: string, name: string) => boolean;
  onRefresh: () => BlueprintLibraryRead;
};

export function SavedPatternsPanel(props: SavedPatternsPorts & { locale: LocaleId }) {
  let panel!: HTMLDivElement;
  let search!: HTMLInputElement;
  const searchId = createUniqueId();
  const hintId = createUniqueId();
  const copy = () => savedPatternCopy(props.locale);
  const [query, setQuery] = createSignal("");
  const [library, setLibrary] = createSignal<BlueprintLibraryRead | null>(null);
  const [editing, setEditing] = createSignal<string | null>(null);
  const [draft, setDraft] = createSignal("");
  const [renameFailed, setRenameFailed] = createSignal(false);
  const patterns = createMemo(() => {
    const needle = query().trim().toLocaleLowerCase(props.locale);
    return props.patterns.filter(
      (pattern) => !needle || pattern.name.toLocaleLowerCase(props.locale).includes(needle),
    );
  });
  const refresh = () => setLibrary(props.onRefresh());
  onMount(refresh);
  const buttons = () => [...panel.querySelectorAll<HTMLButtonElement>("[data-saved-pattern]")];
  const clear = () => {
    setQuery("");
    search.focus({ preventScroll: true });
  };
  const focusPattern = (index: number) => {
    const button = buttons()[index];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView?.({ block: "nearest" });
  };
  const cancelRename = (id: string) => {
    setEditing(null);
    setRenameFailed(false);
    queueMicrotask(() => {
      const button = [...panel.querySelectorAll<HTMLButtonElement>("[data-rename-pattern]")].find(
        (entry) => entry.dataset.renamePattern === id,
      );
      (button ?? search).focus({ preventScroll: true });
    });
  };
  return (
    <div
      ref={(element) => {
        panel = element;
      }}
      class="flex min-h-0 flex-1 flex-col"
      data-saved-patterns
    >
      <div class="px-2 py-2">
        <h2 class="mb-1 text-xs font-650 text-foreground">{copy().title}</h2>
        <div class="flex items-center gap-1">
          <label for={searchId} class="sr-only">
            {copy().search}
          </label>
          <input
            ref={(element) => {
              search = element;
            }}
            id={searchId}
            type="text"
            role="searchbox"
            class="cs-search min-w-0 flex-1 text-base"
            placeholder={copy().placeholder}
            aria-describedby={hintId}
            autocomplete="off"
            spellcheck={false}
            value={query()}
            data-saved-pattern-search
            onInput={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
              if (event.key === "Escape" && query()) {
                event.preventDefault();
                event.stopPropagation();
                clear();
              } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                if (!patterns().length) return;
                event.preventDefault();
                event.stopPropagation();
                focusPattern(event.key === "ArrowDown" ? 0 : patterns().length - 1);
              } else if (event.key === "Enter" && patterns()[0] && !props.readOnly) {
                event.preventDefault();
                event.stopPropagation();
                props.onChoose(patterns()[0]!);
              }
            }}
          />
          <Show when={query()}>
            <Button variant="ghost" size="icon-sm" aria-label={copy().clear} onClick={clear}>
              <span aria-hidden="true">×</span>
            </Button>
          </Show>
        </div>
        <p id={hintId} class="mt-2 text-xs leading-snug text-muted-foreground">
          {props.readOnly ? copy().readOnly : copy().help}
        </p>
        <Show when={query().trim()}>
          <p class="mt-1 text-xs tabular-nums text-muted-foreground" role="status">
            {(patterns().length === 1 ? copy().result : copy().results).replace(
              "{n}",
              String(patterns().length),
            )}
          </p>
        </Show>
      </div>
      <Show when={library() && (library()!.status !== "ready" || library()!.skippedCount)}>
        <div
          class="mx-2 mb-2 rounded-md border border-border px-2 py-2 text-xs leading-snug text-muted-foreground"
          role="status"
          data-pattern-storage-notice
        >
          <p>
            {library()!.status === "unavailable"
              ? copy().unavailable
              : library()!.status === "invalid"
                ? copy().invalid
                : library()!.skippedCount === 1
                  ? copy().skippedOne
                  : copy().skipped.replace("{n}", String(library()!.skippedCount))}
          </p>
          <Show when={library()!.status !== "ready"}>
            <div class="mt-2">
              <Button variant="outline" onClick={refresh}>
                {copy().retry}
              </Button>
            </div>
          </Show>
        </div>
      </Show>
      <div class="cs-scroll min-h-0 flex-1 overflow-auto px-2 pb-3">
        <Show
          when={patterns().length}
          fallback={
            <Show when={query().trim() || !library() || library()!.status === "ready"}>
              <div class="cs-insp-empty py-10" data-pattern-empty>
                <h3 class="cs-insp-empty-title">
                  {query().trim() ? copy().noMatches : copy().empty}
                </h3>
                <p class="cs-insp-empty-body">
                  {query().trim() ? copy().noMatchesHelp : copy().emptyHelp}
                </p>
                <Show when={query().trim()}>
                  <div class="mt-3">
                    <Button variant="outline" onClick={clear}>
                      {copy().clear}
                    </Button>
                  </div>
                </Show>
              </div>
            </Show>
          }
        >
          <ul class="flex flex-col gap-2">
            <For each={patterns()}>
              {(pattern, index) => {
                const nameId = createUniqueId();
                const countsId = createUniqueId();
                return (
                  <li class="min-w-0 rounded-md border border-border bg-muted/35">
                    <div class="flex min-w-0 items-center gap-1">
                      <button
                        type="button"
                        class="cs-lib-head min-w-0 flex-1"
                        aria-label={copy().place.replace("{name}", pattern.name)}
                        aria-describedby={countsId}
                        aria-pressed={props.armedId === pattern.id}
                        disabled={props.readOnly}
                        data-saved-pattern={pattern.id}
                        onClick={() => props.onChoose(pattern)}
                        onKeyDown={(event) => {
                          if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey)
                            return;
                          const next =
                            event.key === "ArrowDown"
                              ? Math.min(patterns().length - 1, index() + 1)
                              : event.key === "ArrowUp"
                                ? Math.max(0, index() - 1)
                                : event.key === "Home"
                                  ? 0
                                  : event.key === "End"
                                    ? patterns().length - 1
                                    : null;
                          if (next !== null) {
                            event.preventDefault();
                            event.stopPropagation();
                            focusPattern(next);
                          } else if (event.key === "Escape" && query()) {
                            event.preventDefault();
                            event.stopPropagation();
                            clear();
                          } else if (event.key === "Enter" || event.key === " ")
                            event.stopPropagation();
                        }}
                      >
                        <span class="min-w-0 flex-1">
                          <span class="block truncate font-medium">{pattern.name}</span>
                          <span
                            id={countsId}
                            class="mt-0.5 block text-xs tabular-nums text-muted-foreground"
                          >
                            {savedPatternCounts(
                              props.locale,
                              pattern.components.length,
                              pattern.wires.length,
                            )}
                          </span>
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={copy().rename.replace("{name}", pattern.name)}
                        data-rename-pattern={pattern.id}
                        onClick={() => {
                          setEditing(pattern.id);
                          setDraft(pattern.name);
                          setRenameFailed(false);
                          queueMicrotask(() => {
                            const input =
                              panel.querySelector<HTMLInputElement>("[data-pattern-name]");
                            input?.focus();
                            input?.select();
                          });
                        }}
                      >
                        <LucidePencil size={15} aria-hidden="true" />
                      </Button>
                    </div>
                    <Show when={editing() === pattern.id}>
                      <form
                        class="border-t border-border px-2 py-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          if (props.onRename(pattern.id, draft())) cancelRename(pattern.id);
                          else {
                            refresh();
                            setRenameFailed(true);
                          }
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Escape" && !event.isComposing) {
                            event.preventDefault();
                            event.stopPropagation();
                            cancelRename(pattern.id);
                          }
                        }}
                      >
                        <label for={nameId} class="mb-1 block text-xs font-medium">
                          {copy().name}
                        </label>
                        <input
                          id={nameId}
                          class="cs-search w-full text-base"
                          data-pattern-name
                          required
                          maxlength={80}
                          value={draft()}
                          onInput={(event) => {
                            setDraft(event.currentTarget.value);
                            setRenameFailed(false);
                          }}
                        />
                        <Show when={renameFailed()}>
                          <p class="mt-1 text-xs leading-snug text-muted-foreground" role="alert">
                            {library()?.status === "invalid" ? copy().invalid : copy().renameFailed}
                          </p>
                        </Show>
                        <div class="mt-2 flex gap-2">
                          <Button type="submit" variant="secondary" disabled={!draft().trim()}>
                            {copy().save}
                          </Button>
                          <Button variant="ghost" onClick={() => cancelRename(pattern.id)}>
                            {copy().cancel}
                          </Button>
                        </div>
                      </form>
                    </Show>
                  </li>
                );
              }}
            </For>
          </ul>
        </Show>
      </div>
    </div>
  );
}
