import type { YComponent } from "@signal-foundry/collab";
import { Show, createEffect, createMemo, createSignal, createUniqueId } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import {
  MEMORY_FILE_MAX_BYTES,
  exportMemoryContents,
  formatMemoryContents,
  memoryContentsFor,
  parseMemoryContents,
  serializeMemoryContents,
  type MemorySpec,
} from "./memoryContents";
import { memoryContentsCopy, memoryContentsErrorCopy } from "./memoryContentsCopy";
import { clearMemoryDraft, memoryDraftFor, retainMemoryDraft } from "./memoryContentsDrafts";

export function MemoryContentsEditor(props: {
  locale: LocaleId;
  component: YComponent;
  spec: MemorySpec;
  readOnly?: boolean;
  onChange: (id: YComponent["id"], code: string) => void;
}) {
  const id = createUniqueId();
  let input: HTMLInputElement | undefined;
  let lastKey = "";
  const [draft, setDraft] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [validated, setValidated] = createSignal(false);
  const stored = createMemo(() =>
    formatMemoryContents(memoryContentsFor(props.component), props.spec),
  );
  const key = () => `${props.component.id}:${stored()}`;
  const parsed = createMemo(() => parseMemoryContents(draft(), props.spec));
  const dirty = () => {
    const result = parsed();
    return !result.ok || formatMemoryContents(result.words, props.spec) !== stored();
  };
  const copy = () => memoryContentsCopy(props.locale, props.spec);
  const status = () => {
    if (busy()) return copy().loading;
    const result = parsed();
    return validated() && !result.ok
      ? memoryContentsErrorCopy(result.error, props.spec, props.locale)
      : notice() || (dirty() ? copy().unsaved : copy().ready);
  };
  const canApply = () =>
    !busy() && !props.readOnly && !props.component.locked && parsed().ok && dirty();
  createEffect(() => {
    const nextKey = key();
    if (nextKey === lastKey) return;
    lastKey = nextKey;
    setDraft(memoryDraftFor(String(props.component.id), stored()) ?? stored());
    setNotice("");
    setValidated(false);
  });

  function edit(value: string) {
    if (props.readOnly || props.component.locked) return;
    setDraft(value);
    setNotice("");
    const result = parseMemoryContents(value, props.spec);
    if (result.ok && formatMemoryContents(result.words, props.spec) === stored())
      clearMemoryDraft(String(props.component.id));
    else retainMemoryDraft(String(props.component.id), stored(), value);
  }
  function discard() {
    clearMemoryDraft(String(props.component.id));
    setDraft(stored());
    setNotice("");
    setValidated(false);
  }

  function apply() {
    setValidated(true);
    const result = parsed();
    if (!canApply() || !result.ok) return;
    clearMemoryDraft(String(props.component.id));
    props.onChange(props.component.id, serializeMemoryContents(result.words, props.spec));
    setNotice(copy().saved);
  }
  async function importFile(element: HTMLInputElement) {
    const file = element.files?.[0];
    if (!file || busy() || props.readOnly || props.component.locked) return;
    const importKey = key();
    setBusy(true);
    setNotice("");
    try {
      if (file.size > MEMORY_FILE_MAX_BYTES) {
        setNotice(copy().sizeError);
        return;
      }
      const text = await file.text();
      if (key() !== importKey || props.readOnly || props.component.locked) return;
      const result = parseMemoryContents(text, props.spec);
      if (!result.ok) {
        setNotice(memoryContentsErrorCopy(result.error, props.spec, props.locale));
        return;
      }
      edit(formatMemoryContents(result.words, props.spec));
      setNotice(copy().imported);
    } catch {
      if (key() === importKey) setNotice(copy().readError);
    } finally {
      element.value = "";
      setBusy(false);
    }
  }
  function exportFile() {
    const result = parsed();
    if (!result.ok) return;
    const url = URL.createObjectURL(
      new Blob([exportMemoryContents(result.words, props.spec)], { type: "text/plain" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(props.component.label || props.component.typeId).replace(/[^\p{L}\p{N}_-]+/gu, "-")}.hex`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section
      class="cs-fig-section"
      data-memory-contents
      aria-labelledby={`${id}-title`}
      aria-busy={busy()}
    >
      <h3 id={`${id}-title`} class="cs-fig-section-title">
        {copy().title}
      </h3>
      <div class="space-y-2 px-3 pb-3">
        <p class="text-xs text-muted-foreground">{copy().capacity}</p>
        <label class="block text-xs font-semibold" for={`${id}-data`}>
          {copy().label}
        </label>
        <textarea
          id={`${id}-data`}
          class="cs-code-editor w-full"
          rows={Math.min(props.spec.cells, 8)}
          spellcheck={false}
          autocomplete="off"
          autocapitalize="off"
          maxlength={MEMORY_FILE_MAX_BYTES}
          value={draft()}
          readOnly={!!props.readOnly || !!props.component.locked || busy()}
          aria-invalid={validated() && !parsed().ok}
          aria-describedby={`${id}-hint ${id}-status`}
          data-memory-editor
          onInput={(event) => edit(event.currentTarget.value)}
          onBlur={() => setValidated(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              event.stopPropagation();
              apply();
            }
          }}
        />
        <p id={`${id}-hint`} class="text-xs leading-relaxed text-muted-foreground">
          {copy().hint}
        </p>
        <p class="text-xs leading-relaxed text-muted-foreground">{copy().lifecycle}</p>
        <Show when={props.component.locked}>
          <p class="text-xs text-muted-foreground">{copy().locked}</p>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--primary w-full"
          disabled={!canApply()}
          data-memory-apply
          onClick={apply}
        >
          {copy().apply}
        </button>
        <div class="flex flex-wrap gap-2">
          <input
            ref={(element) => {
              input = element;
            }}
            type="file"
            class="hidden"
            accept=".hex,.txt,.mem,text/plain"
            tabindex={-1}
            aria-label={copy().import}
            data-memory-file
            onChange={(event) => void importFile(event.currentTarget)}
          />
          <button
            type="button"
            class="cs-btn flex-1"
            disabled={busy() || !!props.readOnly || !!props.component.locked}
            data-memory-import
            onClick={() => input?.click()}
          >
            {copy().import}
          </button>
          <button
            type="button"
            class="cs-btn flex-1"
            disabled={busy() || !parsed().ok}
            data-memory-export
            onClick={exportFile}
          >
            {copy().export}
          </button>
        </div>
        <Show when={dirty()}>
          <button
            type="button"
            class="cs-btn w-full"
            disabled={busy()}
            data-memory-discard
            onClick={discard}
          >
            {copy().discard}
          </button>
        </Show>
        <p
          id={`${id}-status`}
          class="text-xs leading-relaxed text-muted-foreground"
          role="status"
          aria-live="polite"
          data-memory-status
        >
          {status()}
        </p>
        <details class="cs-inspector-advanced">
          <summary>{copy().format}</summary>
          <p class="cs-inspector-advanced__body text-xs leading-relaxed text-muted-foreground">
            {copy().formatHint}
          </p>
        </details>
      </div>
    </section>
  );
}
