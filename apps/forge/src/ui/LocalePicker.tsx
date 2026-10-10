import { LOCALES, type Locale } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "./icons";

export function LocalePicker({ compact }: { compact?: boolean }) {
  const locale = useStore(editor, (s) => s.locale);
  return (
    <label className={`locale-picker${compact ? " compact" : ""}`} title="Language / Idioma / Langue / भाषा / 語言 / 语言">
      <I.globe size={14} />
      <select
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          try {
            localStorage.setItem("forge:locale", next);
          } catch {
            /* ignore */
          }
          editor.set({ locale: next });
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {LOCALES.map((l) => (
          <option key={l.id} value={l.id}>
            {compact ? l.short : l.name}
          </option>
        ))}
      </select>
    </label>
  );
}
